export const PILIHAN_SUARA = [
  { id: 'akustik-steel', nama: 'Akustik Steel', ringkas: 'Jernih dan renyah' },
  { id: 'akustik-nylon', nama: 'Akustik Nylon', ringkas: 'Hangat dan lembut' },
  { id: 'elektrik-clean', nama: 'Elektrik Clean', ringkas: 'Bersih dan tegas' }
];

export const JENIS_LANGKAH = [
  { id: 'bawah', label: 'Bawah', singkat: 'B' },
  { id: 'atas', label: 'Atas', singkat: 'A' },
  { id: 'mute', label: 'Mute', singkat: 'X' },
  { id: 'diam', label: 'Diam', singkat: '-' }
];

export const POLA_BAWAAN = [
  {
    id: 'pop-standar',
    nama: 'Pop Standar',
    birama: '4/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['bawah', 'diam', 'bawah', 'atas', 'diam', 'atas', 'bawah', 'atas'],
    aksen: [1, 0, 0.88, 0.72, 0, 0.72, 0.92, 0.74]
  },
  {
    id: 'balada-lambat',
    nama: 'Balada Lambat',
    birama: '4/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['bawah', 'diam', 'bawah', 'diam', 'bawah', 'atas', 'bawah', 'atas'],
    aksen: [1, 0, 0.82, 0, 0.9, 0.7, 0.85, 0.72]
  },
  {
    id: 'akustik-santai',
    nama: 'Akustik Santai',
    birama: '4/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['bawah', 'diam', 'bawah', 'atas', 'mute', 'atas', 'bawah', 'atas'],
    aksen: [1, 0, 0.85, 0.7, 0.9, 0.72, 0.88, 0.72]
  },
  {
    id: 'rock-drive',
    nama: 'Rock Drive',
    birama: '4/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['bawah', 'bawah', 'bawah', 'bawah', 'bawah', 'bawah', 'bawah', 'bawah'],
    aksen: [1, 0.68, 0.86, 0.68, 0.96, 0.68, 0.86, 0.72]
  },
  {
    id: 'reggae-santai',
    nama: 'Reggae Santai',
    birama: '4/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['mute', 'atas', 'mute', 'atas', 'mute', 'atas', 'mute', 'atas'],
    aksen: [0.78, 0.96, 0.74, 0.96, 0.78, 0.96, 0.74, 0.96]
  },
  {
    id: 'waltz-34',
    nama: 'Waltz 3/4',
    birama: '3/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['bawah', 'diam', 'bawah', 'atas', 'bawah', 'atas'],
    aksen: [1, 0, 0.82, 0.68, 0.82, 0.68]
  },
  {
    id: 'petikan-dasar',
    nama: 'Petikan Dasar',
    birama: '4/4',
    langkahPerKetuk: 2,
    bawaan: true,
    langkah: ['petik-bass', 'petik-3', 'petik-2', 'petik-1', 'petik-2', 'petik-3', 'petik-2', 'petik-1'],
    aksen: [1, 0.78, 0.82, 0.88, 0.78, 0.76, 0.82, 0.85]
  }
];

const LANGKAH_SAH = new Set([
  'bawah',
  'atas',
  'mute',
  'diam',
  'petik-bass',
  'petik-3',
  'petik-2',
  'petik-1'
]);

export function siklusLangkahEditor(langkahSaatIni) {
  const urutan = ['bawah', 'atas', 'mute', 'diam'];
  const indeks = urutan.indexOf(langkahSaatIni);
  return urutan[(indeks + 1) % urutan.length];
}

export function labelLangkah(langkah) {
  switch (langkah) {
    case 'bawah': return 'Bawah';
    case 'atas': return 'Atas';
    case 'mute': return 'Mute';
    case 'diam': return 'Diam';
    case 'petik-bass': return 'Bass';
    case 'petik-3': return 'Senar 3';
    case 'petik-2': return 'Senar 2';
    case 'petik-1': return 'Senar 1';
    default: return 'Diam';
  }
}

export function ringkasanPola(pola) {
  if (!pola || !Array.isArray(pola.langkah)) return '';
  return `${pola.birama} | ${pola.langkah.map(labelLangkah).join(' ')}`;
}

export function validasiPolaKustom(masukan) {
  if (!masukan || typeof masukan !== 'object') return null;
  const nama = String(masukan.nama || '').trim().slice(0, 60);
  if (!nama) return null;

  const birama = masukan.birama === '3/4' ? '3/4' : '4/4';
  const panjangWajib = birama === '3/4' ? 6 : 8;
  if (!Array.isArray(masukan.langkah) || masukan.langkah.length !== panjangWajib) return null;

  const langkah = masukan.langkah.map((item) => (LANGKAH_SAH.has(item) ? item : 'diam'));
  if (langkah.every((item) => item === 'diam')) return null;

  const aksen = langkah.map((item, i) => {
    if (item === 'diam') return 0;
    return i % 2 === 0 ? 0.94 : 0.76;
  });

  const id = typeof masukan.id === 'string' && masukan.id.startsWith('kustom-')
    ? masukan.id
    : `kustom-${Date.now()}`;

  return {
    id,
    nama,
    birama,
    langkahPerKetuk: 2,
    bawaan: false,
    langkah,
    aksen
  };
}
