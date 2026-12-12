import test from 'node:test';
import assert from 'node:assert/strict';
import {
  muatPolaKustom,
  muatPreset,
  muatSetelanMain,
  muatTampilan,
  resetSemuaDataLokal,
  simpanPolaKustom,
  simpanPreset,
  simpanSetelanMain,
  simpanTampilan,
  validasiSlotChord
} from '../shared/src/penyimpanan.js';
import { WARNA_BAWAAN } from '../shared/src/palet.js';

function buatMemoriStorage() {
  const peta = new Map();
  return {
    getItem: (k) => (peta.has(k) ? peta.get(k) : null),
    setItem: (k, v) => peta.set(k, String(v)),
    removeItem: (k) => peta.delete(k)
  };
}

test('validasi tampilan saat simpan dan muat', () => {
  const s = buatMemoriStorage();
  simpanTampilan({ tema: 'gelap', warna: '#059669', ukuranTeks: 'besar', tampilFret: false }, s);
  assert.deepEqual(muatTampilan(s), {
    tema: 'gelap',
    warna: '#059669',
    ukuranTeks: 'besar',
    tampilFret: false
  });

  simpanTampilan({ tema: 'aneh', warna: 'bukan-hex', ukuranTeks: 'raksasa' }, s);
  const hasil = muatTampilan(s);
  assert.equal(hasil.tema, 'otomatis');
  assert.equal(hasil.warna, WARNA_BAWAAN);
  assert.equal(hasil.ukuranTeks, 'sedang');
});

test('cegah duplikat chord, tombol bentrok, dan preset ganda', () => {
  const slot = validasiSlotChord([
    { chordId: 'C', tombol: 'q' },
    { chordId: 'C', tombol: 'w' },
    { chordId: 'G', tombol: 'q' },
    { chordId: 'TIDAK_ADA', tombol: 'e' }
  ]);
  assert.deepEqual(slot, [
    { chordId: 'C', tombol: 'Q' },
    { chordId: 'G', tombol: '' }
  ]);

  const s = buatMemoriStorage();
  simpanPreset(
    [
      { id: 'p1', nama: 'Akustik', slotChord: slot },
      { id: 'p2', nama: 'akustik', slotChord: slot }
    ],
    s
  );
  assert.equal(muatPreset(s).length, 1);

  simpanPolaKustom(
    [
      { id: 'kustom-1', nama: 'Nongkrong', birama: '4/4', langkah: ['bawah', 'diam', 'bawah', 'atas', 'diam', 'atas', 'bawah', 'atas'] },
      { id: 'kustom-2', nama: 'nongkrong', birama: '4/4', langkah: ['bawah', 'diam', 'bawah', 'atas', 'diam', 'atas', 'bawah', 'atas'] }
    ],
    s
  );
  assert.equal(muatPolaKustom(s).length, 1);
});

test('simpan setelan main dan reset data lokal', () => {
  const s = buatMemoriStorage();
  simpanSetelanMain({ bpm: 999, capo: -5, suara: 'tidak-ada', modePindah: 'awal-bar' }, s);
  const termuat = muatSetelanMain(s);
  assert.equal(termuat.bpm, 200);
  assert.equal(termuat.capo, 0);
  assert.equal(termuat.suara, 'akustik-steel');
  assert.equal(termuat.modePindah, 'awal-bar');

  resetSemuaDataLokal(s);
  assert.equal(muatSetelanMain(s).bpm, 96);
  assert.equal(muatPreset(s).length, 0);
});
