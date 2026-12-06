import { eq, asc } from 'drizzle-orm'
import { requireAdmin } from '../../../utils/auth'
import { getDb, ensureTablesExist } from '../../../db'
import { categories, products } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  requireAdmin(event)

  await ensureTablesExist()
  const db = getDb()

  return await db
    .select({
      id: products.id,
      name: products.name,
      url: products.url,
      categoryName: categories.name
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.isActive, 1))
    .orderBy(asc(categories.sortOrder), asc(products.sortOrder))
    .all()
})
