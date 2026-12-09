// 09/12/2026: l'app Tauri usa gli stessi file del sito. Li copio in dist/ (solo quelli dell'app,
// non src-tauri, .git o node_modules) prima di ogni avvio o compilazione.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(radice, 'dist');
const FILE = ['index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icons', 'vendor'];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
FILE.forEach(f => cpSync(join(radice, f), join(dist, f), { recursive: true }));
console.log('Copiati in dist/: ' + FILE.join(', '));
