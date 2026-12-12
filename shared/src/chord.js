export const KATEGORI_CHORD = [
  { id: 'populer', nama: 'Populer' },
  { id: 'gantung', nama: 'Gantung' },
  { id: 'mayor', nama: 'Mayor' },
  { id: 'minor', nama: 'Minor' },
  { id: 'variasi', nama: '7 & Variasi' },
  { id: 'semua', nama: 'Semua' }
];

export const KUNCI_KEYBOARD_BAWAAN = [
  'Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F', 'Z', 'X', 'C', 'V', '1', '2', '3', '4'
];

export const DAFTAR_CHORD = [
  { id: 'C', nama: 'C', sebutan: 'C Mayor', akar: 'C', akhiran: '', fret: [-1, 3, 2, 0, 1, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['populer', 'mayor'] },
  { id: 'C#', nama: 'C#', sebutan: 'C# Mayor', akar: 'C#', akhiran: '', fret: [-1, 4, 6, 6, 6, 4], senarBass: 1, gantung: true, fretAwal: 4, kategori: ['gantung', 'mayor'] },
  { id: 'D', nama: 'D', sebutan: 'D Mayor', akar: 'D', akhiran: '', fret: [-1, -1, 0, 2, 3, 2], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['populer', 'mayor'] },
  { id: 'Eb', nama: 'Eb', sebutan: 'Eb Mayor', akar: 'Eb', akhiran: '', fret: [-1, 6, 8, 8, 8, 6], senarBass: 1, gantung: true, fretAwal: 6, kategori: ['gantung', 'mayor'] },
  { id: 'E', nama: 'E', sebutan: 'E Mayor', akar: 'E', akhiran: '', fret: [0, 2, 2, 1, 0, 0], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['populer', 'mayor'] },
  { id: 'F', nama: 'F', sebutan: 'F Mayor', akar: 'F', akhiran: '', fret: [1, 3, 3, 2, 1, 1], senarBass: 0, gantung: true, fretAwal: 1, kategori: ['populer', 'gantung', 'mayor'] },
  { id: 'F#', nama: 'F#', sebutan: 'F# Mayor', akar: 'F#', akhiran: '', fret: [2, 4, 4, 3, 2, 2], senarBass: 0, gantung: true, fretAwal: 2, kategori: ['gantung', 'mayor'] },
  { id: 'G', nama: 'G', sebutan: 'G Mayor', akar: 'G', akhiran: '', fret: [3, 2, 0, 0, 0, 3], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['populer', 'mayor'] },
  { id: 'Ab', nama: 'Ab', sebutan: 'Ab Mayor', akar: 'Ab', akhiran: '', fret: [4, 6, 6, 5, 4, 4], senarBass: 0, gantung: true, fretAwal: 4, kategori: ['gantung', 'mayor'] },
  { id: 'A', nama: 'A', sebutan: 'A Mayor', akar: 'A', akhiran: '', fret: [-1, 0, 2, 2, 2, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['populer', 'mayor'] },
  { id: 'Bb', nama: 'Bb', sebutan: 'Bb Mayor', akar: 'Bb', akhiran: '', fret: [-1, 1, 3, 3, 3, 1], senarBass: 1, gantung: true, fretAwal: 1, kategori: ['gantung', 'mayor'] },
  { id: 'B', nama: 'B', sebutan: 'B Mayor', akar: 'B', akhiran: '', fret: [-1, 2, 4, 4, 4, 2], senarBass: 1, gantung: true, fretAwal: 2, kategori: ['gantung', 'mayor'] },

  { id: 'Cm', nama: 'Cm', sebutan: 'C Minor', akar: 'C', akhiran: 'm', fret: [-1, 3, 5, 5, 4, 3], senarBass: 1, gantung: true, fretAwal: 3, kategori: ['gantung', 'minor'] },
  { id: 'C#m', nama: 'C#m', sebutan: 'C# Minor', akar: 'C#', akhiran: 'm', fret: [-1, 4, 6, 6, 5, 4], senarBass: 1, gantung: true, fretAwal: 4, kategori: ['gantung', 'minor'] },
  { id: 'Dm', nama: 'Dm', sebutan: 'D Minor', akar: 'D', akhiran: 'm', fret: [-1, -1, 0, 2, 3, 1], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['populer', 'minor'] },
  { id: 'Ebm', nama: 'Ebm', sebutan: 'Eb Minor', akar: 'Eb', akhiran: 'm', fret: [-1, 6, 8, 8, 7, 6], senarBass: 1, gantung: true, fretAwal: 6, kategori: ['gantung', 'minor'] },
  { id: 'Em', nama: 'Em', sebutan: 'E Minor', akar: 'E', akhiran: 'm', fret: [0, 2, 2, 0, 0, 0], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['populer', 'minor'] },
  { id: 'Fm', nama: 'Fm', sebutan: 'F Minor', akar: 'F', akhiran: 'm', fret: [1, 3, 3, 1, 1, 1], senarBass: 0, gantung: true, fretAwal: 1, kategori: ['gantung', 'minor'] },
  { id: 'F#m', nama: 'F#m', sebutan: 'F# Minor', akar: 'F#', akhiran: 'm', fret: [2, 4, 4, 2, 2, 2], senarBass: 0, gantung: true, fretAwal: 2, kategori: ['gantung', 'minor'] },
  { id: 'Gm', nama: 'Gm', sebutan: 'G Minor', akar: 'G', akhiran: 'm', fret: [3, 5, 5, 3, 3, 3], senarBass: 0, gantung: true, fretAwal: 3, kategori: ['gantung', 'minor'] },
  { id: 'G#m', nama: 'G#m', sebutan: 'G# Minor', akar: 'G#', akhiran: 'm', fret: [4, 6, 6, 4, 4, 4], senarBass: 0, gantung: true, fretAwal: 4, kategori: ['gantung', 'minor'] },
  { id: 'Am', nama: 'Am', sebutan: 'A Minor', akar: 'A', akhiran: 'm', fret: [-1, 0, 2, 2, 1, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['populer', 'minor'] },
  { id: 'Bbm', nama: 'Bbm', sebutan: 'Bb Minor', akar: 'Bb', akhiran: 'm', fret: [-1, 1, 3, 3, 2, 1], senarBass: 1, gantung: true, fretAwal: 1, kategori: ['gantung', 'minor'] },
  { id: 'Bm', nama: 'Bm', sebutan: 'B Minor', akar: 'B', akhiran: 'm', fret: [-1, 2, 4, 4, 3, 2], senarBass: 1, gantung: true, fretAwal: 2, kategori: ['populer', 'gantung', 'minor'] },

  { id: 'C7', nama: 'C7', sebutan: 'C Tujuh', akar: 'C', akhiran: '7', fret: [-1, 3, 2, 3, 1, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'D7', nama: 'D7', sebutan: 'D Tujuh', akar: 'D', akhiran: '7', fret: [-1, -1, 0, 2, 1, 2], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'E7', nama: 'E7', sebutan: 'E Tujuh', akar: 'E', akhiran: '7', fret: [0, 2, 0, 1, 0, 0], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'F7', nama: 'F7', sebutan: 'F Tujuh', akar: 'F', akhiran: '7', fret: [1, 3, 1, 2, 1, 1], senarBass: 0, gantung: true, fretAwal: 1, kategori: ['gantung', 'variasi'] },
  { id: 'G7', nama: 'G7', sebutan: 'G Tujuh', akar: 'G', akhiran: '7', fret: [3, 2, 0, 0, 0, 1], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['populer', 'variasi'] },
  { id: 'A7', nama: 'A7', sebutan: 'A Tujuh', akar: 'A', akhiran: '7', fret: [-1, 0, 2, 0, 2, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'B7', nama: 'B7', sebutan: 'B Tujuh', akar: 'B', akhiran: '7', fret: [-1, 2, 1, 2, 0, 2], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },

  { id: 'Am7', nama: 'Am7', sebutan: 'A Minor 7', akar: 'A', akhiran: 'm7', fret: [-1, 0, 2, 0, 1, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Dm7', nama: 'Dm7', sebutan: 'D Minor 7', akar: 'D', akhiran: 'm7', fret: [-1, -1, 0, 2, 1, 1], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Em7', nama: 'Em7', sebutan: 'E Minor 7', akar: 'E', akhiran: 'm7', fret: [0, 2, 2, 0, 3, 0], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Bm7', nama: 'Bm7', sebutan: 'B Minor 7', akar: 'B', akhiran: 'm7', fret: [-1, 2, 4, 2, 3, 2], senarBass: 1, gantung: true, fretAwal: 2, kategori: ['gantung', 'variasi'] },

  { id: 'Cmaj7', nama: 'Cmaj7', sebutan: 'C Mayor 7', akar: 'C', akhiran: 'maj7', fret: [-1, 3, 2, 0, 0, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Fmaj7', nama: 'Fmaj7', sebutan: 'F Mayor 7', akar: 'F', akhiran: 'maj7', fret: [-1, -1, 3, 2, 1, 0], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['populer', 'variasi'] },
  { id: 'Gmaj7', nama: 'Gmaj7', sebutan: 'G Mayor 7', akar: 'G', akhiran: 'maj7', fret: [3, 2, 0, 0, 0, 2], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Amaj7', nama: 'Amaj7', sebutan: 'A Mayor 7', akar: 'A', akhiran: 'maj7', fret: [-1, 0, 2, 1, 2, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Dmaj7', nama: 'Dmaj7', sebutan: 'D Mayor 7', akar: 'D', akhiran: 'maj7', fret: [-1, -1, 0, 2, 2, 2], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['variasi'] },

  { id: 'Cadd9', nama: 'Cadd9', sebutan: 'C Add 9', akar: 'C', akhiran: 'add9', fret: [-1, 3, 2, 0, 3, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['populer', 'variasi'] },
  { id: 'Gadd9', nama: 'Gadd9', sebutan: 'G Add 9', akar: 'G', akhiran: 'add9', fret: [3, 0, 0, 2, 0, 3], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Dsus2', nama: 'Dsus2', sebutan: 'D Sus 2', akar: 'D', akhiran: 'sus2', fret: [-1, -1, 0, 2, 3, 0], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Dsus4', nama: 'Dsus4', sebutan: 'D Sus 4', akar: 'D', akhiran: 'sus4', fret: [-1, -1, 0, 2, 3, 3], senarBass: 2, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Asus2', nama: 'Asus2', sebutan: 'A Sus 2', akar: 'A', akhiran: 'sus2', fret: [-1, 0, 2, 2, 0, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Asus4', nama: 'Asus4', sebutan: 'A Sus 4', akar: 'A', akhiran: 'sus4', fret: [-1, 0, 2, 2, 3, 0], senarBass: 1, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'Esus4', nama: 'Esus4', sebutan: 'E Sus 4', akar: 'E', akhiran: 'sus4', fret: [0, 2, 2, 2, 0, 0], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['variasi'] },
  { id: 'C/G', nama: 'C/G', sebutan: 'C Bass G', akar: 'C', akhiran: '/G', fret: [3, 3, 2, 0, 1, 0], senarBass: 0, gantung: false, fretAwal: 1, kategori: ['variasi'] }
];

export const NADA_DASAR_PRESET = [
  { id: 'dasar-c', nama: 'Kunci C Pop', chord: ['C', 'G', 'Am', 'F', 'Dm', 'Em', 'G7', 'Fmaj7'] },
  { id: 'dasar-g', nama: 'Kunci G Santai', chord: ['G', 'D', 'Em', 'C', 'Am', 'Bm', 'D7', 'Cadd9'] },
  { id: 'dasar-d', nama: 'Kunci D Akustik', chord: ['D', 'A', 'Bm', 'G', 'Em', 'F#m', 'A7', 'Dsus4'] },
  { id: 'dasar-a', nama: 'Kunci A Pop', chord: ['A', 'E', 'F#m', 'D', 'Bm', 'C#m', 'E7', 'Asus2'] },
  { id: 'dasar-e', nama: 'Kunci E Rock', chord: ['E', 'B', 'C#m', 'A', 'F#m', 'G#m', 'B7', 'Esus4'] },
  { id: 'dasar-f', nama: 'Kunci F Balada', chord: ['F', 'C', 'Dm', 'Bb', 'Gm', 'Am', 'C7', 'Fmaj7'] },
  { id: 'dasar-am', nama: 'Kunci Am Sendu', chord: ['Am', 'F', 'C', 'G', 'Dm', 'E', 'E7', 'Am7'] },
  { id: 'dasar-em', nama: 'Kunci Em Malam', chord: ['Em', 'C', 'G', 'D', 'Am', 'B7', 'F#m', 'Em7'] }
];

const PETA_CHORD = new Map(DAFTAR_CHORD.map((item) => [item.id, item]));

export function cariChord(id) {
  return PETA_CHORD.get(id) || null;
}

export function saringChord(kategori = 'semua', kataKunci = '') {
  const kueri = String(kataKunci || '').trim().toLowerCase();
  return DAFTAR_CHORD.filter((item) => {
    const cocokKategori = kategori === 'semua' || item.kategori.includes(kategori);
    if (!cocokKategori) return false;
    if (!kueri) return true;
    return (
      item.nama.toLowerCase().includes(kueri) ||
      item.sebutan.toLowerCase().includes(kueri) ||
      (item.gantung && 'gantung'.includes(kueri))
    );
  });
}

export function buatSlotDariDaftar(daftarIdChord) {
  const unik = [];
  for (const id of daftarIdChord) {
    if (PETA_CHORD.has(id) && !unik.includes(id)) {
      unik.push(id);
    }
  }
  return unik.map((chordId, indeks) => ({
    chordId,
    tombol: KUNCI_KEYBOARD_BAWAAN[indeks] || ''
  }));
}

export function labelKategoriUtama(chord) {
  if (!chord) return '';
  if (chord.gantung) return 'Gantung';
  if (chord.kategori.includes('variasi')) return 'Variasi';
  if (chord.kategori.includes('minor')) return 'Minor';
  if (chord.kategori.includes('populer')) return 'Populer';
  return 'Mayor';
}
