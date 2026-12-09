// https://nuxt.com/docs/api/configuration/nuxt-config

const DEFAULT_SITE_URL = 'https://gararetech.web.id'
// Domain preview platform (Netlify/Vercel) tidak boleh dipakai sebagai canonical URL,
// karena akan membuat Google mengindeks alamat preview alih-alih domain produksi.
const PREVIEW_HOST_RE = /(^|\.)(netlify\.app|netlify\.com|vercel\.app|pages\.dev)$/i

function resolveSiteUrl(): string {
  const raw = (process.env.SITE_URL || '').trim()
  if (!raw) return DEFAULT_SITE_URL

  try {
    const url = new URL(raw)
    if (PREVIEW_HOST_RE.test(url.hostname)) {
      console.warn(
        `[nuxt.config] SITE_URL="${raw}" adalah domain preview platform. ` +
          `Canonical URL memakai ${DEFAULT_SITE_URL}. Set SITE_URL ke domain produksi untuk menghilangkan peringatan ini.`
      )
      return DEFAULT_SITE_URL
    }
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
  } catch {
    console.warn(`[nuxt.config] SITE_URL="${raw}" bukan URL valid. Memakai ${DEFAULT_SITE_URL}.`)
    return DEFAULT_SITE_URL
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  nitro: {
    preset: process.env.NITRO_PRESET || (process.env.NETLIFY ? 'netlify' : undefined)
  },
  // Private secrets are read dynamically at runtime via process.env in server routes,
  // preventing Vite/Nitro from inlining sensitive build-time environment variables.
  runtimeConfig: {
    public: {
      siteUrl: resolveSiteUrl()
    }
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'id'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=5' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
        }
      ]
    }
  },
  css: ['~/assets/css/main.css']
})
