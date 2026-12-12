import { WARNA_BAWAAN, validasiHex } from './palet.js';
import { BATAS_BPM, BATAS_CAPO, jepitBpm, jepitCapo } from './perhitungan.js';
import { NADA_DASAR_PRESET, buatSlotDariDaftar, cariChord } from './chord.js';
import { PILIHAN_SUARA, POLA_BAWAAN, validasiPolaKustom } from './pola.js';

const KUNCI_TAMPILAN = 'gitarin.tampilan.v1';
const KUNCI_MAIN = 'gitarin.main.v1';
const KUNCI_PRESET = 'gitarin.preset.v1';
const KUNCI_POLA = 'gitarin.pola.v1';

export const TAMPILAN_BAWAAN = {
  tema: 'otomatis',
  warna: WARNA_BAWAAN,
  ukuranTeks: 'sedang',
  tampilFret: true
};

export const PINTASAN_GLOBAL_BAWAAN = {
  putar: 'Space',
  genjreng: 'Enter',
  capoNaik: ']',
  capoTurun: '['
};

export const SETELAN_MAIN_BAWAAN = {
  bpm: BATAS_BPM.bawaan,
  capo: BATAS_CAPO.bawaan,
  polaId: POLA_BAWAAN[0].id,
  suara: PILIHAN_SUARA[0].id,
  modePindah: 'langsung',
  metronom: false,
  namaSetAktif: NADA_DASAR_PRESET[0].nama,
  slotChord: buatSlotDariDaftar(NADA_DASAR_PRESET[0].chord),
  pintasanGlobal: { ...PINTASAN_GLOBAL_BAWAAN }
};

function ambilStorage(storage) {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function bacaJson(kunci, storage) {
  const s = ambilStorage(storage);
  if (!s) return null;
  try {
    const mentah = s.getItem(kunci);
    return mentah ? JSON.parse(mentah) : null;
  } catch {
    return null;
  }
}

function tulisJson(kunci, nilai, storage) {
  const s = ambilStorage(storage);
  if (!s) return false;
  try {
    s.setItem(kunci, JSON.stringify(nilai));
    return true;
  } catch {
    return false;
  }
}

export function normalisasiTombol(tombol) {
  if (typeof tombol !== 'string') return '';
  const bersih = tombol.trim();
  if (!bersih) return '';
  if (bersih === ' ' || bersih.toLowerCase() === 'space') return 'Space';
  if (bersih.toLowerCase() === 'enter') return 'Enter';
  if (bersih.length === 1) return bersih.toUpperCase();
  return bersih.slice(0, 12);
}

export function validasiSlotChord(daftar) {
  if (!Array.isArray(daftar)) return buatSlotDariDaftar(NADA_DASAR_PRESET[0].chord);
  const hasil = [];
  const sudahAda = new Set();
  const tombolTerpakai = new Set();

  for (const item of daftar) {
    if (!item || typeof item !== 'object') continue;
    if (!cariChord(item.chordId) || sudahAda.has(item.chordId)) continue;
    let tombol = normalisasiTombol(item.tombol || '');
    if (tombol && tombolTerpakai.has(tombol)) {
      tombol = '';
    }
    if (tombol) tombolTerpakai.add(tombol);
    sudahAda.add(item.chordId);
    hasil.push({ chordId: item.chordId, tombol });
    if (hasil.length >= 16) break;
  }

  return hasil.length > 0 ? hasil : buatSlotDariDaftar(NADA_DASAR_PRESET[0].chord);
}

export function muatTampilan(storage) {
  const data = bacaJson(KUNCI_TAMPILAN, storage);
  if (!data || typeof data !== 'object') return { ...TAMPILAN_BAWAAN };
  return {
    tema: ['terang', 'gelap', 'otomatis'].includes(data.tema) ? data.tema : TAMPILAN_BAWAAN.tema,
    warna: validasiHex(data.warna) || WARNA_BAWAAN,
    ukuranTeks: ['kecil', 'sedang', 'besar'].includes(data.ukuranTeks) ? data.ukuranTeks : TAMPILAN_BAWAAN.ukuranTeks,
    tampilFret: typeof data.tampilFret === 'boolean' ? data.tampilFret : TAMPILAN_BAWAAN.tampilFret
  };
}

export function simpanTampilan(tampilan, storage) {
  const sah = {
    tema: ['terang', 'gelap', 'otomatis'].includes(tampilan?.tema) ? tampilan.tema : TAMPILAN_BAWAAN.tema,
    warna: validasiHex(tampilan?.warna) || WARNA_BAWAAN,
    ukuranTeks: ['kecil', 'sedang', 'besar'].includes(tampilan?.ukuranTeks) ? tampilan.ukuranTeks : TAMPILAN_BAWAAN.ukuranTeks,
    tampilFret: typeof tampilan?.tampilFret === 'boolean' ? tampilan.tampilFret : TAMPILAN_BAWAAN.tampilFret
  };
  const ok = tulisJson(KUNCI_TAMPILAN, sah, storage);
  return { ok, data: sah };
}

export function muatSetelanMain(storage) {
  const data = bacaJson(KUNCI_MAIN, storage);
  if (!data || typeof data !== 'object') {
    return {
      ...SETELAN_MAIN_BAWAAN,
      slotChord: buatSlotDariDaftar(NADA_DASAR_PRESET[0].chord),
      pintasanGlobal: { ...PINTASAN_GLOBAL_BAWAAN }
    };
  }
  const suaraSah = PILIHAN_SUARA.some((s) => s.id === data.suara) ? data.suara : SETELAN_MAIN_BAWAAN.suara;
  const pg = data.pintasanGlobal && typeof data.pintasanGlobal === 'object' ? data.pintasanGlobal : {};
  return {
    bpm: jepitBpm(data.bpm),
    capo: jepitCapo(data.capo),
    polaId: typeof data.polaId === 'string' && data.polaId.trim() ? data.polaId.trim() : POLA_BAWAAN[0].id,
    suara: suaraSah,
    modePindah: data.modePindah === 'awal-bar' ? 'awal-bar' : 'langsung',
    metronom: Boolean(data.metronom),
    namaSetAktif: typeof data.namaSetAktif === 'string' && data.namaSetAktif.trim()
      ? data.namaSetAktif.trim().slice(0, 60)
      : SETELAN_MAIN_BAWAAN.namaSetAktif,
    slotChord: validasiSlotChord(data.slotChord),
    pintasanGlobal: {
      putar: normalisasiTombol(pg.putar) || PINTASAN_GLOBAL_BAWAAN.putar,
      genjreng: normalisasiTombol(pg.genjreng) || PINTASAN_GLOBAL_BAWAAN.genjreng,
      capoNaik: normalisasiTombol(pg.capoNaik) || PINTASAN_GLOBAL_BAWAAN.capoNaik,
      capoTurun: normalisasiTombol(pg.capoTurun) || PINTASAN_GLOBAL_BAWAAN.capoTurun
    }
  };
}

export function simpanSetelanMain(setelan, storage) {
  const suaraSah = PILIHAN_SUARA.some((s) => s.id === setelan?.suara) ? setelan.suara : SETELAN_MAIN_BAWAAN.suara;
  const pg = setelan?.pintasanGlobal || {};
  const sah = {
    bpm: jepitBpm(setelan?.bpm),
    capo: jepitCapo(setelan?.capo),
    polaId: typeof setelan?.polaId === 'string' && setelan.polaId.trim() ? setelan.polaId.trim() : POLA_BAWAAN[0].id,
    suara: suaraSah,
    modePindah: setelan?.modePindah === 'awal-bar' ? 'awal-bar' : 'langsung',
    metronom: Boolean(setelan?.metronom),
    namaSetAktif: typeof setelan?.namaSetAktif === 'string' && setelan.namaSetAktif.trim()
      ? setelan.namaSetAktif.trim().slice(0, 60)
      : SETELAN_MAIN_BAWAAN.namaSetAktif,
    slotChord: validasiSlotChord(setelan?.slotChord),
    pintasanGlobal: {
      putar: normalisasiTombol(pg.putar) || PINTASAN_GLOBAL_BAWAAN.putar,
      genjreng: normalisasiTombol(pg.genjreng) || PINTASAN_GLOBAL_BAWAAN.genjreng,
      capoNaik: normalisasiTombol(pg.capoNaik) || PINTASAN_GLOBAL_BAWAAN.capoNaik,
      capoTurun: normalisasiTombol(pg.capoTurun) || PINTASAN_GLOBAL_BAWAAN.capoTurun
    }
  };
  const ok = tulisJson(KUNCI_MAIN, sah, storage);
  return { ok, data: sah };
}

export function muatPreset(storage) {
  const data = bacaJson(KUNCI_PRESET, storage);
  if (!Array.isArray(data)) return [];
  const hasil = [];
  const idTerpakai = new Set();

  for (const item of data) {
    if (!item || typeof item !== 'object') continue;
    const nama = String(item.nama || '').trim().slice(0, 60);
    const id = String(item.id || '').trim();
    if (!nama || !id || idTerpakai.has(id)) continue;
    idTerpakai.add(id);
    hasil.push({
      id,
      nama,
      slotChord: validasiSlotChord(item.slotChord)
    });
    if (hasil.length >= 30) break;
  }
  return hasil;
}

export function simpanPreset(daftarPreset, storage) {
  const bersih = [];
  const namaTerpakai = new Set();
  for (const item of Array.isArray(daftarPreset) ? daftarPreset : []) {
    if (!item || typeof item !== 'object') continue;
    const nama = String(item.nama || '').trim().slice(0, 60);
    const kunciNama = nama.toLowerCase();
    if (!nama || namaTerpakai.has(kunciNama)) continue;
    namaTerpakai.add(kunciNama);
    bersih.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `preset-${Date.now()}-${bersih.length}`,
      nama,
      slotChord: validasiSlotChord(item.slotChord)
    });
    if (bersih.length >= 30) break;
  }
  const ok = tulisJson(KUNCI_PRESET, bersih, storage);
  return { ok, data: bersih };
}

export function muatPolaKustom(storage) {
  const data = bacaJson(KUNCI_POLA, storage);
  if (!Array.isArray(data)) return [];
  const hasil = [];
  const idTerpakai = new Set();
  for (const item of data) {
    const sah = validasiPolaKustom(item);
    if (!sah || idTerpakai.has(sah.id)) continue;
    idTerpakai.add(sah.id);
    hasil.push(sah);
    if (hasil.length >= 20) break;
  }
  return hasil;
}

export function simpanPolaKustom(daftarPola, storage) {
  const bersih = [];
  const namaTerpakai = new Set();
  for (const item of Array.isArray(daftarPola) ? daftarPola : []) {
    const sah = validasiPolaKustom(item);
    if (!sah) continue;
    const kunciNama = sah.nama.toLowerCase();
    if (namaTerpakai.has(kunciNama)) continue;
    namaTerpakai.add(kunciNama);
    bersih.push(sah);
    if (bersih.length >= 20) break;
  }
  const ok = tulisJson(KUNCI_POLA, bersih, storage);
  return { ok, data: bersih };
}

export function resetSemuaDataLokal(storage) {
  const s = ambilStorage(storage);
  if (!s) return false;
  try {
    s.removeItem(KUNCI_TAMPILAN);
    s.removeItem(KUNCI_MAIN);
    s.removeItem(KUNCI_PRESET);
    s.removeItem(KUNCI_POLA);
    return true;
  } catch {
    return false;
  }
}
