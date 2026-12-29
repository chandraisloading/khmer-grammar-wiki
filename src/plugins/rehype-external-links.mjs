const EXTERNAL_HTTP_RE = /^https?:\/\//i;

function walk(node, visit) {
  visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child, visit);
    }
  }
}

function getClassList(properties) {
  const existing = properties?.className;
  if (Array.isArray(existing)) return existing.map(String);
  if (typeof existing === 'string') return existing.split(/\s+/).filter(Boolean);
  return [];
}

function getRelList(properties) {
  const existing = properties?.rel;
  if (Array.isArray(existing)) return existing.map(String);
  if (typeof existing === 'string') return existing.split(/\s+/).filter(Boolean);
  return [];
}

function hasExternalIcon(node) {
  let found = false;
  walk(node, (child) => {
    if (found || child.type !== 'element') return;
    if (getClassList(child.properties).includes('kgw-external-link__icon')) {
      found = true;
    }
  });
  return found;
}

function isExternalHref(href, siteOrigin, siteBase) {
  if (typeof href !== 'string' || !EXTERNAL_HTTP_RE.test(href)) {
    return false;
  }

  if (!siteOrigin) return true;

  try {
    const target = new URL(href);
    if (target.origin !== siteOrigin) return true;
    if (!siteBase) return false;
    const normalizedBase = siteBase.endsWith('/') ? siteBase : `${siteBase}/`;
    const isWithinSite =
      target.pathname === siteBase || target.pathname.startsWith(normalizedBase);
    return !isWithinSite;
  } catch {
    return false;
  }
}

function makeExternalLinkIcon() {
  return {
    type: 'element',
    tagName: 'svg',
    properties: {
      className: ['kgw-external-link__icon'],
      viewBox: '0 0 24 24',
      width: '13',
      height: '13',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    children: [
      {
        type: 'element',
        tagName: 'path',
        properties: { d: 'M15 3h6v6' },
        children: [],
      },
      {
        type: 'element',
        tagName: 'path',
        properties: { d: 'M10 14 21 3' },
        children: [],
      },
      {
        type: 'element',
        tagName: 'path',
        properties: {
          d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
        },
        children: [],
      },
    ],
  };
}

/**
 * Rehype plugin that opens external HTTP(S) Markdown links in a new tab
 * (`target="_blank" rel="noopener noreferrer"`) and appends an inline
 * external-link icon.
 */
export function rehypeExternalLinks(options = {}) {
  let siteOrigin = '';
  if (typeof options.site === 'string' && options.site) {
    try {
      siteOrigin = new URL(options.site).origin;
    } catch {
      siteOrigin = '';
    }
  }
  const siteBase =
    typeof options.base === 'string'
      ? options.base.replace(/\/+$/, '')
      : '';

  return function transformer(tree) {
    walk(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'a') return;

      const href = node.properties?.href;
      if (!isExternalHref(href, siteOrigin, siteBase)) return;

      node.properties = node.properties || {};
      node.properties.target = '_blank';

      const relTokens = new Set(getRelList(node.properties));
      relTokens.add('noopener');
      relTokens.add('noreferrer');
      node.properties.rel = Array.from(relTokens).join(' ');

      const classes = new Set(getClassList(node.properties));
      classes.add('kgw-external-link');
      node.properties.className = Array.from(classes);

      if (
        node.properties['data-no-external-icon'] === undefined &&
        !hasExternalIcon(node)
      ) {
        node.children = Array.isArray(node.children) ? node.children : [];
        node.children.push(makeExternalLinkIcon());
        node.children.push({
          type: 'element',
          tagName: 'span',
          properties: { className: ['sr-only'] },
          children: [{ type: 'text', value: ' (opens in a new tab)' }],
        });
      }
    });
  };
}
