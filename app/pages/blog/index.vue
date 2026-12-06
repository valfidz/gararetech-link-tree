<template>
  <main class="blog-container">
    <nav class="top-nav" aria-label="Navigasi Utama">
      <NuxtLink to="/" class="back-catalog">
        <span aria-hidden="true">←</span>
        <span>Katalog Produk</span>
      </NuxtLink>
      <span class="brand-tag">{{ brandName }}</span>
    </nav>

    <header class="blog-header">
      <h1 class="blog-title">Blog &amp; Review Produk</h1>
      <p class="blog-subtitle">
        Panduan, ulasan jujur, dan rekomendasi produk pilihan dari {{ brandName }}.
      </p>
    </header>

    <div v-if="error" class="state-box error" role="alert">
      Gagal memuat daftar artikel. Silakan muat ulang halaman.
    </div>

    <div v-else-if="!posts || posts.length === 0" class="state-box">
      Belum ada artikel yang dipublikasikan.
    </div>

    <section v-else class="posts-grid" aria-label="Daftar Artikel">
      <article v-for="post in posts" :key="post.id" class="post-card">
        <NuxtLink :to="`/blog/${post.slug}`" class="post-card-link">
          <div v-if="post.coverImageUrl" class="card-cover">
            <img
              :src="post.coverImageUrl"
              :alt="post.coverImageAlt || post.title"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="card-body">
            <time v-if="post.publishedAt" :datetime="post.publishedAt" class="card-date">
              {{ formatDate(post.publishedAt) }}
            </time>
            <h2 class="card-title">{{ post.title }}</h2>
            <p v-if="post.excerpt" class="card-excerpt">{{ post.excerpt }}</p>
            <span class="read-more">Baca selengkapnya →</span>
          </div>
        </NuxtLink>
      </article>
    </section>

    <footer class="blog-footer">
      <p class="disclaimer-text">
        Beberapa link di artikel kami adalah link affiliate. Kami bisa menerima komisi kecil dari pembelian, tanpa biaya tambahan untuk kamu.
      </p>
    </footer>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface PublicPostItem {
  id: number
  title: string
  slug: string
  excerpt: string
  coverImageUrl: string | null
  coverImageAlt: string | null
  publishedAt: string | null
  updatedAt: string
}

interface PublicPostsResponse {
  profile: {
    brandName: string
    bio: string
    avatarUrl: string
  }
  posts: PublicPostItem[]
}

const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl || 'https://gararetech.web.id').replace(/\/+$/, '')

const { data, error } = await useFetch<PublicPostsResponse>('/api/posts')

const brandName = computed(() => data.value?.profile?.brandName || 'GarareTech')
const posts = computed(() => data.value?.posts || [])

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

const pageTitle = computed(() => `Blog & Review Produk — ${brandName.value}`)
const pageDesc = computed(
  () => `Artikel, ulasan produk, dan panduan rekomendasi affiliate terbaru dari ${brandName.value}.`
)
const canonicalUrl = `${siteUrl}/blog`

useHead({
  title: pageTitle,
  link: [{ rel: 'canonical', href: canonicalUrl }],
  meta: [
    { name: 'description', content: pageDesc },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDesc },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: `${siteUrl}/logo-profile.png` },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDesc }
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl }
          ]
        })
      )
    }
  ]
})
</script>

<style scoped>
/* ============================================================
   Blog index — mobile-first, 3 breakpoints
   mobile  : < 640px   (1 kolom)
   tablet  : >= 640px  (2 kolom)
   desktop : >= 1024px (3 kolom)
   ============================================================ */

.blog-container {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 1.25rem 1.125rem 2.75rem;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.top-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 1.5rem;
}

.back-catalog {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
  box-shadow: var(--shadow-sm);
  transition: border-color 0.2s ease;
}

.back-catalog:hover {
  border-color: var(--card-border-hover);
}

.brand-tag {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-secondary);
  letter-spacing: 0.01em;
}

.blog-header {
  margin-bottom: 1.75rem;
}

.blog-title {
  font-size: clamp(1.55rem, 1.22rem + 2.4vw, 2.5rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.015em;
  margin-bottom: 0.55rem;
  text-wrap: balance;
}

.blog-subtitle {
  font-size: clamp(0.92rem, 0.88rem + 0.25vw, 1.05rem);
  line-height: 1.6;
  color: var(--text-secondary);
  max-width: 62ch;
}

.posts-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-content: start;
  flex: 1;
}

.post-card {
  display: flex;
  min-width: 0;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
}

.post-card-link {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}

.card-cover {
  aspect-ratio: 16 / 9;
  width: 100%;
  overflow: hidden;
  background-color: #E5E7EB;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;
}

.card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 1.05rem 1.1rem 1.15rem;
}

.card-date {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.card-title {
  font-size: clamp(1.02rem, 0.98rem + 0.35vw, 1.2rem);
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-main);
  margin-bottom: 8px;
  overflow-wrap: break-word;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-excerpt {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.read-more {
  margin-top: auto;
  padding-top: 0.55rem;
  font-size: 13px;
  font-weight: 700;
  color: var(--secondary-accent);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

/* Hover lift only on devices with a real pointer */
@media (hover: hover) and (pointer: fine) {
  .post-card:hover {
    border-color: var(--card-border-hover);
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }

  .post-card:hover .card-cover img {
    transform: scale(1.03);
  }

  .post-card:hover .card-title {
    color: var(--secondary-accent-hover);
  }
}

.state-box {
  padding: 2.5rem 1.5rem;
  text-align: center;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
}

.state-box.error {
  background-color: var(--danger-bg);
  color: var(--danger);
}

.blog-footer {
  margin-top: 2.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--card-border);
  text-align: center;
}

.disclaimer-text {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.55;
  max-width: 62ch;
  margin-inline: auto;
}

/* ---------- Tablet ---------- */
@media (min-width: 640px) {
  .blog-container {
    max-width: 940px;
    padding: 2rem 1.75rem 3.5rem;
  }

  .top-nav {
    margin-bottom: 2rem;
  }

  .blog-header {
    margin-bottom: 2.25rem;
  }

  .posts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .card-body {
    padding: 1.25rem;
  }

  .brand-tag {
    font-size: 13px;
  }
}

/* ---------- Desktop ---------- */
@media (min-width: 1024px) {
  .blog-container {
    max-width: 1140px;
    padding: 2.5rem 2rem 4rem;
  }

  .blog-header {
    margin-bottom: 2.5rem;
  }

  .posts-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .card-cover {
    aspect-ratio: 16 / 10;
  }

  .card-body {
    padding: 1.35rem 1.35rem 1.4rem;
  }

  .state-box {
    padding: 4rem 2rem;
  }
}

/* ---------- Large desktop ---------- */
@media (min-width: 1440px) {
  .blog-container {
    max-width: 1200px;
  }
}
</style>
