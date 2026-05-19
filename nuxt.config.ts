// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineNuxtConfig({
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL,
    groqApiKey: process.env.GROQ_API_KEY,
    supabase: {
      serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY,
    },
    public: {
      supabase: {
        url: process.env.SUPABASE_URL,
        key: process.env.SUPABASE_KEY,
      },
    },
  },

  vite: {
    plugins: [tailwindcss()],
    vue: {
      script: {
        defineModel: true,
      },
    },
  },

  alias: {
    '@drizzle': fileURLToPath(new URL('./drizzle', import.meta.url)),
    '~/types': fileURLToPath(new URL('./types', import.meta.url)),
    '#shared': fileURLToPath(new URL('./shared', import.meta.url)),
  },

  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  imports: {
    dirs: ['composables/**'],
  },

  modules: [
    '@nuxtjs/supabase',
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/ui-pro',
  ],

  pinia: {
    storesDirs: ['./app/stores/**'],
  },

  css: ['~/assets/css/main.css'],

  supabase: {
    redirect: true,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    redirectOptions: {
      login: '/login',
      callback: '/confirm',
      include: ['/dashboard(/*)?'],
      exclude: [],
      cookieRedirect: false,
    },
  },
});
