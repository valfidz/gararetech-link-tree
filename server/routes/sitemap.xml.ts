import { eq, desc } from 'drizzle-orm'
import { getDb, ensureTablesExist } from '../db'
import { posts } from '../db/schema'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

interface SitemapEntry {
  loc: string
  lastmod?: string
  changefreq: 'daily' | 'weekly' | 'monthly'
  priority: string
}

function toUrlXml(entry: SitemapEntry): string {
  const lastmod = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
  return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${lastmod}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = (config.public.siteUrl || 'https://gararetech.web.id').replace(/\/+$/, '')

  // Sitemap harus selalu bisa diakses crawler, termasuk saat database sedang bermasalah.
  let publishedPosts: Array<{ slug: string; updatedAt: string; publishedAt: string | null }> = []
  try {
    await ensureTablesExist()
    const db = getDb()

    publishedPosts = await db
      .select({
        slug: posts.slug,
        updatedAt: posts.updatedAt,
        publishedAt: posts.publishedAt
      })
      .from(posts)
      .where(eq(posts.status, 'published'))
      .orderBy(desc(posts.publishedAt))
      .all()
  } catch (err) {
    console.error('[sitemap] Gagal memuat artikel, memakai URL statis saja:', err)
  }

  const day = (iso?: string | null) => (iso ? iso.split('T')[0] : undefined)
  const latestPostUpdate = publishedPosts.reduce<string | undefined>((latest, post) => {
    const candidate = day(post.updatedAt || post.publishedAt)
    if (!candidate) return latest
    return !latest || candidate > latest ? candidate : latest
  }, undefined)

  const entries: SitemapEntry[] = [
    {
      loc: `${siteUrl}/`,
      changefreq: 'weekly',
      priority: '1.0'
    },
    {
      loc: `${siteUrl}/blog`,
      lastmod: latestPostUpdate,
      changefreq: 'daily',
      priority: '0.9'
    }
  ]

  for (const post of publishedPosts) {
    entries.push({
      loc: `${siteUrl}/blog/${post.slug}`,
      lastmod: day(post.updatedAt || post.publishedAt),
      changefreq: 'weekly',
      priority: '0.8'
    })
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(toUrlXml).join('\n')}
</urlset>`

  setResponseHeaders(event, {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=600'
  })

  return xml
})
