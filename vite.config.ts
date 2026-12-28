import { defineConfig } from 'vite';

export default defineConfig({
  // Relative URLs, so the build also works from a sub-folder or a native webview.
  base: './',
  build: {
    // Phaser is one large chunk, fetched only when a game is launched.
    chunkSizeWarningLimit: 1600,
  },
});
