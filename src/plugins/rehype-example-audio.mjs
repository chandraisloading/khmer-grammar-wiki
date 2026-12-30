import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashKhmerText, normalizeKhmerForKey } from '../utils/audio-text.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_MANIFEST_PATH = path.resolve(__dirname, '../data/audio-manifest.json');

function getTextWithBreaks(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (node.type === 'raw') {
    return (node.value || '').replace(/<br\s*\/?>/gi, '\n');
  }
  if (node.type === 'element' && node.tagName === 'br') return '\n';
  if (Array.isArray(node.children)) {
    return node.children.map(getTextWithBreaks).join('');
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

function hasClass(node, className) {
  const classes = node?.properties?.className;
  return Array.isArray(classes) && classes.includes(className);
}

function resolveAudioUrl(audioBaseUrl, relPath) {
  const cleanBase = (audioBaseUrl || '').replace(/\/+$/, '');
  const cleanRel = String(relPath || '').replace(/^\/+/, '');
  return cleanBase ? `${cleanBase}/${cleanRel}` : `/${cleanRel}`;
}

function loadManifest(manifestPath) {
  try {
    if (!fs.existsSync(manifestPath)) return {};
    const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const flat = {};
    for (const [key, value] of Object.entries(raw || {})) {
      if (!value || typeof value !== 'object') continue;
      if (typeof value.careful === 'string' || typeof value.casual === 'string') {
        flat[key] = value;
      } else {
        for (const [hash, entry] of Object.entries(value)) {
          if (entry && typeof entry === 'object') {
            flat[hash] = entry;
          }
        }
      }
    }
    return flat;
  } catch {
    return {};
  }
}

function makeSpeakerSvg() {
  return {
    type: 'element',
    tagName: 'svg',
    properties: {
      viewBox: '0 0 24 24',
      width: '15',
      height: '15',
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
        tagName: 'polygon',
        properties: { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' },
        children: [],
      },
      {
        type: 'element',
        tagName: 'path',
        properties: {
          className: ['audio-speaker__wave'],
          d: 'M15.54 8.46a5 5 0 0 1 0 7.07',
        },
        children: [],
      },
      {
        type: 'element',
        tagName: 'path',
        properties: {
          className: ['audio-speaker__wave'],
          d: 'M19.07 4.93a10 10 0 0 1 0 14.14',
        },
        children: [],
      },
    ],
  };
}

function containsInteractive(nodes) {
  if (!Array.isArray(nodes)) return false;
  for (const node of nodes) {
    if (!node || node.type !== 'element') continue;
    if (node.tagName === 'a' || node.tagName === 'button') return true;
    if (containsInteractive(node.children)) return true;
  }
  return false;
}

function unwrapKhmerCode(nodes) {
  if (!Array.isArray(nodes)) return [];
  const result = [];
  for (const node of nodes) {
    if (
      node &&
      node.type === 'element' &&
      node.tagName === 'code' &&
      /[\u1780-\u17FF]/.test(getTextWithBreaks(node))
    ) {
      result.push(...unwrapKhmerCode(node.children || []));
    } else if (node && node.type === 'element' && Array.isArray(node.children)) {
      result.push({ ...node, children: unwrapKhmerCode(node.children) });
    } else {
      result.push(node);
    }
  }
  return result;
}

function makeInlinePlayButton(entry, audioBaseUrl, contentChildren = null) {
  const src = resolveAudioUrl(audioBaseUrl, entry.careful);
  const hasContent = Array.isArray(contentChildren) && contentChildren.length > 0;
  const properties = {
    type: 'button',
    className: hasContent
      ? ['audio-play-btn', 'audio-play-btn--inline', 'audio-play-btn--phrase']
      : ['audio-play-btn', 'audio-play-btn--inline'],
    'data-audio-src': src,
    'data-icon-style': 'speaker',
    'aria-label': 'Play careful pronunciation',
    'aria-pressed': 'false',
  };

  if (!entry.casual) {
    properties['data-careful-only'] = 'true';
  }

  const children = [];
  if (hasContent) {
    children.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['audio-play-btn__text'] },
      children: contentChildren,
    });
  }
  children.push({
    type: 'element',
    tagName: 'span',
    properties: {
      className: ['audio-play-btn__icon'],
      'aria-hidden': 'true',
    },
    children: [makeSpeakerSvg()],
  });

  return {
    type: 'element',
    tagName: 'button',
    properties,
    children,
  };
}

function hasKhmerCodeDescendant(node) {
  if (!node || !Array.isArray(node.children)) return false;
  for (const child of node.children) {
    if (!child || child.type !== 'element') continue;
    if (child.tagName === 'code' && /[\u1780-\u17FF]/.test(getTextWithBreaks(child))) {
      return true;
    }
    if (hasKhmerCodeDescendant(child)) return true;
  }
  return false;
}

function injectInlineCodeAudio(node, manifest, audioBaseUrl, { allowLinkSiblingButton = false } = {}) {
  if (!node || !Array.isArray(node.children)) return;
  const nextChildren = [];
  for (const child of node.children) {
    if (child && child.type === 'element' && child.tagName === 'code') {
      const rawText = getTextWithBreaks(child);
      if (/[\u1780-\u17FF]/.test(rawText)) {
        const normalized = normalizeKhmerForKey(rawText);
        const entry = normalized ? manifest[hashKhmerText(normalized)] : null;
        if (entry?.careful && !containsInteractive(child.children)) {
          nextChildren.push(makeInlinePlayButton(entry, audioBaseUrl, child.children || []));
          continue;
        }
      }
      nextChildren.push(child);
    } else if (child && child.type === 'element' && child.tagName === 'a') {
      nextChildren.push(child);
      if (allowLinkSiblingButton) {
        const rawText = getTextWithBreaks(child);
        if (/[\u1780-\u17FF]/.test(rawText)) {
          const normalized = normalizeKhmerForKey(rawText);
          const entry = normalized ? manifest[hashKhmerText(normalized)] : null;
          if (entry?.careful) {
            nextChildren.push({ type: 'text', value: ' ' });
            nextChildren.push(makeInlinePlayButton(entry, audioBaseUrl));
          }
        }
      }
    } else if (child && child.type === 'element' && child.tagName !== 'button') {
      injectInlineCodeAudio(child, manifest, audioBaseUrl, { allowLinkSiblingButton });
      nextChildren.push(child);
    } else {
      nextChildren.push(child);
    }
  }
  node.children = nextChildren;
}

function markExampleHighlights(node) {
  if (!node || !Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (!child || child.type !== 'element') continue;
    if (child.tagName === 'strong') {
      const text = getTextWithBreaks(child).trim();
      if (text) {
        child.properties = child.properties || {};
        const classes = Array.isArray(child.properties.className)
          ? child.properties.className
          : [];
        const cls = /^[A-Z]:$/.test(text) ? 'kgw-speaker-label' : 'kgw-example-highlight';
        if (!classes.includes(cls)) {
          child.properties.className = [...classes, cls];
        }
      }
    }
    markExampleHighlights(child);
  }
}

function injectAudioIntoTable(table, manifest, audioBaseUrl, { includeAllColumns = false } = {}) {
  const thead = findDirectChild(table, 'thead');
  const tbody = findDirectChild(table, 'tbody');
  if (!thead || !tbody) return;

  const headerRows = getElementsByTag(thead, 'tr');
  if (headerRows.length === 0) return;

  const headerCells = getElementsByTag(headerRows[0], 'th');
  const khIdx = headerCells.findIndex(
    (th) => getTextWithBreaks(th).trim().toLowerCase() === 'khmer'
  );
  const romIdx = headerCells.findIndex(
    (th) => getTextWithBreaks(th).trim().toLowerCase() === 'romanization'
  );
  if (khIdx === -1 && !includeAllColumns) return;

  const bodyRows = getElementsByTag(tbody, 'tr');
  for (const tr of bodyRows) {
    const cells = getElementsByTag(tr, 'td');
    for (let colIdx = 0; colIdx < cells.length; colIdx++) {
      const td = cells[colIdx];
      if (colIdx === khIdx) {
        markExampleHighlights(td);
        if (hasKhmerCodeDescendant(td)) {
          injectInlineCodeAudio(td, manifest, audioBaseUrl, { allowLinkSiblingButton: true });
        } else {
          const normalized = normalizeKhmerForKey(getTextWithBreaks(td));
          if (normalized) {
            const hash = hashKhmerText(normalized);
            const entry = manifest[hash];
            if (entry?.careful) {
              const originalChildren = Array.isArray(td.children) ? [...td.children] : [];
              if (containsInteractive(originalChildren)) {
                td.children = [
                  ...originalChildren,
                  { type: 'text', value: ' ' },
                  makeInlinePlayButton(entry, audioBaseUrl),
                ];
              } else {
                td.children = [
                  makeInlinePlayButton(entry, audioBaseUrl, unwrapKhmerCode(originalChildren)),
                ];
              }
            }
          }
        }
      } else {
        if (colIdx === romIdx) {
          markExampleHighlights(td);
        }
        if (includeAllColumns) {
          injectInlineCodeAudio(td, manifest, audioBaseUrl);
        }
      }
    }
  }
}

function normalizeStructureKhmerForKey(rawText) {
  const withoutParens = String(rawText || '').replace(/[()]/g, '');
  return normalizeKhmerForKey(withoutParens);
}

function injectAudioIntoStructureCard(node, manifest, audioBaseUrl) {
  if (!node || !Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (!child || child.type !== 'element') continue;
    if (child.tagName === 'span' && hasClass(child, 'kgw-token__km')) {
      const rawText = getTextWithBreaks(child);
      if (/[\u1780-\u17FF]/.test(rawText) && !containsInteractive(child.children)) {
        const normalized = normalizeStructureKhmerForKey(rawText);
        const entry = normalized ? manifest[hashKhmerText(normalized)] : null;
        if (entry?.careful) {
          const btn = makeInlinePlayButton(entry, audioBaseUrl, child.children || []);
          btn.properties.className.push('audio-play-btn--structure');
          child.children = [btn];
        }
      }
      continue;
    }
    if (child.tagName !== 'button') {
      injectAudioIntoStructureCard(child, manifest, audioBaseUrl);
    }
  }
}

/**
 * Rehype plugin that automatically injects inline play buttons into the Khmer
 * column of `## Examples` tables (and `.kgw-token__km` spans inside
 * `## Structure` Formula Cards) whenever a matching entry exists in
 * `src/data/audio-manifest.json`.
 */
export function rehypeExampleAudio(options = {}) {
  const audioBaseUrl = options.audioBaseUrl || '';
  const manifestPath = options.manifestPath || DEFAULT_MANIFEST_PATH;
  let cachedManifest = null;
  let cachedMtimeMs = -1;

  function getManifest() {
    try {
      const stat = fs.statSync(manifestPath);
      if (cachedManifest && stat.mtimeMs === cachedMtimeMs) {
        return cachedManifest;
      }
      cachedManifest = loadManifest(manifestPath);
      cachedMtimeMs = stat.mtimeMs;
      return cachedManifest;
    } catch {
      return {};
    }
  }

  return function transformer(tree, file) {
    const manifest = getManifest();
    if (!manifest || Object.keys(manifest).length === 0) return;
    if (!tree || !Array.isArray(tree.children)) return;

    const includeAllTables = Boolean(file?.data?.astro?.frontmatter?.audioAllTables);
    let inH2Examples = includeAllTables;
    let inExamples = includeAllTables;
    for (const child of tree.children) {
      if (!child || child.type !== 'element') continue;

      if (!includeAllTables) {
        const h2 =
          child.tagName === 'h2'
            ? child
            : child.tagName === 'div'
              ? findDirectChild(child, 'h2')
              : null;
        if (h2) {
          inH2Examples = getTextWithBreaks(h2).toLowerCase().includes('example');
          inExamples = inH2Examples;
          continue;
        }

        const h3 =
          child.tagName === 'h3'
            ? child
            : child.tagName === 'div'
              ? findDirectChild(child, 'h3')
              : null;
        if (h3) {
          inExamples = inH2Examples || getTextWithBreaks(h3).toLowerCase().includes('example');
          continue;
        }
      }

      if (child.tagName === 'div' && hasClass(child, 'kgw-structure-card')) {
        injectAudioIntoStructureCard(child, manifest, audioBaseUrl);
        continue;
      }

      if (!inExamples) continue;

      if (child.tagName === 'table') {
        injectAudioIntoTable(child, manifest, audioBaseUrl, {
          includeAllColumns: includeAllTables,
        });
      } else if (child.tagName === 'div' && hasClass(child, 'kgw-pron-block')) {
        const table = findDirectChild(child, 'table');
        if (table) {
          injectAudioIntoTable(table, manifest, audioBaseUrl, {
            includeAllColumns: includeAllTables,
          });
        }
      }
    }
  };
}
