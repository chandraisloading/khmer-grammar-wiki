const PHONETIC_EQUIVALENTS: ReadonlyArray<readonly string[]> = [
  ['khnyom', 'knhom', 'knyom'],
  ['haeuy', 'heuy', 'haey'],
  ['teuv', 'dteuv', 'teuw', 'touv', 'tov'],
  ['seuv', 'sov'],
  ['gaw', 'kor'],
  ['te', 'dte'],
  ['tae', 'dtae'],
  ['ta', 'dta'],
  ['tich', 'dtich', 'tik', 'dtik', 'tech'],
  ['tuoan', 'dtuoan'],
  ['teup', 'dteup'],
  ['taam', 'dtaam'],
  ['teang', 'dteang'],
  ['tang', 'dtang'],
  ['pii', 'bpii'],
  ['pel', 'bpel'],
  ['pek', 'bpek'],
  ['pinh', 'bpinh'],
  ['puok', 'bpuok'],
  ['pon', 'bpon'],
  ['pong', 'bpong'],
  ['proah', 'broah'],
  ['mech', 'mich'],
  ['daoy', 'daeoy'],
  ['baeu', 'ba'],
];

function addVariant(set: Set<string>, value: string): void {
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (cleaned.length >= 2) {
    set.add(cleaned);
  }
}

/**
 * Expands frontmatter romanization strings into common learner spelling variants
 * (hyphen/apostrophe normalization, simplified doubled vowels, and common Khmer
 * phonetic equivalents) for reliable Pagefind search indexing.
 */
export function expandRomanizations(entries: readonly string[]): string[] {
  const seenLower = new Set<string>();
  const result: string[] = [];

  const pushUnique = (val: string) => {
    const cleaned = val.trim().replace(/\s+/g, ' ');
    if (cleaned.length < 2) return;
    const key = cleaned.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      result.push(cleaned);
    }
  };

  for (const raw of entries) {
    const base = raw.trim();
    if (!base) continue;

    const candidates = new Set<string>();
    addVariant(candidates, base);

    // Hyphen & apostrophe variants: daoy-saa -> daoy saa, daoysaa; d'saa -> d saa, dsaa
    if (/[-'’]/.test(base)) {
      addVariant(candidates, base.replace(/[-'’]+/g, ' '));
      addVariant(candidates, base.replace(/[-'’]+/g, ''));
    }

    // Simplify doubled vowels: pii proah -> pi proah, daoy-saa -> daoy-sa
    for (const item of Array.from(candidates)) {
      const simplified = item.replace(/([aeiou])\1+/gi, '$1');
      if (simplified !== item) {
        addVariant(candidates, simplified);
      }
    }

    // Consonant convention fallbacks so learners searching with or without 'h'
    // (th/ph -> t/p), 'pr' vs 'br', or legacy 'dt'/'bp' always find the page.
    for (const item of Array.from(candidates)) {
      // Initial or syllable-initial th -> t, ph -> p (never touch final -t/-p)
      const droppedH = item.replace(/(^|[\s\-'])([tp])h/gi, '$1$2');
      if (droppedH !== item) {
        addVariant(candidates, droppedH);
      }
      // Initial or syllable-initial pr -> br
      const prToBr = item.replace(/(^|[\s\-'])pr/gi, '$1br');
      if (prToBr !== item) {
        addVariant(candidates, prToBr);
      }
      // Legacy dt -> t, bp -> p
      const legacyPlain = item
        .replace(/(^|[\s\-'])dt/gi, '$1t')
        .replace(/(^|[\s\-'])bp/gi, '$1p');
      if (legacyPlain !== item) {
        addVariant(candidates, legacyPlain);
      }
    }

    // High-signal Khmer phonetic equivalents
    for (const item of Array.from(candidates)) {
      const lower = item.toLowerCase();
      for (const group of PHONETIC_EQUIVALENTS) {
        for (const token of group) {
          const regex = new RegExp(`\\b${token}\\b`, 'i');
          if (regex.test(lower)) {
            for (const alt of group) {
              if (alt !== token) {
                addVariant(candidates, lower.replace(regex, alt));
              }
            }
          }
        }
      }
    }

    for (const variant of candidates) {
      pushUnique(variant);
    }
  }

  return result;
}
