import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    // A new id on every build. Added to audio URLs so the Pi's browser never
    // plays an old cached .mp3 (files in public/ keep the same name).
    define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)) },
    server: {
        proxy: { '/ws': { target: 'ws://127.0.0.1:8000', ws: true }, '/api': 'http://127.0.0.1:8000' },
    },
});