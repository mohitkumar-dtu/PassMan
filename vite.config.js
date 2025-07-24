import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,      // Allows access via your local IP
    port: 3000 ,      // Optional: set a specific port
    allowedHosts: ['passman.loca.lt'] 
  }
})
