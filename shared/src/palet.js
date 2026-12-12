export const WARNA_BAWAAN = '#D97706';
export const NAMA_WARNA_BAWAAN = 'Amber Kayu';
export const LATAR_TERANG = '#F6F5F1';
export const LATAR_GELAP = '#141311';

export function validasiHex(nilai) {
  if (typeof nilai !== 'string') return null;
  const bersih = nilai.trim().toUpperCase();
  const denganPagar = bersih.startsWith('#') ? bersih : `#${bersih}`;
  return /^#[0-9A-F]{6}$/.test(denganPagar) ? denganPagar : null;
}

export function hexKeRgb(hex) {
  const sah = validasiHex(hex) || WARNA_BAWAAN;
  return [
    parseInt(sah.slice(1, 3), 16),
    parseInt(sah.slice(3, 5), 16),
    parseInt(sah.slice(5, 7), 16)
  ];
}

export function rgbKeHex(r, g, b) {
  const jepit = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [jepit(r), jepit(g), jepit(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexKeHsv(hex) {
  const [r0, g0, b0] = hexKeRgb(hex);
  const r = r0 / 255;
  const g = g0 / 255;
  const b = b0 / 255;
  const maks = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const selisih = maks - min;

  let h = 0;
  if (selisih !== 0) {
    if (maks === r) h = ((g - b) / selisih) % 6;
    else if (maks === g) h = (b - r) / selisih + 2;
    else h = (r - g) / selisih + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = maks === 0 ? 0 : (selisih / maks) * 100;
  const v = maks * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

export function hsvKeHex(h, s, v) {
  const hJepit = ((Number(h) % 360) + 360) % 360;
  const sJepit = Math.max(0, Math.min(100, Number(s))) / 100;
  const vJepit = Math.max(0, Math.min(100, Number(v))) / 100;
  const c = vJepit * sJepit;
  const x = c * (1 - Math.abs(((hJepit / 60) % 2) - 1));
  const m = vJepit - c;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hJepit < 60) [r1, g1, b1] = [c, x, 0];
  else if (hJepit < 120) [r1, g1, b1] = [x, c, 0];
  else if (hJepit < 180) [r1, g1, b1] = [0, c, x];
  else if (hJepit < 240) [r1, g1, b1] = [0, x, c];
  else if (hJepit < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return rgbKeHex((r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255);
}

export function luminansiRelatif(r, g, b) {
  const ubah = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ubah(r) + 0.7152 * ubah(g) + 0.0722 * ubah(b);
}

export function rasioKontras(hexA, hexB) {
  const lA = luminansiRelatif(...hexKeRgb(hexA));
  const lB = luminansiRelatif(...hexKeRgb(hexB));
  const terang = Math.max(lA, lB);
  const gelap = Math.min(lA, lB);
  return (terang + 0.05) / (gelap + 0.05);
}

export function hitungWarnaTemaGelap(hex) {
  const sah = validasiHex(hex) || WARNA_BAWAAN;
  const [r, g, b] = hexKeRgb(sah);
  const lum = luminansiRelatif(r, g, b);
  if (lum >= 0.32) return sah;
  const faktor = lum < 0.08 ? 0.52 : 0.28;
  return rgbKeHex(
    r + (255 - r) * faktor,
    g + (255 - g) * faktor,
    b + (255 - b) * faktor
  );
}

export function hitungWarnaTeks(hex) {
  const sah = validasiHex(hex) || WARNA_BAWAAN;
  const kontrasPutih = rasioKontras(sah, '#FFFFFF');
  const kontrasGelap = rasioKontras(sah, '#1A1815');
  return kontrasGelap > kontrasPutih ? '#1A1815' : '#FFFFFF';
}

export function labelWarna(hex) {
  const sah = validasiHex(hex) || WARNA_BAWAAN;
  return sah === WARNA_BAWAAN ? NAMA_WARNA_BAWAAN : sah;
}

export function tentukanTemaAktif(tema) {
  if (tema === 'gelap') return 'gelap';
  if (tema === 'terang') return 'terang';
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
  }
  return 'terang';
}

export function terapkanTampilan({ tema = 'otomatis', warna = WARNA_BAWAAN, ukuranTeks = 'sedang' }) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const temaAktif = tentukanTemaAktif(tema);
  const ukuranSah = ['kecil', 'sedang', 'besar'].includes(ukuranTeks) ? ukuranTeks : 'sedang';
  const warnaDasar = validasiHex(warna) || WARNA_BAWAAN;
  const warnaDipakai = temaAktif === 'gelap' ? hitungWarnaTemaGelap(warnaDasar) : warnaDasar;
  const warnaTeks = hitungWarnaTeks(warnaDipakai);
  const [r, g, b] = hexKeRgb(warnaDipakai);

  root.setAttribute('data-tema', temaAktif);
  root.setAttribute('data-ukuran', ukuranSah);
  root.style.setProperty('--primary', warnaDipakai);
  root.style.setProperty('--on-primary', warnaTeks);
  root.style.setProperty('--primary-soft', `rgba(${r}, ${g}, ${b}, ${temaAktif === 'gelap' ? 0.2 : 0.14})`);
  root.style.setProperty('--primary-ring', `rgba(${r}, ${g}, ${b}, ${temaAktif === 'gelap' ? 0.36 : 0.3})`);

  const metaTema = document.querySelector('meta[name="theme-color"]');
  if (metaTema) {
    metaTema.setAttribute('content', temaAktif === 'gelap' ? LATAR_GELAP : LATAR_TERANG);
  }
}
