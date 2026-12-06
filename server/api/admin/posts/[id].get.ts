import { eq, asc } from 'drizzle-orm'
import { requireAdmin } from '../../../utils/auth'
import { getDb, ensureTablesExist } from '../../../db'
import { posts, postProducts } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'ID artikel tidak valid.' })
  }

  await ensureTablesExist()
  const db = getDb()

  const post = await db.select().from(posts).where(eq(posts.id, id)).get()
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Artikel tidak ditemukan.' })
  }

  const linked = await db
    .select({ productId: postProducts.productId })
    .from(postProducts)
    .where(eq(postProducts.postId, id))
    .orderBy(asc(postProducts.sortOrder))
    .all()

  return {
    ...post,
    productIds: linked.map((l) => l.productId)
  }
})
