import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    open: false,
  },
  resolve: {
    alias: {
      'react-router-dom': path.resolve(import.meta.dirname, './src/shims/react-router-dom.jsx'),
      'framer-motion': path.resolve(import.meta.dirname, './src/shims/framer-motion.jsx'),
      'lucide-react': path.resolve(import.meta.dirname, './src/shims/lucide-react.jsx'),
    },
  },
});
