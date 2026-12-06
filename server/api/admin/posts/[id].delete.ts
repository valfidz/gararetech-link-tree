import { eq } from 'drizzle-orm'
import { requireAdmin } from '../../../utils/auth'
import { getDb, ensureTablesExist } from '../../../db'
import { posts } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'ID artikel tidak valid.' })
  }

  await ensureTablesExist()
  const db = getDb()

  const deleted = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id }).get()
  if (!deleted) {
    throw createError({ statusCode: 404, statusMessage: 'Artikel tidak ditemukan.' })
  }

  return { ok: true, id: deleted.id }
})
