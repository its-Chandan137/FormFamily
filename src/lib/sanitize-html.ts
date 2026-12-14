const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'a',
  'h1',
  'h2',
  'h3',
  'h4',
  'blockquote',
  'code',
  'pre',
  'span',
  'div',
]);

const FORBIDDEN_BLOCK_TAGS =
  /<(script|style|iframe|object|embed|form)\b[^>]*>[\s\S]*?<\/\1>/gi;
const FORBIDDEN_VOID_TAGS =
  /<(script|style|iframe|object|embed|form)\b[^>]*\/?>/gi;

function sanitizeAttributes(tag: string, rawAttrs: string): string {
  if (!rawAttrs.trim()) return '';
  const kept: string[] = [];
  const attrRegex =
    /([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    if (name.startsWith('on') || name === 'style') continue;
    if (name === 'class') {
      kept.push(`class="${val.replace(/"/g, '&quot;')}"`);
    } else if (
      tag === 'a' &&
      (name === 'href' || name === 'target' || name === 'rel')
    ) {
      if (name === 'href' && /^\s*(javascript|data|vbscript):/i.test(val)) {
        continue;
      }
      kept.push(`${name}="${val.replace(/"/g, '&quot;')}"`);
    }
  }
  return kept.length > 0 ? ` ${kept.join(' ')}` : '';
}

/**
 * Sanitise user-authored rich text before rendering on public/applicant-facing pages.
 * Strips script tags, inline event handlers, and disallowed markup/attributes.
 */
export function sanitizeHtml(dirty: string | undefined | null): string {
  if (!dirty) return '';
  let cleaned = dirty
    .replace(FORBIDDEN_BLOCK_TAGS, '')
    .replace(FORBIDDEN_VOID_TAGS, '');

  cleaned = cleaned.replace(
    /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g,
    (_full, slash: string, rawTag: string, attrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return '';
      if (slash) return `</${tag}>`;
      const isSelfClosing = attrs.trim().endsWith('/');
      const cleanAttrs = sanitizeAttributes(
        tag,
        isSelfClosing ? attrs.replace(/\/\s*$/, '') : attrs,
      );
      return `<${tag}${cleanAttrs}${isSelfClosing ? ' /' : ''}>`;
    },
  );

  return cleaned;
}
