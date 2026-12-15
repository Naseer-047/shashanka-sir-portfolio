import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/shashanka-sir-portfolio/',
  plugins: [react(), tailwindcss()],
})
