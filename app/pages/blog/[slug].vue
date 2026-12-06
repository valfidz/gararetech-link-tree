<template>
  <main class="article-container">
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <NuxtLink to="/">Beranda</NuxtLink>
      <span aria-hidden="true">/</span>
      <NuxtLink to="/blog">Blog</NuxtLink>
      <span aria-hidden="true">/</span>
      <span class="current-crumb">{{ post?.title }}</span>
    </nav>

    <article v-if="post" class="article-card">
      <header class="article-header">
        <h1 class="article-title">{{ post.title }}</h1>
        <div class="article-meta">
          <span>Oleh <strong>{{ brandName }}</strong></span>
          <span aria-hidden="true">•</span>
          <time v-if="post.publishedAt" :datetime="post.publishedAt">
            {{ formatDate(post.publishedAt) }}
          </time>
          <span aria-hidden="true">•</span>
          <span>{{ post.readingMinutes }} menit baca</span>
        </div>
      </header>

      <div v-if="post.coverImageUrl" class="article-cover">
        <img
          :src="post.coverImageUrl"
          :alt="post.coverImageAlt || post.title"
          loading="eager"
          decoding="async"
          fetchpriority="high"
        />
      </div>

      <div class="article-content" v-html="post.contentHtml"></div>

      <!-- Produk Katalog Terkait -->
      <section v-if="post.products && post.products.length > 0" class="related-products" aria-label="Rekomendasi Produk Terkait">
        <h2 class="related-title">Rekomendasi Produk Terkait</h2>
        <div class="related-list">
          <a
            v-for="prod in post.products"
            :key="prod.id"
            :href="prod.url"
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            class="related-btn"
          >
            <span class="related-name">{{ prod.name }}</span>
            <span class="related-cta">Cek Produk →</span>
          </a>
        </div>
      </section>

      <footer class="article-footer">
        <p class="disclaimer-text">
          Transparansi: Artikel ini mungkin mengandung link affiliate. Jika kamu membeli melalui link tersebut, kami bisa menerima komisi tanpa biaya tambahan untukmu.
        </p>
        <div class="footer-links">
          <NuxtLink to="/blog" class="footer-btn">← Semua Artikel</NuxtLink>
          <NuxtLink to="/" class="footer-btn primary">Lihat Katalog Produk</NuxtLink>
        </div>
      </footer>
    </article>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

interface LinkedProduct {
  id: number
  name: string
  url: string
}

interface PostDetailResponse {
  profile: {
    brandName: string
    avatarUrl: string
  }
  post: {
    id: number
    title: string
    slug: string
    excerpt: string
    metaTitle: string | null
    metaDescription: string | null
    coverImageUrl: string | null
    coverImageAlt: string | null
    contentHtml: string
    publishedAt: string | null
    updatedAt: string
    readingMinutes: number
    wordCount: number
    products: LinkedProduct[]
  }
}

const route = useRoute()
const slug = String(route.params.slug || '')
const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl || 'https://gararetech.web.id').replace(/\/+$/, '')

const { data, error } = await useFetch<PostDetailResponse>(`/api/posts/${encodeURIComponent(slug)}`)

if (error.value || !data.value?.post) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Artikel tidak ditemukan'
  })
}

const post = computed(() => data.value!.post)
const brandName = computed(() => data.value?.profile?.brandName || 'GarareTech')

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

const seoTitle = computed(() => post.value.metaTitle || post.value.title)
const seoDesc = computed(() => post.value.metaDescription || post.value.excerpt)
const canonicalUrl = computed(() => `${siteUrl}/blog/${post.value.slug}`)

const toAbsoluteUrl = (url: string | null | undefined) => {
  if (!url) return `${siteUrl}/logo-profile.png`
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `${siteUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

const ogImage = computed(() => toAbsoluteUrl(post.value.coverImageUrl))

const blogPostingSchema = computed(() =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl.value
    },
    headline: seoTitle.value,
    description: seoDesc.value,
    image: [ogImage.value],
    datePublished: post.value.publishedAt || post.value.updatedAt,
    dateModified: post.value.updatedAt,
    wordCount: post.value.wordCount,
    author: {
      '@type': 'Organization',
      name: brandName.value,
      url: `${siteUrl}/`
    },
    publisher: {
      '@type': 'Organization',
      name: brandName.value,
      logo: {
        '@type': 'ImageObject',
        url: toAbsoluteUrl(data.value?.profile?.avatarUrl)
      }
    }
  })
)

const breadcrumbSchema = computed(() =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: post.value.title, item: canonicalUrl.value }
    ]
  })
)

useHead({
  title: seoTitle,
  link: [{ rel: 'canonical', href: canonicalUrl }],
  meta: [
    { name: 'description', content: seoDesc },
    { property: 'og:type', content: 'article' },
    { property: 'og:title', content: seoTitle },
    { property: 'og:description', content: seoDesc },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: ogImage },
    { property: 'article:published_time', content: () => post.value.publishedAt || post.value.updatedAt },
    { property: 'article:modified_time', content: () => post.value.updatedAt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: seoTitle },
    { name: 'twitter:description', content: seoDesc },
    { name: 'twitter:image', content: ogImage }
  ],
  script: [
    { type: 'application/ld+json', innerHTML: blogPostingSchema },
    { type: 'application/ld+json', innerHTML: breadcrumbSchema }
  ]
})
</script>

<style scoped>
/* ============================================================
   Artikel blog — mobile-first, 3 breakpoints
   mobile  : < 640px   (cover full-bleed, 1 kolom)
   tablet  : >= 640px  (2 kolom produk terkait)
   desktop : >= 1024px (tipografi & padding lebih lega)
   ============================================================ */

.article-container {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 1.15rem 1rem 3rem;
}

.breadcrumb-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--text-secondary);
  margin-bottom: 1rem;
}

.breadcrumb-nav a {
  white-space: nowrap;
}

.breadcrumb-nav a:hover {
  color: var(--text-main);
  text-decoration: underline;
}

.current-crumb {
  color: var(--text-muted);
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-card {
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.15rem 1.5rem;
  box-shadow: var(--shadow-sm);
}

.article-header {
  margin-bottom: 1.25rem;
}

.article-title {
  font-size: clamp(1.45rem, 1.15rem + 2.6vw, 2.35rem);
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.015em;
  color: var(--text-main);
  margin-bottom: 0.7rem;
  text-wrap: balance;
  overflow-wrap: break-word;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--text-secondary);
}

/* Full-bleed cover on mobile */
.article-cover {
  aspect-ratio: 16 / 10;
  width: auto;
  margin: 0 -1.15rem 1.5rem;
  overflow: hidden;
  background-color: #E5E7EB;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.article-content {
  font-size: clamp(1rem, 0.97rem + 0.22vw, 1.09rem);
  line-height: 1.78;
  color: var(--text-main);
  overflow-wrap: break-word;
}

.article-content :deep(h2) {
  font-size: clamp(1.22rem, 1.1rem + 0.85vw, 1.55rem);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
  margin: 1.75rem 0 0.7rem;
}

.article-content :deep(h3) {
  font-size: clamp(1.08rem, 1rem + 0.5vw, 1.28rem);
  font-weight: 700;
  line-height: 1.35;
  margin: 1.5rem 0 0.5rem;
}

.article-content :deep(h4) {
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.4;
  margin: 1.25rem 0 0.4rem;
}

.article-content :deep(p) {
  margin-bottom: 1.05em;
}

.article-content :deep(ul),
.article-content :deep(ol) {
  padding-left: 1.35rem;
  margin-bottom: 1.05em;
}

.article-content :deep(li) {
  margin-bottom: 0.35rem;
}

.article-content :deep(li > ul),
.article-content :deep(li > ol) {
  margin-top: 0.35rem;
  margin-bottom: 0.35rem;
}

.article-content :deep(blockquote) {
  border-left: 4px solid var(--primary-accent);
  background-color: #FFFBEB;
  padding: 0.85rem 1.1rem;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  color: var(--text-secondary);
  margin: 1.35rem 0;
}

.article-content :deep(blockquote p:last-child) {
  margin-bottom: 0;
}

.article-content :deep(a) {
  color: var(--secondary-accent);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  overflow-wrap: break-word;
}

.article-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-md);
  margin: 1.25rem 0;
}

.article-content :deep(figure) {
  margin: 1.5rem 0;
}

.article-content :deep(figcaption) {
  font-size: 0.82rem;
  color: var(--text-muted);
  text-align: center;
  margin-top: 0.5rem;
}

.article-content :deep(hr) {
  border: 0;
  border-top: 1px solid var(--card-border);
  margin: 2rem 0;
}

.article-content :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.88em;
  background-color: #F3F4F6;
  border: 1px solid #E5E7EB;
  border-radius: 4px;
  padding: 0.1em 0.38em;
}

.article-content :deep(pre) {
  background-color: #1F2937;
  color: #F9FAFB;
  border-radius: var(--radius-md);
  padding: 1rem;
  margin: 1.35rem 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  font-size: 0.83rem;
  line-height: 1.65;
}

.article-content :deep(pre code) {
  background-color: transparent;
  border: 0;
  padding: 0;
  color: inherit;
  font-size: inherit;
  white-space: pre;
}

.article-content :deep(table) {
  display: block;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-collapse: collapse;
  margin: 1.35rem 0;
  font-size: 0.9rem;
}

.article-content :deep(th),
.article-content :deep(td) {
  border: 1px solid var(--card-border);
  padding: 0.55rem 0.7rem;
  text-align: left;
  white-space: nowrap;
}

.article-content :deep(th) {
  background-color: #F9FAFB;
  font-weight: 700;
}

.related-products {
  margin-top: 2rem;
  padding: 1.1rem;
  background-color: #F9FAFB;
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
}

.related-title {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 0.85rem;
}

.related-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}

.related-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 600;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.related-btn:hover {
  border-color: var(--secondary-accent);
}

.related-name {
  min-width: 0;
  overflow-wrap: break-word;
}

.related-cta {
  color: var(--secondary-accent);
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}

.article-footer {
  margin-top: 2rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--card-border);
}

.disclaimer-text {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.55;
  margin-bottom: 1rem;
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.footer-btn {
  display: block;
  text-align: center;
  padding: 11px 14px;
  font-size: 13px;
  font-weight: 700;
  border-radius: var(--radius-sm);
  border: 1px solid var(--card-border);
  background-color: var(--card-bg);
  transition: border-color 0.15s ease;
}

.footer-btn:hover {
  border-color: var(--card-border-hover);
}

.footer-btn.primary {
  background-color: var(--primary-accent);
  border-color: var(--primary-accent);
  color: var(--primary-text);
}

.footer-btn.primary:hover {
  background-color: var(--primary-accent-hover);
  border-color: var(--primary-accent-hover);
}

/* ---------- Tablet ---------- */
@media (min-width: 640px) {
  .article-container {
    max-width: 740px;
    padding: 1.75rem 1.5rem 4rem;
  }

  .breadcrumb-nav {
    margin-bottom: 1.25rem;
    font-size: 13px;
  }

  .article-card {
    padding: 1.75rem;
  }

  .article-header {
    margin-bottom: 1.5rem;
  }

  .article-title {
    margin-bottom: 0.8rem;
  }

  .article-meta {
    font-size: 13px;
  }

  .article-cover {
    aspect-ratio: 16 / 9;
    width: 100%;
    margin: 0 0 1.75rem;
    border-radius: var(--radius-md);
  }

  .related-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .footer-links {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px;
  }

  .footer-btn {
    display: inline-block;
    padding: 9px 16px;
  }
}

/* ---------- Desktop ---------- */
@media (min-width: 1024px) {
  .article-container {
    max-width: 760px;
    padding: 2.25rem 2rem 5rem;
  }

  .article-card {
    padding: 2.5rem;
  }

  .article-header {
    margin-bottom: 1.9rem;
  }

  .article-content {
    line-height: 1.8;
  }

  .article-content :deep(h2) {
    margin-top: 2.1rem;
  }

  .article-content :deep(img) {
    margin: 1.5rem 0;
  }

  .related-products {
    margin-top: 2.5rem;
    padding: 1.35rem;
  }

  .article-footer {
    margin-top: 2.5rem;
    padding-top: 1.5rem;
  }
}

/* ---------- Large desktop ---------- */
@media (min-width: 1440px) {
  .article-container {
    max-width: 780px;
  }
}

/* ---------- Very small phones ---------- */
@media (max-width: 479px) {
  /* Titik pemisah meta disembunyikan agar tidak menggantung di akhir baris */
  .article-meta > span[aria-hidden='true'] {
    display: none;
  }

  .article-meta {
    gap: 4px 10px;
  }
}

@media (max-width: 380px) {
  .article-card {
    padding: 1rem 0.95rem 1.25rem;
  }

  .article-cover {
    margin: 0 -0.95rem 1.25rem;
  }

  .article-title {
    font-size: 1.35rem;
  }
}
</style>
