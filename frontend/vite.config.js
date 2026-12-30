import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // In development React runs on 5173 and Spring Boot on 8089.
    // The proxy makes both look like one site, so no CORS setup is needed.
    proxy: { '/api': 'http://localhost:8089' },
  },
})
