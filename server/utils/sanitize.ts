// Lightweight HTML sanitizer for admin-authored rich-text content.
// Strips dangerous tags, inline event handlers, and unsafe URL schemes.
const DANGEROUS_TAG_RE = /<\s*(script|iframe|object|embed|style|form|input|button|textarea|select|meta|link|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|iframe|object|embed|style|form|input|button|textarea|select|meta|link|base)\b[^>]*\/?>/gi
const EVENT_HANDLER_RE = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi
const UNSAFE_URL_RE = /(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data:(?!image\/(?:png|jpe?g|webp|gif|svg\+xml)))[^"']*\2/gi

export function sanitizePostHtml(html: unknown): string {
  if (typeof html !== 'string') return ''
  return html
    .replace(DANGEROUS_TAG_RE, '')
    .replace(EVENT_HANDLER_RE, '')
    .replace(UNSAFE_URL_RE, '$1="#"')
    .trim()
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
