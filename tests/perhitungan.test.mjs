import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_MIDI_PER_SUARA,
  durasiLangkahMs,
  formatAngka,
  formatBagi,
  frekuensiMidi,
  hitungBpmDariKetukan,
  jarakSapuanDetik,
  jepitBpm,
  jepitCapo,
  midiSenarChord,
  pilihSampleTerdekat,
  transposisiNamaNada,
  uraiAngka
} from '../shared/src/perhitungan.js';
import {
  WARNA_BAWAAN,
  hexKeHsv,
  hitungWarnaTeks,
  hitungWarnaTemaGelap,
  hsvKeHex,
  rasioKontras,
  validasiHex
} from '../shared/src/palet.js';
import { DAFTAR_CHORD, NADA_DASAR_PRESET, cariChord, saringChord } from '../shared/src/chord.js';
import { POLA_BAWAAN, validasiPolaKustom } from '../shared/src/pola.js';

test('perhitungan tempo dan pembagian nol', () => {
  assert.equal(durasiLangkahMs(120, 2), 250);
  assert.equal(durasiLangkahMs(60, 2), 500);
  assert.equal(durasiLangkahMs(120, 0), null);
  assert.equal(jepitBpm(20), 40);
  assert.equal(jepitBpm(300), 200);
  assert.equal(jepitBpm('tidak-valid'), 96);
  assert.equal(jepitCapo(-2), 0);
  assert.equal(jepitCapo(10), 7);
  assert.equal(formatBagi(10, 0), '-');
  assert.equal(formatBagi(10, 4), '2,5');
  assert.equal(formatAngka(12500), '12.500');
  assert.equal(formatAngka(NaN), '-');
});

test('perhitungan tap tempo', () => {
  assert.equal(hitungBpmDariKetukan([]), null);
  assert.equal(hitungBpmDariKetukan([1000]), null);
  assert.equal(hitungBpmDariKetukan([0, 500, 1000, 1500]), 120);
  assert.equal(hitungBpmDariKetukan([0, 3500, 4100]), 100);
  assert.equal(hitungBpmDariKetukan([0, 50, 100]), 200);
});

test('perhitungan frekuensi midi dan capo chord', () => {
  assert.equal(Math.round(frekuensiMidi(69) * 100) / 100, 440);
  assert.equal(Math.round(frekuensiMidi(57) * 100) / 100, 220);
  const c = cariChord('C');
  assert.deepEqual(midiSenarChord(c.fret, 0), [null, 48, 52, 55, 60, 64]);
  assert.deepEqual(midiSenarChord(c.fret, 2), [null, 50, 54, 57, 62, 66]);
  assert.equal(transposisiNamaNada('C', 2), 'D');
  assert.equal(transposisiNamaNada('B', 1), 'C');
});

test('urai angka format Indonesia', () => {
  assert.equal(uraiAngka('12.500'), 12500);
  assert.equal(uraiAngka('1.250.000'), 1250000);
  assert.equal(uraiAngka('12,5'), 12.5);
  assert.equal(uraiAngka('0'), 0);
  assert.equal(uraiAngka(''), null);
  assert.equal(uraiAngka('abc'), null);
});

test('palet warna gelap dan kontras teks', () => {
  assert.equal(validasiHex('#d97706'), WARNA_BAWAAN);
  assert.equal(validasiHex('zzzzzz'), null);
  assert.equal(hitungWarnaTeks('#EAB308'), '#1A1815');
  assert.equal(hitungWarnaTeks('#2563EB'), '#FFFFFF');
  assert.ok(rasioKontras('#EAB308', hitungWarnaTeks('#EAB308')) >= 4.5);
  assert.ok(rasioKontras('#2563EB', hitungWarnaTeks('#2563EB')) >= 4.5);

  const gelapTinta = hitungWarnaTemaGelap('#1E293B');
  assert.notEqual(gelapTinta, '#1E293B');

  const hsv = hexKeHsv('#D97706');
  const balik = hsvKeHex(hsv.h, hsv.s, hsv.v);
  assert.ok(validasiHex(balik));
});

test('pustaka chord dan validasi pola kustom', () => {
  assert.ok(DAFTAR_CHORD.length >= 40);
  for (const chord of DAFTAR_CHORD) {
    assert.equal(chord.fret.length, 6);
  }
  assert.ok(saringChord('gantung').every((c) => c.gantung));
  assert.ok(saringChord('populer').some((c) => c.id === 'C'));
  assert.ok(saringChord('semua', 'F#m').some((c) => c.id === 'F#m'));

  assert.equal(POLA_BAWAAN.length, 7);
  assert.equal(validasiPolaKustom({ nama: '', birama: '4/4', langkah: Array(8).fill('bawah') }), null);
  assert.equal(validasiPolaKustom({ nama: 'Kosong', birama: '4/4', langkah: Array(8).fill('diam') }), null);
  const sah = validasiPolaKustom({
    nama: 'Santai 3/4',
    birama: '3/4',
    langkah: ['bawah', 'diam', 'bawah', 'atas', 'mute', 'atas']
  });
  assert.equal(sah?.birama, '3/4');
  assert.equal(sah?.langkah.length, 6);
});

test('integritas chord, nada dasar, pola bawaan, dan sapuan', () => {
  for (const chord of DAFTAR_CHORD) {
    const berbunyi = chord.fret.filter((f) => f >= 0);
    assert.ok(berbunyi.length >= 4, `Chord ${chord.id} minimal 4 senar berbunyi`);
    assert.ok(chord.fret[chord.senarBass] >= 0, `Senar bass ${chord.id} harus berbunyi`);
  }

  for (const preset of NADA_DASAR_PRESET) {
    for (const id of preset.chord) {
      assert.ok(cariChord(id), `Chord ${id} di ${preset.nama} harus ada`);
    }
  }

  for (const pola of POLA_BAWAAN) {
    const target = pola.birama === '3/4' ? 6 : 8;
    assert.equal(pola.langkah.length, target);
    assert.equal(pola.aksen.length, target);
  }

  const bawah = jarakSapuanDetik(100, 'bawah');
  const atas = jarakSapuanDetik(100, 'atas');
  assert.ok(bawah >= 0.009 && bawah <= 0.024);
  assert.ok(atas < bawah);
});

test('pemilihan sample terdekat dan rasio pitch', () => {
  const cocokPas = pilihSampleTerdekat(52, SAMPLE_MIDI_PER_SUARA['akustik-steel']);
  assert.equal(cocokPas.midiSample, 52);
  assert.equal(cocokPas.rasioKecepatan, 1);

  const cocokNaik = pilihSampleTerdekat(53, SAMPLE_MIDI_PER_SUARA['akustik-steel']);
  assert.equal(cocokNaik.midiSample, 52);
  assert.ok(Math.abs(cocokNaik.rasioKecepatan - Math.pow(2, 1 / 12)) < 1e-6);

  const cocokTurun = pilihSampleTerdekat(54, SAMPLE_MIDI_PER_SUARA['akustik-steel']);
  assert.equal(cocokTurun.midiSample, 55);
  assert.ok(Math.abs(cocokTurun.rasioKecepatan - Math.pow(2, -1 / 12)) < 1e-6);

  assert.equal(pilihSampleTerdekat(60, []), null);
  assert.equal(Object.keys(SAMPLE_MIDI_PER_SUARA).length, 3);

  const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  for (const [suara, daftarMidi] of Object.entries(SAMPLE_MIDI_PER_SUARA)) {
    for (const midi of daftarMidi) {
      const berkas = path.join(akar, 'apps/gitarin/public/suara', suara, `${midi}.mp3`);
      assert.ok(fs.existsSync(berkas), `Sample ${suara}/${midi}.mp3 harus ada`);
      assert.ok(fs.statSync(berkas).size > 5000, `Sample ${suara}/${midi}.mp3 tidak boleh kosong`);
    }
  }
});
