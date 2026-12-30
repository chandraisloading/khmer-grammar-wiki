import { createHash } from 'node:crypto';

export const VOICE_PISETH = 'km-KH-PisethNeural';
export const VOICE_SREYMOM = 'km-KH-SreymomNeural';
export const DEFAULT_VOICE = VOICE_PISETH;
export const DEFAULT_RATE = '-15%';
export const DEFAULT_SPACE_PAUSE = '250ms';
export const DEFAULT_SENTENCE_PAUSE = '300ms';
export const DEFAULT_DIALOGUE_PAUSE = '200ms';

function otherVoice(voice) {
  return voice === VOICE_PISETH ? VOICE_SREYMOM : VOICE_PISETH;
}

function detectGenderedVoice(text) {
  const hasJaa = text.includes('ចាស');
  const hasBaat = text.includes('បាទ');
  if (hasJaa && !hasBaat) return VOICE_SREYMOM;
  if (hasBaat && !hasJaa) return VOICE_PISETH;
  return null;
}

function parseDialogueTurns(text) {
  return String(text || '')
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return null;
      const match = trimmed.match(/^([A-Z]):\s*(.*)$/);
      if (match) {
        return { speaker: match[1], text: match[2].trim() };
      }
      return { speaker: null, text: trimmed };
    })
    .filter((t) => t && t.text);
}

/**
 * Resolves per-turn voices for a Khmer example (single line or multi-line dialogue).
 * - Single-line: `override.voice` -> `explicitVoice` -> gendered particle -> row alternation.
 * - Multi-line dialogue: alternates voices between speakers (`A:` / `B:` or consecutive lines),
 *   respecting gendered particles (`ចាស` / `បាទ`), unless forced to one voice via `override.voice`
 *   or `explicitVoice`.
 */
export function resolveTurnVoices(normalizedText, { rowIndex = 0, override, explicitVoice } = {}) {
  const turns = parseDialogueTurns(override?.text || normalizedText);
  if (turns.length === 0) return [];

  if (override?.voice || explicitVoice) {
    const forced = override?.voice || explicitVoice;
    return turns.map((t) => ({ ...t, voice: forced }));
  }

  let firstVoice = rowIndex % 2 === 0 ? VOICE_PISETH : VOICE_SREYMOM;
  const firstGendered = detectGenderedVoice(turns[0].text);
  if (firstGendered) {
    firstVoice = firstGendered;
  } else if (turns.length > 1) {
    const secondGendered = detectGenderedVoice(turns[1].text);
    if (secondGendered) {
      firstVoice = otherVoice(secondGendered);
    }
  }

  const speakerVoiceMap = new Map();
  return turns.map((turn, idx) => {
    let voice;
    if (turn.speaker) {
      if (!speakerVoiceMap.has(turn.speaker)) {
        const assigned = speakerVoiceMap.size % 2 === 0 ? firstVoice : otherVoice(firstVoice);
        speakerVoiceMap.set(turn.speaker, assigned);
      }
      voice = speakerVoiceMap.get(turn.speaker);
    } else {
      voice = idx % 2 === 0 ? firstVoice : otherVoice(firstVoice);
    }
    const gendered = detectGenderedVoice(turn.text);
    if (gendered) voice = gendered;
    return { ...turn, voice };
  });
}

/**
 * Picks a voice summary string for a Khmer sentence (or `voiceA+voiceB` for multi-voice dialogues).
 */
export function pickVoiceForText(normalizedText, { rowIndex = 0, override, explicitVoice } = {}) {
  const turns = resolveTurnVoices(normalizedText, { rowIndex, override, explicitVoice });
  if (turns.length === 0) return rowIndex % 2 === 0 ? VOICE_PISETH : VOICE_SREYMOM;
  const uniqueVoices = [...new Set(turns.map((t) => t.voice))];
  return uniqueVoices.join('+');
}

/**
 * Normalizes a Khmer example cell into a canonical string key shared by both
 * the audio generator script and the build-time Rehype plugin.
 *
 * Preserves `<br>` line breaks as `\n` (used for dialogue turns).
 */
export function normalizeKhmerForKey(rawText) {
  if (!rawText) return '';
  return String(rawText)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`~]/g, '')
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * Computes a short, deterministic content hash for a normalized Khmer string.
 */
export function hashKhmerText(normalizedText) {
  return createHash('sha256').update(normalizedText, 'utf8').digest('hex').slice(0, 12);
}

export function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const KNOWN_REDUPLICATIONS = [
  ['ដំបូងៗ', '\u200Bដំបូង\u200Bដំបូង\u200B'],
  ['តិចៗ', '\u200Bតិច\u200Bតិច\u200B'],
  ['ផ្សេងៗ', '\u200Bផ្សេង\u200Bផ្សេង\u200B'],
  ['យឺតៗ', '\u200Bយឺត\u200Bយឺត\u200B'],
  ['ថ្មីៗ', '\u200Bថ្មី\u200Bថ្មី\u200B'],
  ['យូរៗ', '\u200Bយូរ\u200Bយូរ\u200B'],
  ['ទៅៗ', '\u200Bទៅ\u200Bទៅ\u200B'],
];

/**
 * Expands the Khmer repetition mark `ៗ` (lek too, U+17D7) for Azure TTS,
 * which otherwise often drops the repeated word:
 * - Standalone `<word>ៗ` tokens (e.g., Structure Formula Card chips) expand
 *   unambiguously to `<word>\u200B<word>`.
 * - Known reduplicated words inside longer sentences expand with zero-width
 *   space boundaries.
 */
function expandKhmerReduplication(text) {
  let out = String(text);
  if (!out.includes('ៗ')) return out;

  const standaloneMatch = out.match(/^([\u1780-\u17D3\u17D5-\u17FF]+)ៗ([។?!…]?)$/);
  if (standaloneMatch) {
    return `${standaloneMatch[1]}\u200B${standaloneMatch[1]}${standaloneMatch[2]}`;
  }

  for (const [pattern, replacement] of KNOWN_REDUPLICATIONS) {
    if (out.includes(pattern)) {
      out = out.split(pattern).join(replacement);
    }
  }
  return out.replace(/\u200B{2,}/g, '\u200B').replace(/^\u200B+|\u200B+$/g, '');
}

function formatKhmerBody(text, spacePause, sentencePause) {
  const segmented = expandKhmerReduplication(text).replace(/ពីរបី/g, '\u200Bពីរ\u200Bបី\u200B');
  return escapeXml(segmented).replace(
    /([។?!…])? +/g,
    (_match, punct) => {
      if (punct === '?') return '?';
      return punct
        ? `${punct}<break time="${escapeXml(sentencePause)}"/>`
        : `<break time="${escapeXml(spacePause)}"/>`;
    }
  );
}

/**
 * Builds Azure AI Speech SSML for a normalized Khmer example sentence.
 * - Multi-line dialogue turns (`\n`) alternate voices between A and B unless
 *   forced to a single voice, using `<mstts:silence>` (`Tailing-exact` at
 *   `200ms` and `Leading-exact` at `0ms`) between turns for a brief, exact
 *   speaker-turn pause instead of Azure's long default voice-switch padding.
 * - Sentence spaces within the same speaker voice: spaces following `។`, `!`,
 *   or `…` receive a 300ms pause; spaces following `?` emit no extra `<break>`
 *   because Azure TTS already inserts a natural pause after question marks.
 * - Clause spaces in Khmer (spaces not following sentence-ending punctuation)
 *   receive a brief 250ms pause.
 */
export function buildSsml(normalizedText, options = {}) {
  const override = options.override;
  const rate = override?.rate || options.rate || DEFAULT_RATE;
  const spacePause = options.spacePause || DEFAULT_SPACE_PAUSE;
  const sentencePause = options.sentencePause || DEFAULT_SENTENCE_PAUSE;
  const dialoguePause = options.dialoguePause || DEFAULT_DIALOGUE_PAUSE;

  if (override?.ssml && override.ssml.trim().startsWith('<speak')) {
    return override.ssml.trim();
  }

  if (override?.ssml) {
    const voice = override?.voice || options.voice || DEFAULT_VOICE;
    return (
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="km-KH">` +
      `<voice name="${escapeXml(voice)}">` +
      `<prosody rate="${escapeXml(rate)}">${override.ssml.trim()}</prosody>` +
      `</voice></speak>`
    );
  }

  const turns = resolveTurnVoices(normalizedText, {
    rowIndex: options.rowIndex ?? 0,
    override,
    explicitVoice: options.explicitVoice,
  });

  if (turns.length === 0) {
    const voice = override?.voice || options.voice || DEFAULT_VOICE;
    return (
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="km-KH">` +
      `<voice name="${escapeXml(voice)}"><prosody rate="${escapeXml(rate)}"></prosody></voice>` +
      `</speak>`
    );
  }

  const hasDialogueBreak = dialoguePause && dialoguePause !== '0ms' && dialoguePause !== '0s';
  const uniqueVoices = [...new Set(turns.map((t) => t.voice))];
  if (uniqueVoices.length === 1) {
    const body = turns
      .map((t) => formatKhmerBody(t.text, spacePause, sentencePause))
      .join(hasDialogueBreak ? `<break time="${escapeXml(dialoguePause)}"/>` : ' ');
    return (
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="km-KH">` +
      `<voice name="${escapeXml(uniqueVoices[0])}">` +
      `<prosody rate="${escapeXml(rate)}">${body}</prosody>` +
      `</voice></speak>`
    );
  }

  const voiceBlocks = turns
    .map((t, idx) => {
      const body = formatKhmerBody(t.text, spacePause, sentencePause);
      const leadingSilence =
        idx > 0 ? '<mstts:silence type="Leading-exact" value="0ms"/>' : '';
      const tailingSilence =
        idx < turns.length - 1
          ? `<mstts:silence type="Tailing-exact" value="${escapeXml(dialoguePause || '0ms')}"/>`
          : '';
      return (
        `<voice name="${escapeXml(t.voice)}">` +
        `${leadingSilence}${tailingSilence}` +
        `<prosody rate="${escapeXml(rate)}">${body}</prosody>` +
        `</voice>`
      );
    })
    .join('');

  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="km-KH">` +
    `${voiceBlocks}</speak>`
  );
}
