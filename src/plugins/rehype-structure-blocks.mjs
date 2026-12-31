/**
 * Rehype plugin that transforms blockquotes directly under `## Structure`
 * headings into learner-friendly, accessible Formula Cards with distinct
 * visual tokens for slots, stacked Khmer + romanization chips, optional
 * elements, and connectors.
 */

const KHMER_CHAR_RE = /[\u1780-\u17FF]/;
const KHMER_RUN_RE = /([\u1780-\u17FF]+)/g;

function getTextContent(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) {
    return node.children.map(getTextContent).join('');
  }
  return '';
}

function isElement(node, tagName) {
  return Boolean(
    node && node.type === 'element' && (!tagName || node.tagName === tagName)
  );
}

function isWhitespaceText(node) {
  return Boolean(node && node.type === 'text' && !node.value.trim());
}

/**
 * Wraps Khmer character runs in `<span lang="km">` inside mixed-script text
 * (used for slot pills or labels that contain Khmer examples).
 */
function textWithKhmerSpans(text) {
  // Handle simple `*italic*` runs (e.g. inside slots like `[Topic / អី (*ey*)]`)
  if (text.includes('*')) {
    const emParts = text.split(/(\*[^*]+\*)/g);
    const out = [];
    for (const part of emParts) {
      if (!part) continue;
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        out.push({
          type: 'element',
          tagName: 'em',
          properties: {},
          children: textWithKhmerSpans(part.slice(1, -1)),
        });
      } else {
        out.push(...textWithKhmerSpans(part));
      }
    }
    return out;
  }
  if (!KHMER_CHAR_RE.test(text)) {
    return [{ type: 'text', value: text }];
  }
  const parts = text.split(KHMER_RUN_RE);
  const children = [];
  for (const part of parts) {
    if (!part) continue;
    if (KHMER_CHAR_RE.test(part)) {
      children.push({
        type: 'element',
        tagName: 'span',
        properties: { lang: 'km', className: ['kgw-km-inline'] },
        children: [{ type: 'text', value: part }],
      });
    } else {
      children.push({ type: 'text', value: part });
    }
  }
  return children;
}

/**
 * Serializes HAST inline nodes back into a lightweight markup string where
 * `<em>` is marked with `*...*` so the formula tokenizer can distinguish
 * italicized romanization and glosses from plain text.
 */
function serializeInlineNodes(nodes) {
  let out = '';
  for (const node of nodes) {
    if (!node) continue;
    if (node.type === 'text') {
      out += node.value || '';
    } else if (isElement(node, 'em')) {
      const inner = serializeInlineNodes(node.children || []);
      out += `*${inner}*`;
    } else if (isElement(node, 'code')) {
      out += getTextContent(node);
    } else if (isElement(node, 'br')) {
      out += '\n';
    } else if (Array.isArray(node.children)) {
      out += serializeInlineNodes(node.children);
    }
  }
  return out;
}

/**
 * Strips trailing colon from the last text node inside a label's children.
 */
function stripTrailingColon(nodes) {
  const cloned = nodes.map((n) =>
    n.type === 'text'
      ? { ...n }
      : { ...n, children: n.children ? stripTrailingColon(n.children) : undefined }
  );
  for (let i = cloned.length - 1; i >= 0; i--) {
    const node = cloned[i];
    if (node.type === 'text') {
      const trimmed = node.value.replace(/:\s*$/, '');
      if (trimmed !== node.value) {
        node.value = trimmed;
        break;
      }
      if (node.value.trim().length > 0) break;
    } else if (node.children && node.children.length > 0) {
      const before = getTextContent(node);
      node.children = stripTrailingColon(node.children);
      if (getTextContent(node) !== before) break;
    }
  }
  return cloned;
}

/**
 * Splits a `<p>` node's children into logical lines on `\n` or `<br>`,
 * while keeping `**Label:**` paired with the immediately following formula
 * line when authors put a newline right after the label.
 */
function splitParagraphIntoLogicalRows(pNode) {
  const rawLines = [[]];
  for (const child of pNode.children || []) {
    if (isElement(child, 'br')) {
      rawLines.push([]);
      continue;
    }
    if (child.type === 'text' && child.value.includes('\n')) {
      const parts = child.value.split('\n');
      for (let i = 0; i < parts.length; i++) {
        if (parts[i]) {
          rawLines[rawLines.length - 1].push({ type: 'text', value: parts[i] });
        }
        if (i < parts.length - 1) {
          rawLines.push([]);
        }
      }
      continue;
    }
    rawLines[rawLines.length - 1].push(child);
  }

  const nonEmpty = rawLines.filter((line) =>
    line.some((n) => !isWhitespaceText(n))
  );

  // Merge a label-only line (e.g. `**Label:**`) with the next formula line
  const merged = [];
  for (let i = 0; i < nonEmpty.length; i++) {
    const line = nonEmpty[i];
    const trimmedNodes = line.filter((n) => !isWhitespaceText(n));
    const isLabelOnly =
      trimmedNodes.length === 1 &&
      isElement(trimmedNodes[0], 'strong') &&
      getTextContent(trimmedNodes[0]).trim().endsWith(':');

    if (isLabelOnly && i + 1 < nonEmpty.length) {
      merged.push([...line, { type: 'text', value: ' ' }, ...nonEmpty[i + 1]]);
      i++;
    } else {
      merged.push(line);
    }
  }
  return merged;
}

/**
 * Extracts an optional leading `<strong>Label:</strong>` from a row's nodes.
 * If the entire row is wrapped in a single `<strong>`, unwraps it as formula.
 */
function extractLabelAndFormula(rowNodes) {
  // Trim leading/trailing whitespace text nodes
  const nodes = [...rowNodes];
  while (nodes.length && isWhitespaceText(nodes[0])) nodes.shift();
  while (nodes.length && isWhitespaceText(nodes[nodes.length - 1])) nodes.pop();

  if (nodes.length === 0) return { labelNodes: null, formulaText: '' };

  // Case 1: entire row is one `<strong>...</strong>` (old all-bold style)
  if (nodes.length === 1 && isElement(nodes[0], 'strong')) {
    return {
      labelNodes: null,
      formulaText: serializeInlineNodes(nodes[0].children || []).trim(),
    };
  }

  // Case 2: leading `<strong>Label:</strong>` followed by formula
  if (isElement(nodes[0], 'strong')) {
    const strongText = getTextContent(nodes[0]).trim();
    const rest = nodes.slice(1);
    const restText = serializeInlineNodes(rest);

    if (strongText.endsWith(':')) {
      return {
        labelNodes: stripTrailingColon(nodes[0].children || []),
        formulaText: restText.trim(),
      };
    }

    if (/^\s*:/.test(restText)) {
      return {
        labelNodes: nodes[0].children || [],
        formulaText: restText.replace(/^\s*:\s*/, '').trim(),
      };
    }

    // Old bold formula followed by trailing italic gloss (e.g. `**[Subject] + ...** *(gloss)*`)
    const restNonWs = rest.filter((n) => !isWhitespaceText(n));
    const restOnlyEm =
      restNonWs.length > 0 && restNonWs.every((n) => isElement(n, 'em'));
    if (restOnlyEm) {
      return {
        labelNodes: null,
        formulaText: `${serializeInlineNodes(nodes[0].children || []).trim()} ${restText.trim()}`,
      };
    }
  }

  return {
    labelNodes: null,
    formulaText: serializeInlineNodes(nodes).trim(),
  };
}

/**
 * Finds the index of the matching closing delimiter (`)` or `]`), handling nesting.
 */
function findMatchingDelim(str, openIdx, openChar, closeChar) {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === openChar) depth++;
    else if (str[i] === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Strips outer `*...*` italic markers from a romanization string, while
 * cleaning any internal `*` used around mixed prose like `spoken *nung-ey*`.
 */
function cleanRomanization(raw) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('*') && trimmed.endsWith('*') && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/\*/g, '').trim();
  }
  return trimmed.replace(/\*/g, '').trim();
}

function makeOptParen(char) {
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: ['kgw-token__opt-paren'], 'aria-hidden': 'true' },
    children: [{ type: 'text', value: char }],
  };
}

function makeSrOnly(text) {
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: ['sr-only'] },
    children: [{ type: 'text', value: text }],
  };
}

function makeOpToken(opText) {
  const isOr = opText === '/' || opText.toLowerCase() === 'or';
  const classes = ['kgw-token__op'];
  if (isOr) classes.push('kgw-token__op--or');
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: classes },
    children: [{ type: 'text', value: isOr ? 'or' : opText }],
  };
}

function makePunctToken(punctText) {
  const classes = ['kgw-token__punct'];
  if (punctText === ',' || punctText === '។' || punctText === '.') {
    classes.push('kgw-token__punct--pause');
  } else if (punctText === '...' || punctText === '…') {
    classes.push('kgw-token__punct--ellipsis');
  }
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: classes },
    children: [{ type: 'text', value: punctText }],
  };
}

function makeSlotToken(slotLabel, isOptional = false) {
  const classes = ['kgw-token', 'kgw-token--slot'];
  if (isOptional) classes.push('kgw-token--optional');
  const children = [];
  if (isOptional) {
    children.push(makeOptParen('('), makeSrOnly('optional: '));
  }
  children.push(...textWithKhmerSpans(slotLabel.trim()));
  if (isOptional) {
    children.push(makeOptParen(')'));
  }
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: classes },
    children,
  };
}

function makeKhmerToken(khmerText, romText, isOptional = false) {
  const classes = ['kgw-token', 'kgw-token--khmer'];
  if (isOptional) classes.push('kgw-token--optional');

  const stackChildren = [
    {
      type: 'element',
      tagName: 'span',
      properties: { className: ['kgw-token__km'], lang: 'km' },
      children: [{ type: 'text', value: khmerText.trim() }],
    },
  ];
  if (romText && romText.trim()) {
    stackChildren.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['kgw-token__rom'] },
      children: [{ type: 'text', value: romText.trim() }],
    });
  }

  if (isOptional) {
    return {
      type: 'element',
      tagName: 'span',
      properties: { className: classes },
      children: [
        makeOptParen('('),
        makeSrOnly('optional: '),
        {
          type: 'element',
          tagName: 'span',
          properties: { className: ['kgw-token__km-stack'] },
          children: stackChildren,
        },
        makeOptParen(')'),
      ],
    };
  }

  return {
    type: 'element',
    tagName: 'span',
    properties: { className: classes },
    children: stackChildren,
  };
}

function makeInlineGloss(text) {
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: ['kgw-structure__inline-gloss'] },
    children: textWithKhmerSpans(text.trim()),
  };
}

/**
 * Checks whether a `(...)` group starting at `startIdx` is an optional Khmer
 * prefix immediately attached to a Khmer word, such as `(របស់)អ្នកណា` or
 * `(ដោយ) ខ្លួនឯង` followed by a romanization parenthetical `(*...*)`.
 */
function matchOptionalPrefixedKhmer(str, startIdx) {
  const closeIdx = findMatchingDelim(str, startIdx, '(', ')');
  if (closeIdx === -1) return null;
  const inside = str.slice(startIdx + 1, closeIdx);
  // Must contain Khmer and NO Latin romanization inside the prefix parens
  if (!KHMER_CHAR_RE.test(inside) || /[a-zA-Z]/.test(inside)) return null;

  // Must be followed (optionally with 1 space) by more Khmer characters
  const afterClose = str.slice(closeIdx + 1);
  const contMatch = afterClose.match(
    /^(\s?[\u1780-\u17FF]+(?:[\u1780-\u17FF\s()]*[\u1780-\u17FF])?[?!។]?)\s*\(/
  );
  if (!contMatch) return null;

  const fullKhmer = str.slice(startIdx, closeIdx + 1) + contMatch[1];
  const romOpenIdx = closeIdx + 1 + contMatch[0].length - 1;
  const romCloseIdx = findMatchingDelim(str, romOpenIdx, '(', ')');
  if (romCloseIdx === -1) return null;

  const romRaw = str.slice(romOpenIdx + 1, romCloseIdx);
  if (KHMER_CHAR_RE.test(romRaw)) return null;

  return {
    khmer: fullKhmer.trim(),
    rom: cleanRomanization(romRaw),
    nextIndex: romCloseIdx + 1,
  };
}

/**
 * Matches a Khmer word/phrase starting at `startIdx`, optionally followed by
 * a parenthesized romanization `(*...*)` or `(rom)`.
 */
function matchKhmerPhrase(str, startIdx) {
  // Scan Khmer phrase: Khmer chars, spaces between Khmer words, inline optional
  // Khmer like `ទើប(តែ)` or `ម៉េច (បាន) អញ្ចឹង`, or `ឬ / ឬក៏` if followed by a
  // combined romanization containing `/`.
  let i = startIdx;
  let lastValidEnd = startIdx;

  while (i < str.length) {
    const ch = str[i];
    if (KHMER_CHAR_RE.test(ch)) {
      i++;
      lastValidEnd = i;
      continue;
    }
    // Inline optional Khmer like `ទើប(តែ)` or `ម៉េច (បាន) អញ្ចឹង`
    if (ch === '(') {
      const closeIdx = findMatchingDelim(str, i, '(', ')');
      if (closeIdx !== -1) {
        const inner = str.slice(i + 1, closeIdx);
        if (KHMER_CHAR_RE.test(inner) && !/[a-zA-Z]/.test(inner)) {
          i = closeIdx + 1;
          lastValidEnd = i;
          continue;
        }
      }
      break;
    }
    // Space followed by Khmer or `(Khmer)`
    if (ch === ' ') {
      const next = str[i + 1];
      if (next && KHMER_CHAR_RE.test(next)) {
        i++;
        continue;
      }
      if (next === '(') {
        const closeIdx = findMatchingDelim(str, i + 1, '(', ')');
        if (closeIdx !== -1) {
          const inner = str.slice(i + 2, closeIdx);
          if (KHMER_CHAR_RE.test(inner) && !/[a-zA-Z]/.test(inner)) {
            i = closeIdx + 1;
            lastValidEnd = i;
            continue;
          }
        }
      }
      // Slash inside a combined Khmer pair like `ឬ / ឬក៏ (*reu / reu-kaw*)`
      if (str.slice(i).startsWith(' / ')) {
        const afterSlash = str.slice(i + 3);
        const combinedMatch = afterSlash.match(
          /^([\u1780-\u17FF]+(?:\s+[\u1780-\u17FF]+)*)\s*\(([^)]*\/[^)]*)\)/
        );
        if (combinedMatch && !KHMER_CHAR_RE.test(combinedMatch[2])) {
          const khmer = str.slice(startIdx, i) + ' / ' + combinedMatch[1];
          const rom = cleanRomanization(combinedMatch[2]);
          const nextIndex = i + 3 + combinedMatch[0].length;
          return { khmer: khmer.trim(), rom, nextIndex };
        }
      }
      break;
    }
    // Punctuation attached directly to Khmer (`?`, `!`)
    if ((ch === '?' || ch === '!') && lastValidEnd === i) {
      i++;
      lastValidEnd = i;
      break;
    }
    break;
  }

  if (lastValidEnd === startIdx) return null;

  const khmer = str.slice(startIdx, lastValidEnd).trim();
  let j = lastValidEnd;
  while (j < str.length && str[j] === ' ') j++;

  // Check for immediately following parenthesized romanization `(*...*)` or `(...)`
  if (str[j] === '(') {
    const closeIdx = findMatchingDelim(str, j, '(', ')');
    if (closeIdx !== -1) {
      const romRaw = str.slice(j + 1, closeIdx);
      if (
        !KHMER_CHAR_RE.test(romRaw) &&
        !romRaw.trim().startsWith('+') &&
        !/^\[/.test(romRaw.trim())
      ) {
        return {
          khmer,
          rom: cleanRomanization(romRaw),
          nextIndex: closeIdx + 1,
        };
      }
    }
  }

  return { khmer, rom: '', nextIndex: lastValidEnd };
}

/**
 * Tokenizes a formula string into HAST elements.
 * Tracks whether any optional tokens were created in `state.hasOptional`.
 */
function tokenizeFormula(str, state, isInsideOptional = false) {
  const nodes = [];
  let i = 0;

  while (i < str.length) {
    // Skip whitespace
    if (/\s/.test(str[i])) {
      i++;
      continue;
    }

    // 1. Optional-prefixed Khmer like `(របស់)អ្នកណា? (*(ro-boh) neak naa?*)`
    if (str[i] === '(') {
      const prefixed = matchOptionalPrefixedKhmer(str, i);
      if (prefixed) {
        nodes.push(makeKhmerToken(prefixed.khmer, prefixed.rom, isInsideOptional));
        i = prefixed.nextIndex;
        continue;
      }

      // Otherwise treat `(...)` as an optional group
      const closeIdx = findMatchingDelim(str, i, '(', ')');
      if (closeIdx !== -1) {
        const innerRaw = str.slice(i + 1, closeIdx).trim();
        state.hasOptional = true;

        // Pull leading `+` outside the optional pill
        let inner = innerRaw;
        if (/^\+\s*/.test(inner)) {
          nodes.push(makeOpToken('+'));
          inner = inner.replace(/^\+\s*/, '').trim();
        }

        // Pull trailing `+` or `,` outside the optional pill
        let trailingOp = null;
        let trailingPunct = null;
        if (/\s*\+$/.test(inner)) {
          trailingOp = '+';
          inner = inner.replace(/\s*\+$/, '').trim();
        } else if (/,$/.test(inner)) {
          trailingPunct = ',';
          inner = inner.replace(/,$/, '').trim();
        }

        // Single slot inside optional: `([Subject])` or `(+ [Object])`
        if (
          inner.startsWith('[') &&
          findMatchingDelim(inner, 0, '[', ']') === inner.length - 1
        ) {
          nodes.push(makeSlotToken(inner.slice(1, -1), true));
        } else {
          // Single Khmer + romanization inside optional: `(ទេ *te*)` or `(ខ្ញុំ *knhom*)`
          const singleKmRom = inner.match(
            /^([\u1780-\u17FF]+(?:\s+[\u1780-\u17FF]+)*[?!]?)\s+\*?([^*[\]()+/,]+)\*?$/
          );
          if (singleKmRom && !KHMER_CHAR_RE.test(singleKmRom[2])) {
            nodes.push(
              makeKhmerToken(singleKmRom[1], singleKmRom[2].trim(), true)
            );
          } else {
            // Compound optional group (e.g. `ទៅៗ *teuv-teuv* / ជាងមុន *jeang mun*`)
            // Normalize `Khmer *rom*` inside compound optional groups to `Khmer (*rom*)`
            const normalizedInner = inner.replace(
              /([\u1780-\u17FF]+(?:\s+[\u1780-\u17FF]+)*[?!]?)\s+\*([^*]+)\*/g,
              '$1 (*$2*)'
            );
            const innerTokens = tokenizeFormula(normalizedInner, state, false);
            nodes.push({
              type: 'element',
              tagName: 'span',
              properties: { className: ['kgw-token-group', 'kgw-token--optional'] },
              children: [
                makeOptParen('('),
                makeSrOnly('optional: '),
                ...innerTokens,
                makeOptParen(')'),
              ],
            });
          }
        }

        if (trailingOp) nodes.push(makeOpToken(trailingOp));
        if (trailingPunct) nodes.push(makePunctToken(trailingPunct));
        i = closeIdx + 1;
        continue;
      }
    }

    // 2. Placeholder slot `[...]`
    if (str[i] === '[') {
      const closeIdx = findMatchingDelim(str, i, '[', ']');
      if (closeIdx !== -1) {
        const slotContent = str.slice(i + 1, closeIdx);
        nodes.push(makeSlotToken(slotContent, isInsideOptional));
        i = closeIdx + 1;
        continue;
      }
    }

    // 3. Italicized inline gloss or `*or*`
    if (str[i] === '*') {
      const endStar = str.indexOf('*', i + 1);
      if (endStar !== -1) {
        const inner = str.slice(i + 1, endStar).trim();
        if (inner.toLowerCase() === 'or') {
          nodes.push(makeOpToken('or'));
          i = endStar + 1;
          continue;
        }
        if (inner.startsWith('(') && inner.endsWith(')')) {
          nodes.push(makeInlineGloss(inner.slice(1, -1)));
          i = endStar + 1;
          continue;
        }
        // Quoted short gloss like `*"Not yet."*`
        nodes.push(makeInlineGloss(inner));
        i = endStar + 1;
        continue;
      }
    }

    // 4. Punctuation `។` (Khmer period U+17D4 is inside \u1780-\u17FF, so handle before Khmer phrase)
    if (str[i] === '។') {
      nodes.push(makePunctToken('។'));
      i++;
      continue;
    }

    // 5. Khmer phrase + optional romanization
    if (KHMER_CHAR_RE.test(str[i])) {
      const matched = matchKhmerPhrase(str, i);
      if (matched) {
        nodes.push(makeKhmerToken(matched.khmer, matched.rom, isInsideOptional));
        i = matched.nextIndex;
        continue;
      }
    }

    // 5. Operators `+`, `/`, standalone `or`
    if (str[i] === '+' || str[i] === '/') {
      nodes.push(makeOpToken(str[i]));
      i++;
      continue;
    }

    if (/^or(?=\s|$)/i.test(str.slice(i)) && (i === 0 || /\s/.test(str[i - 1]))) {
      nodes.push(makeOpToken('or'));
      i += 2;
      continue;
    }

    // 6. Ellipsis `...` or `…`
    if (str.startsWith('...', i)) {
      nodes.push(makePunctToken('...'));
      i += 3;
      continue;
    }
    if (str[i] === '…') {
      nodes.push(makePunctToken('…'));
      i++;
      continue;
    }

    // 7. Punctuation `,`, `?`, `!`, `។`, `.`, `:`
    if (',?!។.:'.includes(str[i])) {
      // Skip bare `:` before a quoted gloss (`: *"Not yet."*`)
      if (str[i] === ':' && /^\s*\*/.test(str.slice(i + 1))) {
        i++;
        continue;
      }
      nodes.push(makePunctToken(str[i]));
      i++;
      continue;
    }

    // 8. Fallback: consume plain text chunk until next special char
    let j = i + 1;
    while (
      j < str.length &&
      !'[()+/*,?!។.:…'.includes(str[j]) &&
      !KHMER_CHAR_RE.test(str[j])
    ) {
      j++;
    }
    const textChunk = str.slice(i, j).trim();
    if (textChunk) {
      nodes.push({
        type: 'element',
        tagName: 'span',
        properties: { className: ['kgw-token__text'] },
        children: [{ type: 'text', value: textChunk }],
      });
    }
    i = j;
  }

  return nodes;
}

/**
 * Extracts a trailing italicized gloss like `*(casual)*` or `*(first before other actions)*`
 * from the end of a formula string so it renders neatly as a row note.
 */
function splitTrailingGloss(formulaText) {
  const m = formulaText.match(/\s+\*\(([^*]+)\)\*\s*$/);
  if (!m) return { formula: formulaText, gloss: null };

  const before = formulaText.slice(0, m.index).trim();
  if (!before) return { formula: formulaText, gloss: null };

  // If the row already contains a mid-line inline gloss (e.g. `*(casual)* / ... *(more formal)*`
  // or `*(woman)* / ... *(man)*`), keep the final gloss inline so paired labels stay symmetric.
  if (/\*\([^)]+\)\*/.test(before)) {
    return { formula: formulaText, gloss: null };
  }

  return { formula: before, gloss: m[1].trim() };
}

function buildStructureCard(blockquoteNode) {
  const pNodes = (blockquoteNode.children || []).filter((c) =>
    isElement(c, 'p')
  );
  if (pNodes.length === 0) return null;

  const logicalRows = [];
  for (const p of pNodes) {
    logicalRows.push(...splitParagraphIntoLogicalRows(p));
  }
  if (logicalRows.length === 0) return null;

  const state = { hasOptional: false };
  const rowElements = [];

  for (const rowNodes of logicalRows) {
    const { labelNodes, formulaText } = extractLabelAndFormula(rowNodes);
    if (!formulaText && !labelNodes) continue;

    const { formula, gloss } = splitTrailingGloss(formulaText);
    const tokens = tokenizeFormula(formula, state, false);

    const rowChildren = [];
    if (logicalRows.length > 1 && labelNodes && labelNodes.length > 0) {
      rowChildren.push({
        type: 'element',
        tagName: 'div',
        properties: { className: ['kgw-structure__label'] },
        children: labelNodes,
      });
    }

    rowChildren.push({
      type: 'element',
      tagName: 'div',
      properties: { className: ['kgw-card-scroll'] },
      children: [
        {
          type: 'element',
          tagName: 'div',
          properties: { className: ['kgw-card-viewport'] },
          children: [
            {
              type: 'element',
              tagName: 'div',
              properties: { className: ['kgw-card-wrap'] },
              children: [
                {
                  type: 'element',
                  tagName: 'div',
                  properties: { className: ['kgw-structure__formula'] },
                  children: tokens,
                },
              ],
            },
          ],
        },
        {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['kgw-card-scrollbar'],
            'aria-hidden': 'true',
          },
          children: [
            {
              type: 'element',
              tagName: 'div',
              properties: { className: ['kgw-card-scrollbar__track'] },
              children: [
                {
                  type: 'element',
                  tagName: 'div',
                  properties: { className: ['kgw-card-scrollbar__thumb'] },
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    });

    if (gloss) {
      rowChildren.push({
        type: 'element',
        tagName: 'div',
        properties: { className: ['kgw-structure__gloss'] },
        children: textWithKhmerSpans(gloss),
      });
    }

    rowElements.push({
      type: 'element',
      tagName: logicalRows.length > 1 ? 'li' : 'div',
      properties: { className: ['kgw-structure__row'] },
      children: rowChildren,
    });
  }

  if (rowElements.length === 0) return null;

  const cardChildren = [];
  if (state.hasOptional) {
    cardChildren.push({
      type: 'element',
      tagName: 'div',
      properties: { className: ['kgw-structure__legend'] },
      children: [{ type: 'text', value: '( ) = optional' }],
    });
  }

  if (rowElements.length > 1) {
    cardChildren.push({
      type: 'element',
      tagName: 'ul',
      properties: { className: ['kgw-structure__list'] },
      children: rowElements,
    });
  } else {
    cardChildren.push(rowElements[0]);
  }

  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['kgw-structure-card', 'not-content'],
      role: 'region',
      'aria-label': 'Grammar structure',
    },
    children: cardChildren,
  };
}

function transformChildren(parent) {
  if (!parent || !Array.isArray(parent.children)) return;

  let inStructureSection = false;

  for (let i = 0; i < parent.children.length; i++) {
    const child = parent.children[i];
    if (!child || child.type !== 'element') continue;

    if (child.tagName === 'h2' || child.tagName === 'h3') {
      const headingText = getTextContent(child).trim().toLowerCase();
      inStructureSection = headingText === 'structure';
      continue;
    }

    if (inStructureSection && child.tagName === 'blockquote') {
      const card = buildStructureCard(child);
      if (card) {
        parent.children[i] = card;
      }
    }
  }
}

export function rehypeStructureBlocks() {
  return function transformer(tree) {
    transformChildren(tree);
  };
}
