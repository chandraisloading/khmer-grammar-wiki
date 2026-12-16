const AUDIO_EXT_RE = /\.(mp3|ogg|m4a|wav)(\?.*)?$/i;

function getTextContent(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) {
    return node.children.map(getTextContent).join('');
  }
  return '';
}

function withBase(href, base) {
  if (!base || !href.startsWith('/')) return href;
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  if (href.startsWith(`${cleanBase}/`) || href === cleanBase) return href;
  return `${cleanBase}${href}`;
}

function walk(node, visit) {
  visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child, visit);
    }
  }
}

/**
 * Rehype plugin that transforms Markdown audio links such as
 * `[Play](/audio/progressive-kompong/ex1.mp3)` into compact inline play buttons.
 */
export function rehypeAudioLinks(options = {}) {
  const base = options.base || '';

  return function transformer(tree) {
    walk(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'a') return;

      const href = node.properties?.href;
      if (typeof href !== 'string' || !AUDIO_EXT_RE.test(href)) return;

      const label = getTextContent(node).trim() || 'Play';
      const src = withBase(href, base);

      node.tagName = 'button';
      node.properties = {
        type: 'button',
        className: ['audio-play-btn'],
        'data-audio-src': src,
        'aria-label': `Play audio: ${label}`,
        'aria-pressed': 'false',
      };
      node.children = [
        {
          type: 'element',
          tagName: 'span',
          properties: {
            className: ['audio-play-btn__icon'],
            'aria-hidden': 'true',
          },
          children: [{ type: 'text', value: '▶' }],
        },
        {
          type: 'element',
          tagName: 'span',
          properties: {
            className: ['audio-play-btn__label'],
          },
          children: [{ type: 'text', value: label }],
        },
      ];
    });
  };
}
