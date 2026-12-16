import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'public',
    lib: {
      entry: {
        app: 'src/ui/client.js',
        'tools-app': 'src/ui/tools-app.js',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    minify: true,
    sourcemap: false,
  },
  server: {
    strictPort: true,
  },
  assetsInclude: ['**/*.raw.js'],
});
