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
    extensions: ['.mjs', '.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      'framer-motion': path.resolve(import.meta.dirname, './src/shims/framer-motion.jsx'),
      'motion/react': path.resolve(import.meta.dirname, './src/shims/framer-motion.jsx'),
      'motion': path.resolve(import.meta.dirname, './src/shims/framer-motion.jsx'),
      'canvas-confetti': path.resolve(import.meta.dirname, './src/shims/canvas-confetti.js'),
    },
  },
});
