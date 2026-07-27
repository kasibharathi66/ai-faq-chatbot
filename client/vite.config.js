import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// The client dev server proxies all /api requests to the Express backend,
// so the browser only ever talks to one origin during development.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // Use the platform-provided PORT if set (defaults to 3000) so preview
    // environments can auto-detect the dev server; falls back to 5173 locally.
    port: Number(process.env.PORT) || 3000,
    proxy: {
      "/api": {
        target: process.env.VITE_API_URL || "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
})
