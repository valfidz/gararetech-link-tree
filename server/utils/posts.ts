import { eq, and, ne } from 'drizzle-orm'
import { posts, postProducts, products } from '../db/schema'
import type { getDb } from '../db'

type DbInstance = ReturnType<typeof getDb>

export async function ensureUniquePostSlug(db: DbInstance, baseSlug: string, excludePostId?: number): Promise<string> {
  const existing = await db
    .select({ id: posts.id })
    .from(posts)
    .where(
      excludePostId
        ? and(eq(posts.slug, baseSlug), ne(posts.id, excludePostId))
        : eq(posts.slug, baseSlug)
    )
    .get()

  if (!existing) return baseSlug

  throw createError({
    statusCode: 409,
    statusMessage: `Slug "${baseSlug}" sudah digunakan artikel lain. Silakan ubah slug.`
  })
}

export async function syncPostProducts(db: DbInstance, postId: number, productIds: number[]): Promise<void> {
  await db.delete(postProducts).where(eq(postProducts.postId, postId))
  if (productIds.length === 0) return

  // Verify product IDs exist to prevent foreign key errors
  const existingProducts = await db.select({ id: products.id }).from(products).all()
  const validSet = new Set(existingProducts.map((p) => p.id))
  const validIds = productIds.filter((id) => validSet.has(id))

  if (validIds.length === 0) return

  await db.insert(postProducts).values(
    validIds.map((productId, idx) => ({
      postId,
      productId,
      sortOrder: idx
    }))
  )
}
