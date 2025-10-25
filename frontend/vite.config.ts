// frontend/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
          '/api': {
            target: 'http://localhost:8080',
            // target: 'http://springboot-backend:8080',
          changeOrigin: true,
          secure: false,
        }
      }
    }
  };
});