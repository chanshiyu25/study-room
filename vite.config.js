import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// 所有资源内联到构建产物，解压后双击 dist/index.html 也能演示。
export default defineConfig({
  base: './',
  plugins: [vue(), viteSingleFile()],
  build: { target: 'es2020' }
})
