<template>
  <main class="admin-container">
    <AdminHeader />

    <div class="editor-header">
      <NuxtLink to="/admin/blog" class="back-link">← Kembali ke Daftar Artikel</NuxtLink>
      <h1 class="page-title">{{ isNew ? 'Tulis Artikel Baru' : 'Edit Artikel' }}</h1>
    </div>

    <div v-if="loadingPost" class="state-box">Memuat artikel...</div>

    <form v-else class="post-form" @submit.prevent="savePost">
      <div v-if="errorMsg" class="alert error" role="alert">{{ errorMsg }}</div>
      <div v-if="successMsg" class="alert success" role="status">{{ successMsg }}</div>

      <div class="field-group">
        <label for="post-title" class="field-label">Judul Artikel *</label>
        <input
          id="post-title"
          v-model="form.title"
          type="text"
          class="field-input"
          placeholder="Contoh: 5 Rekomendasi Keyboard Mechanical Terbaik 2026"
          maxlength="160"
          required
        />
      </div>

      <div class="field-row">
        <div class="field-group flex-1">
          <div class="slug-label-row">
            <label for="post-slug" class="field-label">Slug URL *</label>
            <div class="slug-tools">
              <span class="slug-badge" :class="slugManuallyEdited ? 'is-manual' : 'is-auto'">
                {{ slugManuallyEdited ? 'Diubah manual' : 'Otomatis dari judul' }}
              </span>
              <button
                type="button"
                class="btn-auto-slug"
                :disabled="!form.title.trim()"
                @click="regenerateSlug"
              >
                Buat otomatis
              </button>
            </div>
          </div>
          <input
            id="post-slug"
            v-model="form.slug"
            type="text"
            class="field-input"
            placeholder="rekomendasi-keyboard-mechanical-2026"
            @input="handleSlugInput"
            @blur="handleSlugBlur"
            required
          />
          <span class="field-hint">gararetech.web.id/blog/{{ form.slug || 'slug-artikel' }}</span>
          <span v-if="slugChangedFromOriginal" class="field-warning">
            URL lama /blog/{{ originalSlug }} tidak dialihkan otomatis. Pastikan tidak ada tautan lama yang masih mengarah ke sana.
          </span>
        </div>

        <div class="field-group status-group">
          <label for="post-status" class="field-label">Status</label>
          <select id="post-status" v-model="form.status" class="field-input">
            <option value="draft">Draft (Disembunyikan)</option>
            <option value="published">Published (Tayang)</option>
          </select>
        </div>
      </div>

      <div class="field-row">
        <div class="field-group flex-1">
          <label for="post-cover" class="field-label">URL Gambar Sampul (Opsional)</label>
          <input
            id="post-cover"
            v-model="form.coverImageUrl"
            type="url"
            class="field-input"
            placeholder="https://res.cloudinary.com/..."
          />
        </div>
        <div class="field-group flex-1">
          <label for="post-cover-alt" class="field-label">Alt Text Gambar (SEO)</label>
          <input
            id="post-cover-alt"
            v-model="form.coverImageAlt"
            type="text"
            class="field-input"
            placeholder="Deskripsi singkat gambar sampul"
            maxlength="160"
          />
        </div>
      </div>

      <div v-if="form.coverImageUrl" class="cover-preview">
        <img :src="form.coverImageUrl" :alt="form.coverImageAlt || form.title" />
      </div>

      <div class="field-group">
        <label for="post-excerpt" class="field-label">Ringkasan / Excerpt</label>
        <textarea
          id="post-excerpt"
          v-model="form.excerpt"
          rows="2"
          class="field-input"
          placeholder="Ringkasan singkat artikel (otomatis diambil dari isi jika dikosongkan)"
          maxlength="300"
        ></textarea>
      </div>

      <div class="field-group">
        <label class="field-label">Isi Artikel *</label>
        <TiptapEditor v-model="form.contentHtml" :catalog-products="catalogProducts || []" />
      </div>

      <!-- Integrasi Katalog Produk -->
      <section class="panel-box">
        <h2 class="panel-title">Produk Terkait dari Katalog (Opsional)</h2>
        <p class="panel-desc">Pilih produk katalog untuk ditampilkan sebagai kartu rekomendasi affiliate di akhir artikel.</p>

        <input
          v-model="productSearch"
          type="search"
          class="field-input search-input"
          placeholder="Cari produk katalog..."
        />

        <div v-if="!catalogProducts || catalogProducts.length === 0" class="empty-products">
          Belum ada produk aktif di katalog.
        </div>
        <div v-else class="product-checklist">
          <label
            v-for="prod in filteredProducts"
            :key="prod.id"
            class="product-check-item"
          >
            <input
              type="checkbox"
              :value="prod.id"
              v-model="form.productIds"
            />
            <span>
              <strong>{{ prod.name }}</strong>
              <small> ({{ prod.categoryName }})</small>
            </span>
          </label>
        </div>
      </section>

      <!-- Pengaturan SEO & SERP Preview -->
      <section class="panel-box">
        <h2 class="panel-title">Pengaturan SEO &amp; Pratinjau Google</h2>

        <div class="serp-preview">
          <div class="serp-url">https://gararetech.web.id/blog/{{ form.slug || 'slug-artikel' }}</div>
          <div class="serp-title">{{ seoPreviewTitle }}</div>
          <div class="serp-desc">{{ seoPreviewDesc }}</div>
        </div>

        <div class="field-group">
          <label for="seo-title" class="field-label">
            Meta Title (Opsional)
            <span class="char-count">{{ (form.metaTitle || form.title).length }}/60</span>
          </label>
          <input
            id="seo-title"
            v-model="form.metaTitle"
            type="text"
            class="field-input"
            placeholder="Kosongkan untuk memakai Judul Artikel"
            maxlength="100"
          />
        </div>

        <div class="field-group">
          <label for="seo-desc" class="field-label">
            Meta Description (Opsional)
            <span class="char-count">{{ (form.metaDescription || form.excerpt).length }}/155</span>
          </label>
          <textarea
            id="seo-desc"
            v-model="form.metaDescription"
            rows="2"
            class="field-input"
            placeholder="Kosongkan untuk memakai Ringkasan Artikel"
            maxlength="200"
          ></textarea>
        </div>
      </section>

      <div class="form-actions">
        <button type="submit" class="btn-save" :disabled="saving">
          {{ saving ? 'Menyimpan...' : isNew ? 'Simpan Artikel' : 'Perbarui Artikel' }}
        </button>
      </div>
    </form>
  </main>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { CatalogProductOption } from '~/components/TiptapEditor.vue'

const route = useRoute()
const router = useRouter()

const idParam = computed(() => String(route.params.id || ''))
const isNew = computed(() => idParam.value === 'baru')

useHead({ title: () => (isNew.value ? 'Tulis Artikel — Admin' : 'Edit Artikel — Admin') })

const form = reactive({
  title: '',
  slug: '',
  excerpt: '',
  metaTitle: '',
  metaDescription: '',
  coverImageUrl: '',
  coverImageAlt: '',
  contentHtml: '',
  status: 'draft' as 'draft' | 'published',
  productIds: [] as number[]
})

const slugManuallyEdited = ref(false)
const originalSlug = ref('')
const loadingPost = ref(false)
const saving = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const productSearch = ref('')

const { data: catalogProducts } = await useFetch<CatalogProductOption[]>('/api/admin/posts/products')

const filteredProducts = computed(() => {
  const list = catalogProducts.value || []
  const q = productSearch.value.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (p) => p.name.toLowerCase().includes(q) || p.categoryName.toLowerCase().includes(q)
  )
})

const slugifyClient = (val: string) =>
  val
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)

// Mengetik slug manual mengunci auto-sync; mengosongkannya mengembalikan mode otomatis.
const handleSlugInput = (e: Event) => {
  const value = ((e.target as HTMLInputElement)?.value || '').trim()
  slugManuallyEdited.value = value.length > 0
}

// Jika slug dikosongkan lalu ditinggalkan, isi ulang dari judul agar tidak ada field kosong.
const handleSlugBlur = () => {
  if (!form.slug.trim() && form.title.trim()) {
    form.slug = slugifyClient(form.title)
    slugManuallyEdited.value = false
  }
}

const regenerateSlug = () => {
  form.slug = slugifyClient(form.title)
  slugManuallyEdited.value = false
}

const slugChangedFromOriginal = computed(
  () => !isNew.value && !!originalSlug.value && form.slug !== originalSlug.value
)

watch(
  () => form.title,
  (val) => {
    if (!slugManuallyEdited.value) {
      form.slug = slugifyClient(val)
    }
  }
)

if (!isNew.value) {
  loadingPost.value = true
  try {
    const existing = await $fetch<any>(`/api/admin/posts/${idParam.value}`)
    form.title = existing.title || ''
    form.slug = existing.slug || ''
    originalSlug.value = existing.slug || ''
    form.excerpt = existing.excerpt || ''
    form.metaTitle = existing.metaTitle || ''
    form.metaDescription = existing.metaDescription || ''
    form.coverImageUrl = existing.coverImageUrl || ''
    form.coverImageAlt = existing.coverImageAlt || ''
    form.contentHtml = existing.contentHtml || ''
    form.status = existing.status === 'published' ? 'published' : 'draft'
    form.productIds = Array.isArray(existing.productIds) ? existing.productIds : []
    slugManuallyEdited.value = !!existing.slug
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Gagal memuat artikel.'
  } finally {
    loadingPost.value = false
  }
}

const seoPreviewTitle = computed(() => form.metaTitle || form.title || 'Judul Artikel Kamu')
const seoPreviewDesc = computed(
  () => form.metaDescription || form.excerpt || 'Deskripsi artikel akan muncul di hasil pencarian Google.'
)

const savePost = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  saving.value = true
  try {
    if (isNew.value) {
      const created = await $fetch<any>('/api/admin/posts', {
        method: 'POST',
        body: { ...form }
      })
      router.push(`/admin/blog/${created.id}`)
    } else {
      await $fetch(`/api/admin/posts/${idParam.value}`, {
        method: 'PATCH',
        body: { ...form }
      })
      successMsg.value = 'Artikel berhasil diperbarui.'
    }
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Gagal menyimpan artikel.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.editor-header {
  margin-bottom: 1.25rem;
}

.back-link {
  display: inline-block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field-row {
  display: flex;
  gap: 12px;
}

.flex-1 {
  flex: 1;
}

.status-group {
  width: 200px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
}

.char-count {
  font-weight: 500;
  color: var(--text-muted);
}

.field-input {
  width: 100%;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 14px;
  border: 1px solid var(--card-border);
  border-radius: var(--radius-sm);
  background-color: var(--card-bg);
  color: var(--text-main);
}

.field-hint {
  font-size: 12px;
  color: var(--text-muted);
}

.slug-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.slug-label-row .field-label {
  justify-content: flex-start;
}

.slug-tools {
  display: flex;
  align-items: center;
  gap: 6px;
}

.slug-badge {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.slug-badge.is-auto {
  background-color: var(--success-bg);
  color: var(--success);
}

.slug-badge.is-manual {
  background-color: #F3F4F6;
  color: var(--text-secondary);
}

.btn-auto-slug {
  flex-shrink: 0;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.6;
  border: 1px solid var(--card-border);
  border-radius: var(--radius-full);
  background-color: var(--card-bg);
  color: var(--text-main);
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.btn-auto-slug:hover:not(:disabled) {
  border-color: var(--secondary-accent);
  color: var(--secondary-accent);
}

.btn-auto-slug:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.field-warning {
  font-size: 12px;
  line-height: 1.5;
  color: #B45309;
}

.cover-preview img {
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: var(--radius-md);
  border: 1px solid var(--card-border);
}

.panel-box {
  padding: 1rem 1.25rem;
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.panel-title {
  font-size: 15px;
  font-weight: 700;
}

.panel-desc {
  font-size: 13px;
  color: var(--text-secondary);
}

.search-input {
  margin-bottom: 4px;
}

.product-checklist {
  max-height: 180px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  cursor: pointer;
}

.product-check-item small {
  color: var(--text-muted);
}

.empty-products {
  font-size: 13px;
  color: var(--text-muted);
}

.serp-preview {
  padding: 12px;
  background-color: #F9FAFB;
  border: 1px solid var(--card-border);
  border-radius: var(--radius-sm);
}

.serp-url {
  font-size: 12px;
  color: #166534;
}

.serp-title {
  font-size: 16px;
  font-weight: 600;
  color: #1D4ED8;
  margin: 2px 0;
}

.serp-desc {
  font-size: 13px;
  color: var(--text-secondary);
}

.alert {
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
}

.alert.error {
  background-color: var(--danger-bg);
  color: var(--danger);
}

.alert.success {
  background-color: var(--success-bg);
  color: var(--success);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.5rem;
}

.btn-save {
  padding: 12px 24px;
  background-color: var(--primary-accent);
  color: var(--primary-text);
  font-size: 14px;
  font-weight: 700;
  border-radius: var(--radius-sm);
}

.btn-save:hover:not(:disabled) {
  background-color: var(--primary-accent-hover);
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.state-box {
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
}

@media (max-width: 540px) {
  .field-row {
    flex-direction: column;
  }
  .status-group {
    width: 100%;
  }
}
</style>
