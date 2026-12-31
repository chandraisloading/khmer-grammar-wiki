#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_RATE,
  buildSsml,
  hashKhmerText,
  normalizeKhmerForKey,
  pickVoiceForText,
} from '../src/utils/audio-text.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'src/content/docs');
const AUDIO_ROOT_DIR = path.join(ROOT, 'public/audio');
const AUDIO_SUBDIR = 'careful';
const MANIFEST_PATH = path.join(ROOT, 'src/data/audio-manifest.json');
const OVERRIDES_PATH = path.join(ROOT, 'src/data/audio-overrides.json');
const OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';

function voiceToTag(voice) {
  const v = String(voice || '');
  if (v.includes('+')) return 'dialogue';
  if (v === 'km-KH-PisethNeural') return 'voice1';
  if (v === 'km-KH-SreymomNeural') return 'voice2';
  const match = v.match(/^[a-z]{2}-[A-Z]{2}-([A-Za-z0-9]+?)(?:Neural)?$/);
  if (match) return match[1].toLowerCase();
  return v.toLowerCase().replace(/[^a-z0-9_-]+/g, '-') || 'voice1';
}

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    force: false,
    prune: false,
    file: null,
    rate: DEFAULT_RATE,
    voice: null,
    concurrency: 3,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--prune') opts.prune = true;
    else if (arg === '--file' && argv[i + 1]) opts.file = argv[++i];
    else if (arg === '--rate' && argv[i + 1]) opts.rate = argv[++i];
    else if (arg === '--voice' && argv[i + 1]) opts.voice = argv[++i];
    else if (arg === '--concurrency' && argv[i + 1]) {
      opts.concurrency = Math.max(1, Number.parseInt(argv[++i], 10) || 3);
    } else if (arg === '--help' || arg === '-h') {
      console.log(`Usage: node scripts/generate-audio.mjs [options]

Options:
  --dry-run            Scan docs and preview generation without calling Azure
  --file <path>        Process a single Markdown file (for piloting)
  --force              Regenerate MP3s even if the hash already exists
  --prune              Remove orphaned MP3s and manifest entries (full-wiki mode only)
  --rate <value>       SSML prosody rate (default: ${DEFAULT_RATE}, e.g. -10%)
  --voice <name>       Force a single Azure voice (default: auto mix of Piseth & Sreymom)
  --concurrency <n>    Parallel Azure requests (default: 3)`);
      process.exit(0);
    }
  }

  return opts;
}

function walkDocs(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkDocs(full));
    else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) out.push(full);
  }
  return out.sort();
}

function hasAudioAllTablesFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return false;
  return /^audioAllTables:\s*true\s*$/m.test(match[1]);
}

function extractStructureKhmerRows(filePath, content) {
  const pageSlug = path
    .relative(DOCS_DIR, filePath)
    .replace(/\\/g, '/')
    .replace(/\.(md|mdx)$/, '');
  const lines = content.split(/\r?\n/);
  const rows = [];
  let inStructure = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('## ') || line.startsWith('### ')) {
      const headingText = line.replace(/^#{2,3}\s+/, '').trim().toLowerCase();
      inStructure = headingText === 'structure';
      continue;
    }
    if (!inStructure || !line.startsWith('>')) continue;

    let body = line.slice(1).trim();
    if (!body) continue;

    // Strip leading `**Label:** ` prefix
    body = body.replace(/^\*\*(?:(?!\*\*).)+?:\*\*\s*/, '');
    // Strip trailing gloss `*(...)*`
    body = body.replace(/\s+\*\([^)]+\)\*\s*$/, '');
    // Strip placeholder slots `[...]` so Khmer examples inside slots aren't synthesized
    body = body.replace(/\[[^\]]*\]/g, ' ');
    // Strip parenthesized romanization `(*...*)` or `(latin)` (not containing Khmer)
    body = body.replace(/\([^()\u1780-\u17FF]*\)/g, ' ');

    // Extract Khmer phrases (excluding Khmer period ។ U+17D4, preserving inline optional parens)
    const matches = body.matchAll(
      /(?:\([\u1780-\u17D3\u17D5-\u17FF]+\)\s?)?[\u1780-\u17D3\u17D5-\u17FF]+(?:[\u1780-\u17D3\u17D5-\u17FF\s()]*[\u1780-\u17D3\u17D5-\u17FF])?[?!]?/g
    );
    for (const match of matches) {
      const rawKhmer = match[0].trim();
      if (!/[\u1780-\u17FF]/.test(rawKhmer)) continue;
      const normalized = normalizeKhmerForKey(rawKhmer.replace(/[()]/g, ''));
      if (normalized) {
        rows.push({
          file: path.relative(ROOT, filePath),
          pageSlug,
          line: i + 1,
          rawKhmer,
          normalized,
          hash: hashKhmerText(normalized),
        });
      }
    }
  }

  return rows;
}

function extractBreakdownKhmerRows(filePath, content) {
  const pageSlug = path
    .relative(DOCS_DIR, filePath)
    .replace(/\\/g, '/')
    .replace(/\.(md|mdx)$/, '');
  const rows = [];
  const blockRe = /<SentenceBreakdown\b[\s\S]*?\/>/g;

  for (const blockMatch of content.matchAll(blockRe)) {
    const blockStartLine = content.slice(0, blockMatch.index).split(/\r?\n/).length;
    const blockText = blockMatch[0];
    const khmerPropRe = /\bkhmer\s*:\s*(['"`])([^'"`]+)\1/g;

    const partKhmer = [];

    for (const propMatch of blockText.matchAll(khmerPropRe)) {
      const rawKhmer = propMatch[2].trim();
      if (!/[\u1780-\u17FF]/.test(rawKhmer)) continue;
      partKhmer.push(rawKhmer);
      const normalized = normalizeKhmerForKey(rawKhmer);
      if (normalized) {
        const lineOffset = blockText.slice(0, propMatch.index).split(/\r?\n/).length - 1;
        rows.push({
          file: path.relative(ROOT, filePath),
          pageSlug,
          line: blockStartLine + lineOffset,
          rawKhmer,
          normalized,
          hash: hashKhmerText(normalized),
        });
      }
    }

    const sentencePropMatch = blockText.match(/\bsentence\s*=\s*(?:\{\s*)?(['"`])([^'"`]+)\1/);
    const joined = partKhmer.join('');
    const fullRawKhmer =
      sentencePropMatch?.[2]?.trim() ||
      (joined ? (/[។?!…]$/.test(joined) ? joined : `${joined}។`) : '');
    if (fullRawKhmer && /[\u1780-\u17FF]/.test(fullRawKhmer)) {
      const normalized = normalizeKhmerForKey(fullRawKhmer);
      if (normalized) {
        rows.push({
          file: path.relative(ROOT, filePath),
          pageSlug,
          line: blockStartLine,
          rawKhmer: fullRawKhmer,
          normalized,
          hash: hashKhmerText(normalized),
        });
      }
    }
  }

  return rows;
}

function extractExampleRows(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const includeAllTables = hasAudioAllTablesFrontmatter(content);
  const lines = content.split(/\r?\n/);
  const rows = [];
  let inH2Examples = includeAllTables;
  let inExamples = includeAllTables;
  let tableCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!includeAllTables && line.startsWith('## ')) {
      inH2Examples = line.toLowerCase().includes('example');
      inExamples = inH2Examples;
      continue;
    }
    if (!includeAllTables && line.startsWith('### ')) {
      inExamples = inH2Examples || line.toLowerCase().includes('example');
      continue;
    }

    if (
      inExamples &&
      line.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|\s*:?---/.test(lines[i + 1])
    ) {
      const headers = line
        .split('|')
        .slice(1, -1)
        .map((s) => s.trim().toLowerCase());
      const khIdx = headers.indexOf('khmer');
      if (khIdx === -1 && !includeAllTables) continue;

      const pageSlug = path
        .relative(DOCS_DIR, filePath)
        .replace(/\\/g, '/')
        .replace(/\.(md|mdx)$/, '');

      tableCount += 1;
      let j = i + 2;
      while (j < lines.length && lines[j].startsWith('|')) {
        const cols = lines[j]
          .split('|')
          .slice(1, -1)
          .map((s) => s.trim());
        for (let colIdx = 0; colIdx < cols.length; colIdx++) {
          const cell = cols[colIdx] || '';
          if (colIdx === khIdx) {
            const codeMatches = [...cell.matchAll(/`([^`]+)`/g)]
              .map((m) => m[1])
              .filter((text) => /[\u1780-\u17FF]/.test(text));
            const items = codeMatches.length > 0 ? codeMatches : [cell];
            for (const item of items) {
              const normalized = normalizeKhmerForKey(item);
              if (normalized) {
                rows.push({
                  file: path.relative(ROOT, filePath),
                  pageSlug,
                  line: j + 1,
                  rawKhmer: item,
                  normalized,
                  hash: hashKhmerText(normalized),
                });
              }
            }
          } else if (includeAllTables) {
            const cellWithoutLinks = cell.replace(/\[[^\]]*\]\([^)]+\)/g, '');
            for (const match of cellWithoutLinks.matchAll(/`([^`]+)`/g)) {
              const rawKhmer = match[1];
              if (!/[\u1780-\u17FF]/.test(rawKhmer)) continue;
              const normalized = normalizeKhmerForKey(rawKhmer);
              if (normalized) {
                rows.push({
                  file: path.relative(ROOT, filePath),
                  pageSlug,
                  line: j + 1,
                  rawKhmer,
                  normalized,
                  hash: hashKhmerText(normalized),
                });
              }
            }
          }
        }
        j += 1;
      }
      i = j - 1;
    }
  }

  const structureRows = extractStructureKhmerRows(filePath, content);
  rows.push(...structureRows);

  const breakdownRows = extractBreakdownKhmerRows(filePath, content);
  rows.push(...breakdownRows);

  return { rows, tableCount };
}

function readJsonOrDefault(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function parseManifest(raw) {
  const byPage = {};
  const byHash = {};

  for (const [key, value] of Object.entries(raw || {})) {
    if (!value || typeof value !== 'object') continue;
    if (typeof value.careful === 'string' || typeof value.casual === 'string') {
      byHash[key] = value;
    } else {
      byPage[key] = {};
      for (const [hash, entry] of Object.entries(value)) {
        if (entry && typeof entry === 'object') {
          byPage[key][hash] = entry;
          byHash[hash] = entry;
        }
      }
    }
  }

  return { byPage, byHash };
}

function writeGroupedManifest(filePath, byPage) {
  const sorted = Object.fromEntries(
    Object.entries(byPage)
      .filter(([, entries]) => Object.keys(entries).length > 0)
      .sort(([a], [b]) => a.localeCompare(b))
  );
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
}

async function synthesizeAzureSpeech({ key, region, ssml }) {
  const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const maxAttempts = 4;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': OUTPUT_FORMAT,
        'User-Agent': 'khmer-grammar-wiki-tts',
      },
      body: ssml,
    });

    if (res.ok) {
      const arrayBuf = await res.arrayBuffer();
      return Buffer.from(arrayBuf);
    }

    const bodyText = await res.text().catch(() => '');
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt === maxAttempts) {
      throw new Error(`Azure TTS error (${res.status}): ${bodyText || res.statusText}`);
    }

    const retryAfter = Number.parseInt(res.headers.get('retry-after') || '', 10);
    const delayMs = Number.isFinite(retryAfter)
      ? retryAfter * 1000
      : 1000 * 2 ** (attempt - 1);
    await new Promise((r) => setTimeout(r, delayMs));
  }
}

async function runPool(items, concurrency, worker) {
  let nextIdx = 0;
  const errors = [];

  async function runOne() {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      try {
        await worker(items[idx], idx);
      } catch (err) {
        errors.push({ item: items[idx], err });
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, runOne));
  return errors;
}

async function main() {
  loadDotEnv();
  const opts = parseArgs(process.argv.slice(2));

  const targetFiles = opts.file
    ? [path.resolve(ROOT, opts.file)]
    : walkDocs(DOCS_DIR);

  for (const f of targetFiles) {
    if (!fs.existsSync(f)) {
      console.error(`File not found: ${f}`);
      process.exit(1);
    }
  }

  const overrides = readJsonOrDefault(OVERRIDES_PATH, {});
  const rawManifest = readJsonOrDefault(MANIFEST_PATH, {});
  const { byPage: manifestByPage, byHash: manifestByHash } = parseManifest(rawManifest);

  let totalTables = 0;
  let totalRows = 0;
  const allRows = [];
  const uniqueMap = new Map();
  const skipped = [];
  const artifacts = [];
  const dialogues = [];

  for (const filePath of targetFiles) {
    const { rows, tableCount } = extractExampleRows(filePath);
    totalTables += tableCount;
    totalRows += rows.length;

    let pageRowIdx = 0;
    for (const row of rows) {
      const override = overrides[row.normalized];
      if (override?.skip) {
        skipped.push(row);
        continue;
      }
      const rowIndex = pageRowIdx++;
      allRows.push(row);
      if (/[()/\[\]–—]/.test(row.normalized)) {
        artifacts.push(row);
      }
      if (!uniqueMap.has(row.hash)) {
        const voice = pickVoiceForText(row.normalized, {
          rowIndex,
          override,
          explicitVoice: opts.voice,
        });
        const rate = override?.rate || opts.rate;
        const ssml = buildSsml(row.normalized, {
          rowIndex,
          explicitVoice: opts.voice,
          voice,
          rate,
          override,
        });
        const entry = { ...row, override, voice, rate, ssml };
        uniqueMap.set(row.hash, entry);
        if (row.normalized.includes('\n')) {
          dialogues.push(entry);
        }
      }
    }
  }

  const uniqueEntries = [...uniqueMap.values()];
  const toGenerate = [];
  let existingCount = 0;

  for (const entry of uniqueEntries) {
    const voiceTag = voiceToTag(entry.voice);
    const relPath = `${AUDIO_SUBDIR}/${entry.hash}-${voiceTag}.mp3`;
    const absPath = path.join(AUDIO_ROOT_DIR, relPath);
    const existingMeta = manifestByHash[entry.hash];
    const existingAbs = existingMeta?.careful ? path.join(AUDIO_ROOT_DIR, existingMeta.careful) : null;
    const hasFile = fs.existsSync(absPath);
    const hasCachedOtherVoice =
      !hasFile &&
      Boolean(existingAbs && fs.existsSync(existingAbs)) &&
      !opts.voice &&
      !entry.override?.voice;
    if ((hasFile || hasCachedOtherVoice) && !opts.force) {
      existingCount += 1;
      if (hasFile && (!existingMeta?.careful || existingMeta?.careful !== relPath)) {
        manifestByHash[entry.hash] = {
          ...(existingMeta || {}),
          text: entry.normalized,
          careful: relPath,
          voice: entry.voice,
          rate: entry.rate,
        };
      }
    } else {
      toGenerate.push({ ...entry, relPath, absPath });
    }
  }

  const totalChars = uniqueEntries.reduce((sum, e) => sum + e.normalized.length, 0);
  const newChars = toGenerate.reduce((sum, e) => sum + e.normalized.length, 0);

  let orphanedHashes = [];
  if (!opts.file) {
    orphanedHashes = Object.keys(manifestByHash).filter((h) => !uniqueMap.has(h));
  }

  console.log('=== Khmer Grammar Wiki Audio Generator ===');
  console.log(`Mode:             ${opts.dryRun ? 'DRY RUN (no Azure calls)' : 'GENERATE'}`);
  console.log(`Scope:            ${opts.file ? opts.file : `${targetFiles.length} docs`}`);
  console.log(`Voice / Rate:     ${opts.voice || 'auto (Piseth / Sreymom)'} / ${opts.rate}`);
  console.log(`Example tables:   ${totalTables}`);
  console.log(`Example rows:     ${totalRows}`);
  console.log(`Unique sentences: ${uniqueEntries.length} (${totalChars.toLocaleString()} chars)`);
  console.log(`Skipped:          ${skipped.length}`);
  console.log(`Already cached:   ${existingCount}`);
  console.log(`To generate:      ${toGenerate.length} (${newChars.toLocaleString()} chars)`);
  if (!opts.file) {
    console.log(`Orphaned entries: ${orphanedHashes.length}`);
  }

  if (artifacts.length > 0) {
    console.log(`\n⚠ Found ${artifacts.length} row(s) with non-standard punctuation (parentheses/slashes/brackets/dashes):`);
    for (const a of artifacts) {
      console.log(`  - ${a.file}:${a.line} -> ${a.normalized}`);
    }
  } else {
    console.log('\n✓ Zero parentheticals, slashes, brackets, or dialogue dashes found in ## Examples.');
  }

  if (dialogues.length > 0) {
    console.log(`\nDialogue (<br>) SSML previews (${dialogues.length}):`);
    for (const d of dialogues) {
      console.log(`  - [${d.hash}] ${d.file}:${d.line}`);
      console.log(`    ${d.ssml}`);
    }
  }

  if (opts.dryRun) {
    return;
  }

  if (toGenerate.length > 0) {
    const key = process.env.AZURE_SPEECH_KEY?.trim();
    const region = process.env.AZURE_SPEECH_REGION?.trim();
    if (!key || !region) {
      console.error(
        '\nMissing AZURE_SPEECH_KEY or AZURE_SPEECH_REGION. Copy .env.example to .env and fill in your Azure Speech credentials.'
      );
      process.exit(1);
    }

    fs.mkdirSync(AUDIO_ROOT_DIR, { recursive: true });

    let completed = 0;
    const errors = await runPool(toGenerate, opts.concurrency, async (entry) => {
      const audioBuf = await synthesizeAzureSpeech({ key, region, ssml: entry.ssml });
      fs.mkdirSync(path.dirname(entry.absPath), { recursive: true });
      fs.writeFileSync(entry.absPath, audioBuf);
      const prevCareful = manifestByHash[entry.hash]?.careful;
      if (prevCareful && prevCareful !== entry.relPath) {
        const prevAbs = path.join(AUDIO_ROOT_DIR, prevCareful);
        if (fs.existsSync(prevAbs)) fs.unlinkSync(prevAbs);
      }
      manifestByHash[entry.hash] = {
        ...(manifestByHash[entry.hash] || {}),
        text: entry.normalized,
        careful: entry.relPath,
        voice: entry.voice,
        rate: entry.rate,
      };
      completed += 1;
      if (completed % 25 === 0 || completed === toGenerate.length) {
        console.log(`Generated ${completed}/${toGenerate.length}...`);
      }
    });

    if (errors.length > 0) {
      console.error(`\nFinished with ${errors.length} error(s):`);
      for (const { item, err } of errors) {
        console.error(`  - [${item.hash}] ${item.file}:${item.line}: ${err.message}`);
      }
      // Still persist successfully generated entries below before exiting
      for (const row of allRows) {
        const meta = manifestByHash[row.hash];
        if (!meta?.careful) continue;
        manifestByPage[row.pageSlug] = manifestByPage[row.pageSlug] || {};
        manifestByPage[row.pageSlug][row.hash] = {
          text: row.normalized,
          ...meta,
        };
      }
      writeGroupedManifest(MANIFEST_PATH, manifestByPage);
      process.exit(1);
    }
  }

  // Update grouped manifest entries for processed pages (preserving row order)
  const processedPages = new Set(allRows.map((r) => r.pageSlug));
  for (const slug of processedPages) {
    manifestByPage[slug] = {};
  }
  for (const row of allRows) {
    const meta = manifestByHash[row.hash];
    if (!meta?.careful) continue;
    manifestByPage[row.pageSlug][row.hash] = {
      text: row.normalized,
      careful: meta.careful,
      ...(meta.casual ? { casual: meta.casual } : {}),
      voice: meta.voice || opts.voice,
      rate: meta.rate || opts.rate,
    };
  }

  // Keep any other pages referencing a regenerated hash in sync with the updated file/voice
  for (const entries of Object.values(manifestByPage)) {
    for (const hash of Object.keys(entries)) {
      const meta = manifestByHash[hash];
      if (meta?.careful && entries[hash].careful !== meta.careful) {
        entries[hash] = {
          text: entries[hash].text || meta.text,
          careful: meta.careful,
          ...(meta.casual ? { casual: meta.casual } : {}),
          voice: meta.voice || opts.voice,
          rate: meta.rate || opts.rate,
        };
      }
    }
  }

  if (opts.prune) {
    if (opts.file) {
      console.warn('Skipping --prune because --file was specified.');
    } else {
      for (const hash of orphanedHashes) {
        const rel = manifestByHash[hash]?.careful;
        if (rel) {
          const abs = path.join(ROOT, 'public/audio', rel);
          if (fs.existsSync(abs)) fs.unlinkSync(abs);
        }
        delete manifestByHash[hash];
      }
      for (const [slug, entries] of Object.entries(manifestByPage)) {
        for (const hash of Object.keys(entries)) {
          if (!uniqueMap.has(hash)) delete entries[hash];
        }
        if (Object.keys(entries).length === 0) delete manifestByPage[slug];
      }
      console.log(`Pruned ${orphanedHashes.length} orphaned audio entry(s).`);
    }
  }

  writeGroupedManifest(MANIFEST_PATH, manifestByPage);

  // Clear Astro 5's content layer caches so the next dev/build picks up the new manifest
  for (const relPath of ['node_modules/.astro/data-store.json', '.astro/data-store.json']) {
    const cacheFile = path.join(ROOT, relPath);
    if (fs.existsSync(cacheFile)) {
      fs.unlinkSync(cacheFile);
    }
  }

  console.log(`\n✓ Done! Manifest updated at ${path.relative(ROOT, MANIFEST_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
