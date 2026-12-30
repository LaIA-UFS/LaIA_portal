import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import { members } from './src/data/members';

const approved = new Set<string>([
  ...members.map(member => member.image),
  'favicon-laia-dark.png', 'laia-oficial-branca.png', 'laia-portal-ufs.webp',
  'harpia_mascote_sem_fundo.png', 'fonts.css',
  'space-grotesk-500.ttf', 'space-grotesk-700.ttf',
  'pxiByp8kv8JHgFVrLCz7V1s.ttf', 'pxiByp8kv8JHgFVrLEj6V1s.ttf',
  'pxiByp8kv8JHgFVrLGT9V1s.ttf', 'pxiEyp8kv8JHgFVrFJA.ttf',
]);

export default defineConfig({
  base: '/',
  plugins: [{
    name: 'public-assets-policy',
    configResolved({ publicDir }) {
      if (!publicDir) throw new Error('Pasta pública indisponível.');
      for (const entry of readdirSync(publicDir, {withFileTypes:true})) {
        if (entry.name !== 'assets' || !entry.isDirectory()) throw new Error('Arquivo público não autorizado.');
      }
      for (const entry of readdirSync(publicDir + '/assets', {withFileTypes:true})) {
        if (!entry.isFile() || !approved.has(entry.name)) throw new Error('Revise os arquivos em public/assets antes de publicar.');
      }
    },
  }],
  build: { target: 'es2020', sourcemap: false },
});
