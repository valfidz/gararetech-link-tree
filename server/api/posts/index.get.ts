import { eq, desc } from 'drizzle-orm'
import { getDb, ensureTablesExist } from '../../db'
import { posts, profile } from '../../db/schema'

export default defineEventHandler(async (event) => {
  setResponseHeaders(event, {
    'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
  })

  await ensureTablesExist()
  const db = getDb()

  const userProfile = await db.select().from(profile).where(eq(profile.id, 1)).get()

  const publishedPosts = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      coverImageUrl: posts.coverImageUrl,
      coverImageAlt: posts.coverImageAlt,
      publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt
    })
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.publishedAt))
    .all()

  return {
    profile: {
      brandName: userProfile?.brandName || 'GarareTech',
      bio: userProfile?.bio || '',
      avatarUrl: userProfile?.avatarUrl || '/logo-profile.png'
    },
    posts: publishedPosts
  }
})
