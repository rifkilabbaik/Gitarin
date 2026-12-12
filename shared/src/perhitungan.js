export const BATAS_BPM = { min: 40, max: 200, bawaan: 96 };
export const BATAS_CAPO = { min: 0, max: 7, bawaan: 0 };
export const NADA_SENAR_STANDAR = [40, 45, 50, 55, 59, 64];

export const SAMPLE_MIDI_PER_SUARA = {
  'akustik-steel': [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73],
  'akustik-nylon': [40, 44, 47, 50, 52, 55, 57, 61, 64, 68, 71, 74],
  'elektrik-clean': [40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75]
};

export function pilihSampleTerdekat(midiTarget, daftarMidiTersedia) {
  if (!Number.isFinite(Number(midiTarget)) || !Array.isArray(daftarMidiTersedia) || daftarMidiTersedia.length === 0) {
    return null;
  }
  const target = Number(midiTarget);
  let terdekat = daftarMidiTersedia[0];
  let selisihMin = Math.abs(target - terdekat);
  for (let i = 1; i < daftarMidiTersedia.length; i += 1) {
    const selisih = Math.abs(target - daftarMidiTersedia[i]);
    if (selisih < selisihMin) {
      selisihMin = selisih;
      terdekat = daftarMidiTersedia[i];
    }
  }
  return {
    midiSample: terdekat,
    rasioKecepatan: Math.pow(2, (target - terdekat) / 12)
  };
}

const NAMA_NADA = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

export function jepitBpm(nilai) {
  const angka = Number(nilai);
  if (!Number.isFinite(angka)) return BATAS_BPM.bawaan;
  return Math.max(BATAS_BPM.min, Math.min(BATAS_BPM.max, Math.round(angka)));
}

export function jepitCapo(nilai) {
  const angka = Number(nilai);
  if (!Number.isFinite(angka)) return BATAS_CAPO.bawaan;
  return Math.max(BATAS_CAPO.min, Math.min(BATAS_CAPO.max, Math.round(angka)));
}

export function durasiLangkahMs(bpm, langkahPerKetuk = 2) {
  const bpmSah = jepitBpm(bpm);
  const pembagi = Number(langkahPerKetuk);
  if (!Number.isFinite(pembagi) || pembagi <= 0) return null;
  return 60000 / (bpmSah * pembagi);
}

export function durasiLangkahDetik(bpm, langkahPerKetuk = 2) {
  const ms = durasiLangkahMs(bpm, langkahPerKetuk);
  return ms === null ? null : ms / 1000;
}

export function jarakSapuanDetik(bpm, arah = 'bawah') {
  const bpmSah = jepitBpm(bpm);
  const basisMs = Math.max(9, Math.min(24, 1800 / bpmSah));
  const faktor = arah === 'atas' ? 0.8 : 1;
  return (basisMs * faktor) / 1000;
}

export function hitungBpmDariKetukan(daftarWaktuMs) {
  if (!Array.isArray(daftarWaktuMs) || daftarWaktuMs.length < 2) return null;

  const selisih = [];
  for (let i = 1; i < daftarWaktuMs.length; i += 1) {
    const jeda = daftarWaktuMs[i] - daftarWaktuMs[i - 1];
    if (jeda > 0 && jeda <= 2000) {
      selisih.push(jeda);
    }
  }

  if (selisih.length === 0) return null;
  const rataJeda = selisih.reduce((total, nilai) => total + nilai, 0) / selisih.length;
  if (rataJeda <= 0) return null;
  return jepitBpm(60000 / rataJeda);
}

export function frekuensiMidi(midi) {
  const nilai = Number(midi);
  if (!Number.isFinite(nilai)) return null;
  return 440 * Math.pow(2, (nilai - 69) / 12);
}

export function midiSenarChord(fretSenar, capo = 0) {
  if (!Array.isArray(fretSenar) || fretSenar.length !== 6) return [];
  const capoSah = jepitCapo(capo);
  return fretSenar.map((fret, indeks) => {
    if (fret === null || fret === undefined || fret < 0) return null;
    return NADA_SENAR_STANDAR[indeks] + fret + capoSah;
  });
}

export function transposisiNamaNada(namaDasar, capo = 0) {
  const capoSah = jepitCapo(capo);
  const indeks = NAMA_NADA.indexOf(namaDasar);
  if (indeks === -1) return namaDasar;
  return NAMA_NADA[(indeks + capoSah) % 12];
}

export function uraiAngka(teks) {
  if (typeof teks === 'number') {
    return Number.isFinite(teks) ? teks : null;
  }
  if (typeof teks !== 'string') return null;
  const bersih = teks.trim().replace(/\s+/g, '');
  if (!bersih) return null;

  const polaRibuan = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/;
  const polaDesimal = /^-?\d+(,\d+)?$/;
  const polaBiasa = /^-?\d+(\.\d+)?$/;

  let normal = null;
  if (polaRibuan.test(bersih)) {
    normal = bersih.replace(/\./g, '').replace(',', '.');
  } else if (polaDesimal.test(bersih)) {
    normal = bersih.replace(',', '.');
  } else if (polaBiasa.test(bersih)) {
    normal = bersih;
  } else {
    return null;
  }

  const hasil = Number(normal);
  return Number.isFinite(hasil) ? hasil : null;
}

export function formatAngka(nilai) {
  if (typeof nilai !== 'number' || !Number.isFinite(nilai)) return '-';
  return new Intl.NumberFormat('id-ID').format(Math.round(nilai));
}

export function formatBagi(pembilang, penyebut) {
  const a = Number(pembilang);
  const b = Number(penyebut);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return '-';
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(a / b);
}
