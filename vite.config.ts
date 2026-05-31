import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

const apiProxy = (target: string) => ({
  '/api': {
    target,
    changeOrigin: true,
  },
  '/health': {
    target,
    changeOrigin: true,
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget =
    env.VITE_BACKEND_PROXY_TARGET ||
    env.VITE_BASE_URL ||
    'http://127.0.0.1:3001'

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      proxy: apiProxy(backendTarget),
    },
    preview: {
      proxy: apiProxy(backendTarget),
    },
  }
})
