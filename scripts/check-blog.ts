import assert from 'node:assert/strict'
import { sanitizePostHtml, stripHtmlToText } from '../server/utils/sanitize'
import { slugify, validateProductIds } from '../server/utils/validation'

// 1. HTML sanitization checks
const dirty = '<p>Hello <script>alert(1)</script><a href="javascript:evil()" onclick="steal()">link</a></p>'
const clean = sanitizePostHtml(dirty)
assert(!clean.includes('<script'), 'script tag must be stripped')
assert(!clean.includes('onclick'), 'inline event handler must be stripped')
assert(!clean.includes('javascript:'), 'javascript: URL must be neutralized')
assert.equal(stripHtmlToText('<p>Satu <strong>dua</strong></p>'), 'Satu dua')

// 2. Slug & productIds checks
assert.equal(slugify('Review Keyboard Mechanical 2026!'), 'review-keyboard-mechanical-2026')
assert.deepEqual(validateProductIds(['1', 2, 2, -1, 'abc', 3]), [1, 2, 3])

console.log('Blog utils self-check passed.')
