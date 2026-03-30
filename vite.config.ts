import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue()
  ],
  resolve: {
    alias: {
      // 2. "@"를 "src" 폴더의 절대 경로로 바인딩
      '@': path.resolve(__dirname, './src'),
    },
  },
})
