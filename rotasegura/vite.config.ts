/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Configuração única para dev, build e testes (Vitest lê este arquivo).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      include: ['src/services/**', 'src/data/**', 'src/state/**', 'src/screens/**', 'src/components/**'],
      exclude: ['src/components/MapView.tsx', 'src/main.tsx'],
      thresholds: { lines: 85, functions: 85, branches: 80, statements: 85 },
    },
  },
});
