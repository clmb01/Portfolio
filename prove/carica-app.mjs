// 09/12/2026: carica app.js fuori dal browser (pagina finta) per provare i calcoli con node --test.
// Le funzioni dichiarate con "function" diventano proprietà del contesto restituito.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');

// elemento finto: accetta qualsiasi proprietà e chiamata
function finto() {
  const dati = {};
  const p = new Proxy(function () {}, {
    get: (t, k) => k in dati ? dati[k] : k === Symbol.toPrimitive ? () => '' : k === 'value' || k === 'textContent' ? '' : k === 'dataset' ? (dati.dataset = {}) : p,
    set: (t, k, v) => { dati[k] = v; return true; },
    apply: () => p
  });
  return p;
}

export function caricaApp() {
  const memoria = {};
  const ctx = {
    console, setTimeout, clearTimeout, setInterval, clearInterval, URLSearchParams, TextEncoder, TextDecoder,
    crypto: globalThis.crypto, AbortController, Blob, File: globalThis.File, Response: globalThis.Response, btoa, atob,
    localStorage: { getItem: k => (k in memoria ? memoria[k] : null), setItem: (k, v) => { memoria[k] = String(v); }, removeItem: k => { delete memoria[k]; } },
    navigator: { onLine: false, userAgent: 'node' },
    location: { protocol: 'file:', search: '', pathname: '/', reload() {} },
    history: { pushState() {}, replaceState() {}, back() {} },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {},
    document: {
      getElementById: () => finto(), querySelector: () => finto(), querySelectorAll: () => [],
      createElement: () => finto(), createTextNode: () => finto(), addEventListener() {},
      documentElement: finto(), body: finto(), hidden: false
    }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(radice, 'vendor/xlsx.mini.min.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(radice, 'app.js'), 'utf8'), ctx, { filename: 'app.js' });
  return ctx;
}
