import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@shared/tema.css';
import './gaya.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { muatTampilan } from '@shared/penyimpanan.js';
import { terapkanTampilan } from '@shared/palet.js';
import { App } from './App.jsx';

terapkanTampilan(muatTampilan());

const SATU_JAM_MS = 60 * 60 * 1000;
let terakhirCekSw = Date.now();

if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registrasi) {
      if (!registrasi) return;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        const sekarang = Date.now();
        if (sekarang - terakhirCekSw >= SATU_JAM_MS) {
          terakhirCekSw = sekarang;
          registrasi.update().catch(() => {});
        }
      });
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
