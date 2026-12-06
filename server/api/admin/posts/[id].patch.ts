import { eq } from 'drizzle-orm'
import { requireAdmin } from '../../../utils/auth'
import { getDb, ensureTablesExist } from '../../../db'
import { posts } from '../../../db/schema'
import {
  validatePostTitle,
  validatePostSlug,
  validateOptionalText,
  validateOptionalUrl,
  validatePostStatus,
  validateProductIds
} from '../../../utils/validation'
import { sanitizePostHtml, stripHtmlToText } from '../../../utils/sanitize'
import { ensureUniquePostSlug, syncPostProducts } from '../../../utils/posts'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'ID artikel tidak valid.' })
  }

  await ensureTablesExist()
  const db = getDb()

  const existing = await db.select().from(posts).where(eq(posts.id, id)).get()
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Artikel tidak ditemukan.' })
  }

  const body = await readBody(event)
  const title = validatePostTitle(body?.title)
  const slug = await ensureUniquePostSlug(db, validatePostSlug(body?.slug, title), id)
  const contentHtml = sanitizePostHtml(body?.contentHtml)
  if (!stripHtmlToText(contentHtml)) {
    throw createError({ statusCode: 400, statusMessage: 'Isi artikel wajib diisi.' })
  }

  const rawExcerpt = validateOptionalText(body?.excerpt, 'Ringkasan', 300)
  const excerpt = rawExcerpt || stripHtmlToText(contentHtml).slice(0, 160)
  const metaTitle = validateOptionalText(body?.metaTitle, 'Meta Title', 100)
  const metaDescription = validateOptionalText(body?.metaDescription, 'Meta Description', 200)
  const coverImageUrl = validateOptionalUrl(body?.coverImageUrl, 'Gambar Sampul')
  const coverImageAlt = validateOptionalText(body?.coverImageAlt, 'Alt Text Gambar', 160)
  const status = validatePostStatus(body?.status)
  const productIds = validateProductIds(body?.productIds)

  const now = new Date().toISOString()
  const publishedAt =
    status === 'published'
      ? existing.publishedAt || now
      : null

  const updated = await db
    .update(posts)
    .set({
      title,
      slug,
      excerpt,
      metaTitle,
      metaDescription,
      coverImageUrl,
      coverImageAlt,
      contentHtml,
      status,
      publishedAt,
      updatedAt: now
    })
    .where(eq(posts.id, id))
    .returning()
    .get()

  await syncPostProducts(db, id, productIds)

  return { ...updated, productIds }
})
