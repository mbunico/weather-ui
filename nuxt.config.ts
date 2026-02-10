// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      title: 'Weather App',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Modern minimalist weather forecast app' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      API_BASE: process.env.NUXT_PUBLIC_API_BASE,
      OPENWEATHER_KEY: process.env.NUXT_PUBLIC_OPENWEATHER_KEY,
      YOUTUBE_KEY: process.env.NUXT_PUBLIC_YOUTUBE_KEY
    }
  },
  ssr: false,
  css: ['@/assets/css/main.css'],
  modules: ['@nuxtjs/tailwindcss', '@nuxt/icon', 'nuxt-toast']
})