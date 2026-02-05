import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // 允许局域网设备访问（绑定 0.0.0.0）
  server: {
    host: true,
  },
  // 预览构建产物时也允许局域网访问：npm run preview
  preview: {
    host: true,
  },
})
