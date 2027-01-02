/**
 * Rehype plugin that wraps Markdown <table> elements in a horizontally
 * scrollable container so wide tables stay readable on mobile screens,
 * and classifies columns on non-example reference tables for content-aware sizing.
 */
const COMPACT_MAX_BODY_CHARS = 16;
const COMPACT_MAX_HEADER_CHARS = 18;
const PROSE_MIN_BODY_CHARS = 45;

function getText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) return node.children.map(getText).join('');
  return '';
}

function getClasses(node) {
  const existing = node?.properties?.className;
  if (Array.isArray(existing)) return [...existing];
  if (typeof existing === 'string') return existing.split(/\s+/).filter(Boolean);
  return [];
}

function addClass(node, cls) {
  const classes = getClasses(node);
  if (!classes.includes(cls)) {
    classes.push(cls);
  }
  node.properties = { ...(node.properties || {}), className: classes };
}

function getVisibleTextLength(cellNode) {
  const children = Array.isArray(cellNode?.children) ? cellNode.children : [];
  const romSpans = children.filter((c) => {
    if (!c || c.type !== 'element') return false;
    const classes = getClasses(c);
    return classes.includes('kgw-rom-careful') || classes.includes('kgw-rom-casual');
  });

  if (romSpans.length > 0) {
    return Math.max(
      ...romSpans.map((span) => getText(span).trim().replace(/\s+/g, ' ').length),
    );
  }

  return getText(cellNode).trim().replace(/\s+/g, ' ').length;
}

function isExampleTable(tableNode) {
  const thead = (tableNode.children || []).find(
    (c) => c && c.type === 'element' && c.tagName === 'thead',
  );
  const tr = (thead?.children || []).find(
    (c) => c && c.type === 'element' && c.tagName === 'tr',
  );
  const headers = (tr?.children || [])
    .filter((c) => c && c.type === 'element' && c.tagName === 'th')
    .map((th) => getText(th).trim().toLowerCase());
  return headers[0] === 'english' && headers.includes('khmer');
}

function classifyReferenceTable(tableNode) {
  addClass(tableNode, 'kgw-ref-table');

  const thead = (tableNode.children || []).find(
    (c) => c && c.type === 'element' && c.tagName === 'thead',
  );
  const tbody = (tableNode.children || []).find(
    (c) => c && c.type === 'element' && c.tagName === 'tbody',
  );
  const headerRow = (thead?.children || []).find(
    (c) => c && c.type === 'element' && c.tagName === 'tr',
  );
  const headerCells = (headerRow?.children || []).filter(
    (c) => c && c.type === 'element' && c.tagName === 'th',
  );
  const bodyRows = (tbody?.children || []).filter(
    (c) => c && c.type === 'element' && c.tagName === 'tr',
  );

  const colCount = headerCells.length;
  if (colCount === 0 || bodyRows.length === 0) return;

  const rowCells = bodyRows.map((tr) =>
    (tr.children || []).filter((c) => c && c.type === 'element' && c.tagName === 'td'),
  );

  const colTypes = headerCells.map((th, colIdx) => {
    const headerLen = getText(th).trim().replace(/\s+/g, ' ').length;
    let maxBodyLen = 0;
    for (const cells of rowCells) {
      if (colIdx < cells.length) {
        maxBodyLen = Math.max(maxBodyLen, getVisibleTextLength(cells[colIdx]));
      }
    }

    if (maxBodyLen >= PROSE_MIN_BODY_CHARS) return 'prose';
    if (maxBodyLen <= COMPACT_MAX_BODY_CHARS && headerLen <= COMPACT_MAX_HEADER_CHARS) {
      return 'compact';
    }
    return 'normal';
  });

  // If every column is compact, let them distribute naturally instead of shrinking all to 1%
  const hasFlexibleCol = colTypes.some((type) => type !== 'compact');
  const finalTypes = hasFlexibleCol ? colTypes : colTypes.map(() => 'normal');

  for (let colIdx = 0; colIdx < colCount; colIdx++) {
    const colClass = `kgw-col--${finalTypes[colIdx]}`;
    addClass(headerCells[colIdx], colClass);
    for (const cells of rowCells) {
      if (colIdx < cells.length) {
        addClass(cells[colIdx], colClass);
      }
    }
  }
}

function wrapTables(node) {
  if (!Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child && child.type === 'element' && child.tagName === 'table') {
      if (isExampleTable(child)) {
        addClass(child, 'kgw-example-table');
      } else {
        classifyReferenceTable(child);
      }
      node.children[i] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['kgw-table-scroll'],
        },
        children: [
          {
            type: 'element',
            tagName: 'div',
            properties: {
              className: ['kgw-table-viewport'],
            },
            children: [
              {
                type: 'element',
                tagName: 'div',
                properties: {
                  className: ['kgw-table-wrap'],
                },
                children: [child],
              },
            ],
          },
          {
            type: 'element',
            tagName: 'div',
            properties: {
              className: ['kgw-table-scrollbar'],
              'aria-hidden': 'true',
            },
            children: [
              {
                type: 'element',
                tagName: 'div',
                properties: {
                  className: ['kgw-table-scrollbar__track'],
                },
                children: [
                  {
                    type: 'element',
                    tagName: 'div',
                    properties: {
                      className: ['kgw-table-scrollbar__thumb'],
                    },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      };
    } else if (child) {
      wrapTables(child);
    }
  }
}

export function rehypeResponsiveTables() {
  return function transformer(tree) {
    wrapTables(tree);
  };
}
