const KHMER_RE = /[\u1780-\u17FF]/;
const LATIN_RE = /[A-Za-z]/;
const QUOTED_GLOSS_RE = /^[\s"'“‘]/;

function getText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) {
    return node.children.map(getText).join('');
  }
  return '';
}

function isEmElement(node) {
  return Boolean(node && node.type === 'element' && node.tagName === 'em');
}

function isRomanizationEm(node) {
  if (!isEmElement(node)) return false;
  const text = getText(node).trim();
  if (!text) return false;
  if (QUOTED_GLOSS_RE.test(text)) return false;
  if (KHMER_RE.test(text)) return false;
  return LATIN_RE.test(text);
}

function matchesOnlyFiles(file, onlyFiles) {
  if (!Array.isArray(onlyFiles) || onlyFiles.length === 0) return true;
  const filePath = String(file?.history?.[0] || file?.path || '').replace(/\\/g, '/');
  if (!filePath) return false;
  return onlyFiles.some((target) => {
    const clean = String(target).replace(/\\/g, '/').replace(/^\/+/, '');
    return filePath.endsWith(`/${clean}`) || filePath === clean;
  });
}

function unwrapEmChildren(emNode) {
  return Array.isArray(emNode.children) ? emNode.children : [];
}

/**
 * Checks whether the nodes immediately following `children[idx]` (a Khmer `<code>`)
 * form an adjacent romanization pair:
 *  - ` (*rom*)`
 *  - ` (*rom1* / *rom2*)`
 *  - ` (*rom*, gloss...)` (absorbs `*rom*`, keeps ` (gloss...)`)
 *  - ` *rom*` (bare romanization right after Khmer)
 *
 * Returns `{ romChildren, nextIndex, trailingNodes }` if matched, or `null`.
 */
function matchFollowingRomanization(children, idx) {
  const n1 = children[idx + 1];
  const n2 = children[idx + 2];

  // Pattern A: ` (` + `<em>rom</em>` (+ optional ` / ` + `<em>rom2</em>`) + `)` or `, gloss...`
  if (
    n1 &&
    n1.type === 'text' &&
    /^\s*\($/.test(n1.value) &&
    isRomanizationEm(n2)
  ) {
    const romChildren = [...unwrapEmChildren(n2)];
    let cursor = idx + 3;

    // Optional slash-separated alternate romanization: ` (*rom1* / *rom2*)`
    while (
      children[cursor]?.type === 'text' &&
      /^\s*\/\s*$/.test(children[cursor].value) &&
      isRomanizationEm(children[cursor + 1])
    ) {
      romChildren.push({ type: 'text', value: ' / ' });
      romChildren.push(...unwrapEmChildren(children[cursor + 1]));
      cursor += 2;
    }

    const after = children[cursor];
    if (after && after.type === 'text') {
      // Exact close: ` (*rom*)`
      if (after.value.startsWith(')')) {
        const rest = after.value.slice(1);
        const trailingNodes = rest ? [{ type: 'text', value: rest }] : [];
        return { romChildren, nextIndex: cursor + 1, trailingNodes };
      }

      // Gloss follows inside the same parens: ` (*rom*, "with")` -> keep ` ("with")`
      if (/^,\s*/.test(after.value)) {
        const rest = after.value.replace(/^,\s*/, '');
        const trailingNodes = [{ type: 'text', value: n1.value }];
        if (rest) {
          trailingNodes.push({ type: 'text', value: rest });
        }
        return { romChildren, nextIndex: cursor + 1, trailingNodes };
      }
    }
  }

  // Pattern B: bare ` *rom*` (whitespace-only separator + romanization <em>)
  if (
    n1 &&
    n1.type === 'text' &&
    /^\s+$/.test(n1.value) &&
    isRomanizationEm(n2)
  ) {
    return {
      romChildren: [...unwrapEmChildren(n2)],
      nextIndex: idx + 3,
      trailingNodes: [],
    };
  }

  return null;
}

function getSingleKhmerCodeFromStrong(node) {
  if (!node || node.type !== 'element' || (node.tagName !== 'strong' && node.tagName !== 'b')) {
    return null;
  }
  if (!Array.isArray(node.children) || node.children.length !== 1) return null;
  const only = node.children[0];
  if (!only || only.type !== 'element' || only.tagName !== 'code') return null;
  return KHMER_RE.test(getText(only)) ? only : null;
}

function makePairedChip(codeNode, paired, extraClasses = []) {
  const text = getText(codeNode);
  const hasLatin = LATIN_RE.test(text);
  const existingClasses = Array.isArray(codeNode.properties?.className)
    ? codeNode.properties.className
    : [];

  const kmSpan = {
    type: 'element',
    tagName: 'span',
    properties: {
      className: [
        'kgw-km-chip__km',
        ...(hasLatin ? ['kgw-km-chip__km--mixed'] : []),
      ],
      ...(!hasLatin ? { lang: 'km' } : {}),
    },
    children: codeNode.children || [],
  };

  const romSpan = {
    type: 'element',
    tagName: 'span',
    properties: { className: ['kgw-km-chip__rom'] },
    children: paired.romChildren,
  };

  return {
    type: 'element',
    tagName: 'span',
    properties: {
      ...(codeNode.properties || {}),
      className: [...existingClasses, ...extraClasses, 'kgw-km-chip', 'kgw-km-chip--paired'],
    },
    children: [kmSpan, { type: 'text', value: ' ' }, romSpan],
  };
}

function transformNode(node, inPre = false) {
  if (!node || !Array.isArray(node.children)) return;

  const nextChildren = [];
  const children = node.children;

  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    if (!child || child.type !== 'element') {
      nextChildren.push(child);
      continue;
    }

    if (child.tagName === 'pre') {
      transformNode(child, true);
      nextChildren.push(child);
      continue;
    }

    // Handle **`Khmer`** (*rom*) where bold wraps only the Khmer code span
    if (!inPre) {
      const strongCode = getSingleKhmerCodeFromStrong(child);
      if (strongCode) {
        const paired = matchFollowingRomanization(children, i);
        if (paired) {
          nextChildren.push(makePairedChip(strongCode, paired));
          for (const trailing of paired.trailingNodes) {
            nextChildren.push(trailing);
          }
          i = paired.nextIndex - 1;
          continue;
        }
      }
    }

    if (!inPre && child.tagName === 'code') {
      const text = getText(child);
      const hasKhmer = KHMER_RE.test(text);
      const hasLatin = LATIN_RE.test(text);
      const existingClasses = Array.isArray(child.properties?.className)
        ? child.properties.className
        : [];

      // For Khmer spans, check if romanization immediately follows and pair them into one chip
      const paired = hasKhmer ? matchFollowingRomanization(children, i) : null;
      if (paired) {
        nextChildren.push(makePairedChip(child, paired));
        for (const trailing of paired.trailingNodes) {
          nextChildren.push(trailing);
        }
        i = paired.nextIndex - 1;
        continue;
      }

      const modifier = hasKhmer
        ? hasLatin
          ? 'kgw-km-chip--mixed'
          : null
        : 'kgw-km-chip--latin';
      const className = [
        ...existingClasses,
        'kgw-km-chip',
        ...(modifier ? [modifier] : []),
      ];
      const nextProperties = {
        ...(child.properties || {}),
        className,
      };
      if (hasKhmer && !hasLatin) {
        nextProperties.lang = 'km';
      }
      nextChildren.push({
        ...child,
        tagName: 'span',
        properties: nextProperties,
      });
      continue;
    }

    transformNode(child, inPre);
    nextChildren.push(child);
  }

  node.children = nextChildren;
}

/**
 * Rehype plugin that transforms inline `<code>` spans across learner docs into
 * soft-tinted `<span class="kgw-km-chip">` elements. When a Khmer inline span
 * is immediately followed by romanization (`(*rom*)` or `*rom*`), both are
 * grouped into a single `.kgw-km-chip--paired` highlight block without
 * redundant parentheses, keeping `lang="km"` strictly on the Khmer script.
 *
 * Runs after `rehypeExampleAudio` and `rehypeStructureBlocks` so audio-enabled
 * Khmer buttons and structure formula cards remain untouched, and skips fenced
 * `<pre><code>` blocks.
 */
export function rehypeInlineKhmer(options = {}) {
  const onlyFiles = options.onlyFiles || null;

  return function transformer(tree, file) {
    if (!matchesOnlyFiles(file, onlyFiles)) return;
    transformNode(tree, false);
  };
}
