<template>
  <div class="editor-wrapper">
    <div v-if="editor" class="editor-toolbar">
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('heading', { level: 2 }) }"
        @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        title="Heading 2"
      >
        H2
      </button>
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('heading', { level: 3 }) }"
        @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        title="Heading 3"
      >
        H3
      </button>
      <span class="tb-sep" aria-hidden="true"></span>
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('bold') }"
        @click="editor.chain().focus().toggleBold().run()"
        title="Tebal (Bold)"
      >
        <strong>B</strong>
      </button>
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('italic') }"
        @click="editor.chain().focus().toggleItalic().run()"
        title="Miring (Italic)"
      >
        <em>I</em>
      </button>
      <span class="tb-sep" aria-hidden="true"></span>
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('bulletList') }"
        @click="editor.chain().focus().toggleBulletList().run()"
        title="Daftar Poin"
      >
        • List
      </button>
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('orderedList') }"
        @click="editor.chain().focus().toggleOrderedList().run()"
        title="Daftar Angka"
      >
        1. List
      </button>
      <button
        type="button"
        class="tb-btn"
        :class="{ active: editor.isActive('blockquote') }"
        @click="editor.chain().focus().toggleBlockquote().run()"
        title="Kutipan"
      >
        “ ”
      </button>
      <span class="tb-sep" aria-hidden="true"></span>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('link') }" @click="insertManualLink" title="Sisipkan Link Manual">
        🔗 Link
      </button>
      <button v-if="editor.isActive('link')" type="button" class="tb-btn" @click="editor.chain().focus().unsetLink().run()" title="Hapus Link">
        ✕ Unlink
      </button>
      <button type="button" class="tb-btn" @click="insertImageUrl" title="Sisipkan Gambar via URL">
        🖼️ Gambar
      </button>

      <div v-if="catalogProducts.length > 0" class="catalog-picker">
        <select v-model="selectedCatalogId" class="catalog-select" @change="insertCatalogProduct" aria-label="Sisipkan Produk Katalog">
          <option value="">+ Sisipkan Produk Katalog...</option>
          <option v-for="prod in catalogProducts" :key="prod.id" :value="String(prod.id)">
            {{ prod.categoryName }} — {{ prod.name }}
          </option>
        </select>
      </div>
    </div>

    <EditorContent :editor="editor" class="editor-content" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'

export interface CatalogProductOption {
  id: number
  name: string
  url: string
  categoryName: string
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    catalogProducts?: CatalogProductOption[]
  }>(),
  {
    catalogProducts: () => []
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const selectedCatalogId = ref('')

const editor = useEditor({
  content: props.modelValue || '',
  extensions: [
    StarterKit.configure({
      heading: { levels: [2, 3] }
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        rel: 'sponsored nofollow noopener noreferrer',
        target: '_blank'
      }
    }),
    Image.configure({
      HTMLAttributes: {
        loading: 'lazy',
        decoding: 'async'
      }
    })
  ],
  onUpdate: ({ editor: instance }) => {
    emit('update:modelValue', instance.getHTML())
  }
})

watch(
  () => props.modelValue,
  (newVal) => {
    if (!editor.value) return
    if (editor.value.getHTML() !== newVal) {
      editor.value.commands.setContent(newVal || '', { emitUpdate: false })
    }
  }
)

onBeforeUnmount(() => {
  editor.value?.destroy()
})

const insertManualLink = () => {
  if (!editor.value) return
  const prevUrl = editor.value.getAttributes('link').href || 'https://'
  const url = window.prompt('Masukkan URL link (untuk affiliate otomatis diberi rel="sponsored nofollow"):', prevUrl)
  if (url === null) return
  const trimmed = url.trim()
  if (!trimmed) {
    editor.value.chain().focus().unsetLink().run()
    return
  }
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) {
    window.alert('URL harus diawali http://, https://, atau /')
    return
  }
  editor.value.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run()
}

const insertImageUrl = () => {
  if (!editor.value) return
  const url = window.prompt('Masukkan URL gambar eksternal (https://...):', 'https://')
  if (!url || !/^https?:\/\//i.test(url.trim())) return
  const alt = window.prompt('Masukkan deskripsi singkat gambar (Alt Text untuk SEO):', '') || ''
  editor.value.chain().focus().setImage({ src: url.trim(), alt: alt.trim() }).run()
}

const insertCatalogProduct = () => {
  if (!editor.value || !selectedCatalogId.value) return
  const prod = props.catalogProducts.find((p) => String(p.id) === selectedCatalogId.value)
  selectedCatalogId.value = ''
  if (!prod) return

  const { from, to } = editor.value.state.selection
  if (from !== to) {
    editor.value.chain().focus().setLink({ href: prod.url }).run()
  } else {
    editor.value
      .chain()
      .focus()
      .insertContent(`<a href="${prod.url}" target="_blank" rel="sponsored nofollow noopener noreferrer">${prod.name}</a>`)
      .run()
  }
}
</script>

<style scoped>
.editor-wrapper {
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
  background-color: var(--card-bg);
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px;
  background-color: #F9FAFB;
  border-bottom: 1px solid var(--card-border);
}

.tb-btn {
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
  background-color: #FFFFFF;
  border: 1px solid var(--card-border);
  border-radius: var(--radius-sm);
  transition: all 0.15s ease;
}

.tb-btn:hover {
  background-color: #F3F4F6;
}

.tb-btn.active {
  background-color: var(--text-main);
  color: var(--primary-accent);
  border-color: var(--text-main);
}

.tb-sep {
  width: 1px;
  height: 20px;
  background-color: var(--card-border);
  margin: 0 2px;
}

.catalog-picker {
  margin-left: auto;
}

.catalog-select {
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--card-border);
  background-color: #FFFBEB;
  color: var(--text-main);
  max-width: 220px;
}

.editor-content :deep(.tiptap) {
  min-height: 320px;
  padding: 1rem 1.25rem;
  outline: none;
  font-size: 15px;
  line-height: 1.7;
  color: var(--text-main);
}

.editor-content :deep(.tiptap h2) {
  font-size: 20px;
  font-weight: 700;
  margin: 1.25rem 0 0.5rem;
}

.editor-content :deep(.tiptap h3) {
  font-size: 17px;
  font-weight: 700;
  margin: 1rem 0 0.4rem;
}

.editor-content :deep(.tiptap p) {
  margin-bottom: 0.75rem;
}

.editor-content :deep(.tiptap ul),
.editor-content :deep(.tiptap ol) {
  padding-left: 1.4rem;
  margin-bottom: 0.75rem;
}

.editor-content :deep(.tiptap blockquote) {
  border-left: 3px solid var(--primary-accent);
  padding-left: 0.9rem;
  color: var(--text-secondary);
  margin: 0.75rem 0;
}

.editor-content :deep(.tiptap a) {
  color: var(--secondary-accent);
  text-decoration: underline;
}

.editor-content :deep(.tiptap img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-sm);
  margin: 0.75rem 0;
}
</style>
