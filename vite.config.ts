import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-recharts': ['recharts'],
          'vendor-ui': ['lucide-react', 'papaparse', 'motion'],
        },
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
