import { eq, and, asc } from 'drizzle-orm'
import { getDb, ensureTablesExist } from '../../db'
import { posts, postProducts, products, profile } from '../../db/schema'
import { stripHtmlToText } from '../../utils/sanitize'

export default defineEventHandler(async (event) => {
  setResponseHeaders(event, {
    'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
  })

  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug artikel tidak valid.' })
  }

  await ensureTablesExist()
  const db = getDb()

  const post = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
    .get()

  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Artikel tidak ditemukan.' })
  }

  const userProfile = await db.select().from(profile).where(eq(profile.id, 1)).get()

  const linkedProducts = await db
    .select({
      id: products.id,
      name: products.name,
      url: products.url
    })
    .from(postProducts)
    .innerJoin(products, eq(postProducts.productId, products.id))
    .where(and(eq(postProducts.postId, post.id), eq(products.isActive, 1)))
    .orderBy(asc(postProducts.sortOrder))
    .all()

  const plainText = stripHtmlToText(post.contentHtml)
  const wordCount = plainText ? plainText.split(/\s+/).length : 0
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200))

  return {
    profile: {
      brandName: userProfile?.brandName || 'GarareTech',
      avatarUrl: userProfile?.avatarUrl || '/logo-profile.png',
      xUrl: userProfile?.xUrl || null,
      facebookUrl: userProfile?.facebookUrl || null,
      youtubeUrl: userProfile?.youtubeUrl || null
    },
    post: {
      ...post,
      readingMinutes,
      wordCount,
      products: linkedProducts
    }
  }
})
