export type TitleSegment =
  | { type: 'text'; text: string }
  | { type: 'paired'; khmer: string; rom: string; isMixed: boolean };

const KHMER_RE = /[\u1780-\u17FF]/;
const LATIN_RE = /[A-Za-z]/;

// Must start with a Khmer character, optional-Khmer paren `(ដែល)`, or `[Slot]`,
// never with leading whitespace or punctuation like `.` from `vs.` or `,`.
const TITLE_PAIR_RE =
  /((?:\([^()]*[\u1780-\u17FF][^()]*\)|\[[^\]]+\]|[\u1780-\u17FF])(?:\.\.\.|\([^()]*[\u1780-\u17FF][^()]*\)|\[[^\]]+\]|[A-Z][a-z]+|[\u1780-\u17FF\u200B?!+\/\s])*?)\s+\(([^()\u1780-\u17FF]*[A-Za-z][^()\u1780-\u17FF]*)\)/g;

const LEADING_SLOT_PREFIX_RE = /^((?:\[[^\]]+\]\s*(?:\+\s*)?)+)/;

function pushPaired(out: TitleSegment[], rawKhmer: string, rawRom: string) {
  let khmer = rawKhmer;
  const rom = rawRom.trim();

  // Keep leading standalone slot prefix like `[Action] + ` outside the chip
  // unless the romanization itself includes a bracketed slot (e.g. `[adj] teuv, [adj] teuv`)
  if (!/\[[^\]]+\]/.test(rom)) {
    const slotMatch = khmer.match(LEADING_SLOT_PREFIX_RE);
    if (slotMatch) {
      out.push({ type: 'text', text: slotMatch[1] });
      khmer = khmer.slice(slotMatch[1].length);
    }
  }

  khmer = khmer.trim();
  if (!khmer || !KHMER_RE.test(khmer)) {
    out.push({ type: 'text', text: `${rawKhmer} (${rawRom})` });
    return;
  }

  // Split slash-grouped pairs like `អត់បាច់ / មិនបាច់ (ot bach / min bach)`
  // when neither side contains `...` and both have the same number of slash parts.
  if (!khmer.includes('...') && !rom.includes('...') && khmer.includes(' / ') && rom.includes(' / ')) {
    const kmParts = khmer.split(' / ').map((s) => s.trim());
    const romParts = rom.split(' / ').map((s) => s.trim());
    if (kmParts.length === romParts.length && kmParts.every((p) => KHMER_RE.test(p))) {
      kmParts.forEach((kmPart, idx) => {
        if (idx > 0) {
          out.push({ type: 'text', text: ' / ' });
        }
        out.push({
          type: 'paired',
          khmer: kmPart,
          rom: romParts[idx],
          isMixed: LATIN_RE.test(kmPart),
        });
      });
      return;
    }
  }

  out.push({
    type: 'paired',
    khmer,
    rom,
    isMixed: LATIN_RE.test(khmer),
  });
}

/**
 * Splits a grammar note's `title` string into plain heading text and paired
 * Khmer + romanization highlight chips, leaving the English prefix before `:`
 * untouched.
 */
export function tokenizeGrammarTitle(title: string): TitleSegment[] {
  if (!title || !KHMER_RE.test(title)) {
    return [{ type: 'text', text: title }];
  }

  // Only tokenize the Khmer portion after the first `:` that precedes Khmer
  let prefix = '';
  let rhs = title;
  const colonIdx = title.indexOf(':');
  if (colonIdx !== -1 && KHMER_RE.test(title.slice(colonIdx + 1))) {
    const afterColon = title.slice(colonIdx + 1);
    const leadingWs = afterColon.match(/^\s*/)?.[0] ?? '';
    prefix = title.slice(0, colonIdx + 1) + leadingWs;
    rhs = afterColon.slice(leadingWs.length);
  }

  const segments: TitleSegment[] = [];
  if (prefix) {
    segments.push({ type: 'text', text: prefix });
  }

  let lastIndex = 0;
  TITLE_PAIR_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TITLE_PAIR_RE.exec(rhs)) !== null) {
    const fullStart = match.index;
    const rawKhmer = match[1];
    const rawRom = match[2];

    if (!KHMER_RE.test(rawKhmer) || !LATIN_RE.test(rawRom)) {
      continue;
    }

    if (fullStart > lastIndex) {
      segments.push({ type: 'text', text: rhs.slice(lastIndex, fullStart) });
    }

    pushPaired(segments, rawKhmer, rawRom);
    lastIndex = TITLE_PAIR_RE.lastIndex;
  }

  if (lastIndex < rhs.length) {
    segments.push({ type: 'text', text: rhs.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', text: title }];
}
