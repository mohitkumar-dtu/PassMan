import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true,      // Allows access via your local IP
    port: 5173       // Optional: set a specific port
  }
})
