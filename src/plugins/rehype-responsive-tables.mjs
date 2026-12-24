/**
 * Rehype plugin that wraps Markdown <table> elements in a horizontally
 * scrollable container so wide tables stay readable on mobile screens.
 */
function wrapTables(node) {
  if (!Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child && child.type === 'element' && child.tagName === 'table') {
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
