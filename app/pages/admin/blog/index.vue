<template>
  <main class="admin-container">
    <AdminHeader />

    <div class="page-header">
      <div>
        <h1 class="page-title">Artikel Blog</h1>
        <p class="page-subtitle">Tulis artikel review &amp; panduan affiliate yang SEO-friendly.</p>
      </div>
      <NuxtLink to="/admin/blog/baru" class="btn-primary">
        + Tulis Artikel
      </NuxtLink>
    </div>

    <div v-if="pending" class="state-box">Memuat daftar artikel...</div>
    <div v-else-if="error" class="state-box error">Gagal memuat artikel.</div>
    <div v-else-if="!posts || posts.length === 0" class="state-box">
      Belum ada artikel. Klik <strong>+ Tulis Artikel</strong> untuk mulai menulis.
    </div>

    <div v-else class="post-list">
      <article v-for="post in posts" :key="post.id" class="post-card">
        <div class="post-info">
          <div class="post-meta">
            <span class="status-badge" :class="post.status === 'published' ? 'is-pub' : 'is-draft'">
              {{ post.status === 'published' ? 'Published' : 'Draft' }}
            </span>
            <span class="post-date">Update: {{ formatDate(post.updatedAt) }}</span>
          </div>
          <h2 class="post-title">{{ post.title }}</h2>
          <p class="post-slug">/blog/{{ post.slug }}</p>
        </div>

        <div class="post-actions">
          <a
            v-if="post.status === 'published'"
            :href="`/blog/${post.slug}`"
            target="_blank"
            class="btn-sm btn-ghost"
          >
            Lihat
          </a>
          <NuxtLink :to="`/admin/blog/${post.id}`" class="btn-sm btn-edit">
            Edit
          </NuxtLink>
          <button type="button" class="btn-sm btn-delete" @click="deletePost(post.id, post.title)">
            Hapus
          </button>
        </div>
      </article>
    </div>
  </main>
</template>

<script setup lang="ts">
interface AdminPostItem {
  id: number
  title: string
  slug: string
  status: 'draft' | 'published'
  publishedAt: string | null
  updatedAt: string
}

useHead({ title: 'Kelola Blog — Admin' })

const { data: posts, pending, error, refresh } = await useFetch<AdminPostItem[]>('/api/admin/posts')

const formatDate = (iso: string) => {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const deletePost = async (id: number, title: string) => {
  if (!confirm(`Hapus artikel "${title}"?`)) return
  try {
    await $fetch(`/api/admin/posts/${id}`, { method: 'DELETE' })
    await refresh()
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Gagal menghapus artikel.')
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
}

.page-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  padding: 10px 16px;
  background-color: var(--primary-accent);
  color: var(--primary-text);
  font-size: 14px;
  font-weight: 700;
  border-radius: var(--radius-sm);
  white-space: nowrap;
}

.btn-primary:hover {
  background-color: var(--primary-accent-hover);
}

.state-box {
  padding: 2rem;
  text-align: center;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  font-size: 14px;
}

.state-box.error {
  color: var(--danger);
  background-color: var(--danger-bg);
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.post-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 1rem 1.25rem;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
}

.post-info {
  min-width: 0;
  flex: 1;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.status-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.status-badge.is-pub {
  background-color: var(--success-bg);
  color: var(--success);
}

.status-badge.is-draft {
  background-color: #F3F4F6;
  color: var(--text-secondary);
}

.post-date {
  font-size: 12px;
  color: var(--text-muted);
}

.post-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 2px;
}

.post-slug {
  font-size: 12px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.post-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.btn-sm {
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
  border-radius: var(--radius-sm);
  border: 1px solid var(--card-border);
}

.btn-ghost {
  color: var(--text-secondary);
}

.btn-edit {
  background-color: #F3F4F6;
  color: var(--text-main);
}

.btn-delete {
  color: var(--danger);
  border-color: #FECACA;
}

@media (max-width: 540px) {
  .post-card {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
