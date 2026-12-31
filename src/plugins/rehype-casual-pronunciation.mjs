function getTextContent(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) {
    return node.children.map(getTextContent).join('');
  }
  return '';
}

function getElementsByTag(node, tagName) {
  if (!node || !Array.isArray(node.children)) return [];
  return node.children.filter(
    (child) => child && child.type === 'element' && child.tagName === tagName
  );
}

function findDirectChild(node, tagName) {
  if (!node || !Array.isArray(node.children)) return null;
  return (
    node.children.find(
      (child) => child && child.type === 'element' && child.tagName === tagName
    ) || null
  );
}

function normalizeForCompare(str) {
  return str.trim().replace(/\s+/g, ' ').toLowerCase();
}

function makeButton(value, label, pressed) {
  return {
    type: 'element',
    tagName: 'button',
    properties: {
      type: 'button',
      className: ['kgw-pron-btn'],
      'data-pron-value': value,
      'aria-pressed': pressed ? 'true' : 'false',
    },
    children: [{ type: 'text', value: label }],
  };
}

function makeHelpTooltip(base, index) {
  const cleanBase = base && base.endsWith('/') ? base.slice(0, -1) : base || '';
  const docsHref = `${cleanBase}/getting-started/casual-pronunciation-patterns/`;
  const popoverId = `kgw-pron-help-${index}`;

  return {
    type: 'element',
    tagName: 'span',
    properties: {
      className: ['kgw-pron-help'],
    },
    children: [
      {
        type: 'element',
        tagName: 'button',
        properties: {
          type: 'button',
          className: ['kgw-pron-help__btn'],
          'aria-label': 'About Careful vs. Casual pronunciation',
          'aria-controls': popoverId,
          'aria-expanded': 'false',
        },
        children: [{ type: 'text', value: '?' }],
      },
      {
        type: 'element',
        tagName: 'span',
        properties: {
          id: popoverId,
          className: ['kgw-pron-help__tooltip'],
        },
        children: [
          {
            type: 'text',
            value:
              'Switch between careful pronunciation and more casual, everyday speech. ',
          },
          {
            type: 'element',
            tagName: 'a',
            properties: {
              href: docsHref,
              className: ['kgw-pron-help__link'],
            },
            children: [{ type: 'text', value: 'Learn more →' }],
          },
        ],
      },
    ],
  };
}

function makeToolbar(base, index) {
  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['kgw-pron-toolbar'],
    },
    children: [
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['kgw-pron-toolbar__label'] },
        children: [{ type: 'text', value: 'Pronunciation:' }],
      },
      {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['kgw-pron-pills'],
          role: 'group',
          'aria-label': 'Pronunciation style',
        },
        children: [
          makeButton('careful', 'Careful', true),
          makeButton('casual', 'Casual', false),
        ],
      },
      makeHelpTooltip(base, index),
      {
        type: 'element',
        tagName: 'span',
        properties: {
          className: ['kgw-pron-casual-note'],
          role: 'status',
          'aria-live': 'polite',
          hidden: true,
        },
        children: [{ type: 'text', value: 'Audio not available for casual pronunciation' }],
      },
    ],
  };
}

function transformTable(table, base, state) {
  const thead = findDirectChild(table, 'thead');
  const tbody = findDirectChild(table, 'tbody');
  if (!thead || !tbody) return null;

  const headerRows = getElementsByTag(thead, 'tr');
  if (headerRows.length === 0) return null;

  const headerCells = getElementsByTag(headerRows[0], 'th');
  let romIdx = -1;
  let casualIdx = -1;

  headerCells.forEach((th, idx) => {
    const text = normalizeForCompare(getTextContent(th));
    if (text === 'romanization' && romIdx === -1) romIdx = idx;
    if (text === 'casual' && casualIdx === -1) casualIdx = idx;
  });

  if (romIdx === -1 || casualIdx === -1) return null;

  // Remove the Casual header cell
  const casualTh = headerCells[casualIdx];
  headerRows[0].children = headerRows[0].children.filter((c) => c !== casualTh);

  const bodyRows = getElementsByTag(tbody, 'tr');
  let hasAnyDiff = false;

  for (const tr of bodyRows) {
    const cells = getElementsByTag(tr, 'td');
    if (cells.length <= Math.max(romIdx, casualIdx)) continue;

    const romTd = cells[romIdx];
    const casualTd = cells[casualIdx];

    // Remove the Casual cell from the row
    tr.children = tr.children.filter((c) => c !== casualTd);

    const carefulText = normalizeForCompare(getTextContent(romTd));
    const casualText = normalizeForCompare(getTextContent(casualTd));
    const isSame =
      !casualText ||
      casualText === '—' ||
      casualText === '-' ||
      casualText === '–' ||
      casualText === carefulText;

    const carefulSpan = {
      type: 'element',
      tagName: 'span',
      properties: { className: ['kgw-rom-careful'] },
      children: [...(romTd.children || [])],
    };

    romTd.properties = romTd.properties || {};
    const existingClasses = Array.isArray(romTd.properties.className)
      ? romTd.properties.className
      : [];
    romTd.properties.className = [...existingClasses, 'kgw-rom-cell'];

    if (isSame) {
      romTd.properties['data-same'] = 'true';
      romTd.children = [carefulSpan];
    } else {
      hasAnyDiff = true;
      const casualSpan = {
        type: 'element',
        tagName: 'span',
        properties: { className: ['kgw-rom-casual'] },
        children: [...(casualTd.children || [])],
      };
      romTd.children = [carefulSpan, casualSpan];
    }
  }

  if (!hasAnyDiff) {
    return table;
  }

  state.count += 1;

  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['kgw-pron-block'],
      'data-pron-mode': 'careful',
    },
    children: [makeToolbar(base, state.count), table],
  };
}

function processNode(node, base, state) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child && child.type === 'element' && child.tagName === 'table') {
      const transformed = transformTable(child, base, state);
      if (transformed) {
        node.children[i] = transformed;
      }
    } else if (child) {
      processNode(child, base, state);
    }
  }
}

/**
 * Rehype plugin that converts Markdown example tables containing a
 * `Casual` column alongside `Romanization` into an interactive
 * Careful / Casual toggle without adding extra table columns.
 */
export function rehypeCasualPronunciation(options = {}) {
  const base = options.base || '';

  return function transformer(tree) {
    processNode(tree, base, { count: 0 });
  };
}
