import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  // Adres API (profil "http" z launchSettings.json). Można nadpisać zmienną API_URL.
  const apiUrl = env.API_URL ?? 'http://localhost:5001'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        // Żądania /api/* trafiają do API ASP.NET — dzięki temu nie potrzeba CORS.
        '/api': {
          target: apiUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
