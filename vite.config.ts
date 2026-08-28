import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base 可通过环境变量覆盖，例如发布到 https://<user>.github.io/<repo>/
// 时设置 VITE_BASE=/<repo>/ （工作流中已自动处理）
export default defineConfig({
  base: process.env.VITE_BASE || './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});
