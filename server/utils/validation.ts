export function validateName(name: unknown, fieldName: string = 'Nama'): string {
  if (typeof name !== 'string' || !name.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: `${fieldName} wajib diisi.`
    })
  }
  const trimmed = name.trim()
  if (trimmed.length > 80) {
    throw createError({
      statusCode: 400,
      statusMessage: `${fieldName} maksimal 80 karakter.`
    })
  }
  return trimmed
}

export function validateProductUrl(url: unknown): string {
  if (typeof url !== 'string' || !url.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'URL produk wajib diisi.'
    })
  }
  const trimmed = url.trim()
  const lower = trimmed.toLowerCase()
  if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    throw createError({
      statusCode: 400,
      statusMessage: 'URL produk harus diawali dengan http:// atau https://'
    })
  }
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Skema URL tidak diperbolehkan.'
    })
  }
  try {
    new URL(trimmed)
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: 'Format URL produk tidak valid.'
    })
  }
  return trimmed
}

export function validateOptionalUrl(url: unknown, fieldName: string): string | null {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return null
  }
  const trimmed = url.trim()
  if (trimmed.startsWith('/')) {
    return trimmed
  }
  const lower = trimmed.toLowerCase()
  if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    throw createError({
      statusCode: 400,
      statusMessage: `URL ${fieldName} harus diawali dengan http://, https://, atau path /`
    })
  }
  try {
    new URL(trimmed)
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: `Format URL ${fieldName} tidak valid.`
    })
  }
  return trimmed
}

export function validateBio(bio: unknown): string {
  if (!bio || typeof bio !== 'string') {
    return ''
  }
  const trimmed = bio.trim()
  if (trimmed.length > 200) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bio maksimal 200 karakter.'
    })
  }
  return trimmed
}

export function validatePostTitle(title: unknown): string {
  if (typeof title !== 'string' || !title.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Judul artikel wajib diisi.' })
  }
  const trimmed = title.trim()
  if (trimmed.length > 160) {
    throw createError({ statusCode: 400, statusMessage: 'Judul artikel maksimal 160 karakter.' })
  }
  return trimmed
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

export function validatePostSlug(slug: unknown, fallbackTitle?: string): string {
  const raw = typeof slug === 'string' && slug.trim() ? slug.trim() : fallbackTitle || ''
  const normalized = slugify(raw)
  if (!normalized || normalized.length < 2) {
    throw createError({ statusCode: 400, statusMessage: 'Slug URL artikel tidak valid (minimal 2 karakter alfanumerik).' })
  }
  return normalized
}

export function validateOptionalText(val: unknown, fieldName: string, maxLen: number): string | null {
  if (val === null || val === undefined || typeof val !== 'string' || !val.trim()) {
    return null
  }
  const trimmed = val.trim()
  if (trimmed.length > maxLen) {
    throw createError({ statusCode: 400, statusMessage: `${fieldName} maksimal ${maxLen} karakter.` })
  }
  return trimmed
}

export function validatePostStatus(status: unknown): 'draft' | 'published' {
  if (status === 'published') return 'published'
  return 'draft'
}

export function validateProductIds(ids: unknown): number[] {
  if (!Array.isArray(ids)) return []
  const seen = new Set<number>()
  const result: number[] = []
  for (const item of ids) {
    const num = Number(item)
    if (Number.isInteger(num) && num > 0 && !seen.has(num)) {
      seen.add(num)
      result.push(num)
    }
  }
  return result
}
