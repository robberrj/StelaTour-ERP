import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@stelatour/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@stelatour/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@stelatour/auth': path.resolve(__dirname, '../../packages/auth/src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
