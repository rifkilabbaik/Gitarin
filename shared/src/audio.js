import {
  SAMPLE_MIDI_PER_SUARA,
  durasiLangkahDetik,
  frekuensiMidi,
  jarakSapuanDetik,
  midiSenarChord,
  pilihSampleTerdekat
} from './perhitungan.js';

const PROFIL_EQ = {
  'akustik-steel': {
    potongBawahHz: 85,
    midRendahHz: 240,
    midRendahDb: -2.0,
    cerahHz: 3400,
    cerahDb: 2.6,
    penguat: 1.05
  },
  'akustik-nylon': {
    potongBawahHz: 80,
    midRendahHz: 220,
    midRendahDb: -1.2,
    cerahHz: 2900,
    cerahDb: 1.4,
    penguat: 1.1
  },
  'elektrik-clean': {
    potongBawahHz: 90,
    midRendahHz: 260,
    midRendahDb: -1.5,
    cerahHz: 3100,
    cerahDb: 2.4,
    penguat: 0.96
  }
};

function ambilBasisUrl() {
  const basis = import.meta?.env?.BASE_URL || '/';
  return basis.endsWith('/') ? basis : `${basis}/`;
}

function cariOffsetAwal(buffer) {
  const data = buffer.getChannelData(0);
  const sr = buffer.sampleRate;
  const batasCari = Math.min(data.length, Math.floor(sr * 0.25));
  for (let i = 0; i < batasCari; i += 1) {
    if (Math.abs(data[i]) > 0.008) {
      return Math.max(0, (i - Math.floor(sr * 0.0015)) / sr);
    }
  }
  return 0;
}

function buatBufferCadanganCerah(ctx, midi, jenisSuara) {
  const frekuensi = frekuensiMidi(midi);
  const sr = ctx.sampleRate;
  const durasi = 4.6;
  const panjang = Math.floor(sr * durasi);
  const buffer = ctx.createBuffer(1, panjang, sr);
  const data = buffer.getChannelData(0);

  const periode = sr / frekuensi;
  const ukuranTunda = Math.max(2, Math.floor(periode));
  const fraksi = periode - ukuranTunda;
  const garis = new Float32Array(ukuranTunda + 2);

  let rata = 0;
  for (let i = 0; i < ukuranTunda; i += 1) {
    garis[i] = Math.random() * 2 - 1;
    rata += garis[i];
  }
  rata /= ukuranTunda;
  for (let i = 0; i < ukuranTunda; i += 1) {
    garis[i] -= rata;
  }

  const geserPetik = Math.max(1, Math.floor(ukuranTunda * 0.16));
  const salinan = new Float32Array(garis);
  for (let i = 0; i < ukuranTunda; i += 1) {
    const j = (i - geserPetik + ukuranTunda) % ukuranTunda;
    garis[i] = salinan[i] - 0.55 * salinan[j];
  }

  // Hitung redaman berbasis durasi target agar senar tinggi dan bass sama-sama panjang
  const targetT60 = jenisSuara === 'akustik-nylon' ? 4.2 : 5.2;
  const redaman = Math.min(0.9994, Math.pow(10, -3 / (targetT60 * frekuensi)));
  const campur = jenisSuara === 'akustik-nylon' ? 0.24 : 0.12;
  const serang = Math.max(1, Math.floor(sr * 0.002));
  const ekor = Math.floor(sr * 0.08);

  let baca = 0;
  let nilaiAkhir = 0;
  for (let i = 0; i < panjang; i += 1) {
    const berikutnya = (baca + 1) % ukuranTunda;
    const interpolated = garis[baca] * (1 - fraksi) + garis[berikutnya] * fraksi;
    const halus = (1 - campur) * interpolated + campur * nilaiAkhir;
    nilaiAkhir = halus;
    garis[baca] = halus * redaman;

    let env = 1;
    if (i < serang) env = i / serang;
    else if (i > panjang - ekor) env = (panjang - i) / ekor;

    data[i] = interpolated * env;
    baca = berikutnya;
  }

  let puncak = 0.001;
  for (let i = 0; i < Math.min(panjang, Math.floor(sr * 0.2)); i += 1) {
    const abs = Math.abs(data[i]);
    if (abs > puncak) puncak = abs;
  }
  const skala = 0.45 / puncak;
  for (let i = 0; i < panjang; i += 1) {
    data[i] *= skala;
  }

  return { buffer, offsetAwal: 0 };
}

function buatBufferMute(ctx) {
  const sr = ctx.sampleRate;
  const panjang = Math.floor(sr * 0.09);
  const buffer = ctx.createBuffer(1, panjang, sr);
  const data = buffer.getChannelData(0);

  let hp = 0;
  let prev = 0;
  for (let i = 0; i < panjang; i += 1) {
    const t = i / sr;
    const env = Math.exp(-t * 52) * Math.min(1, i / (sr * 0.0018));
    const noise = Math.random() * 2 - 1;
    hp = 0.72 * (hp + noise - prev);
    prev = noise;
    const klik = Math.sin(2 * Math.PI * 1250 * t) * Math.exp(-t * 90) * 0.28;
    const bodi = Math.sin(2 * Math.PI * 210 * t) * Math.exp(-t * 42) * 0.32;
    data[i] = (hp * 0.65 + klik + bodi) * env * 0.58;
  }
  return buffer;
}

class MesinGitar {
  constructor() {
    this.ctx = null;
    this.cacheMentah = new Map();
    this.cacheSample = new Map();
    this.cacheCadangan = new Map();
    this.janjiMuat = new Map();
    this.janjiDekode = new Map();
    this.bufferMute = null;
    this.jalurSuara = null;
    this.lapisanAktif = [];

    this.sedangBerjalan = false;
    this.timerJadwal = null;
    this.waktuLangkahBerikutnya = 0;
    this.indeksLangkah = 0;

    this.status = {
      chord: null,
      chordAntre: null,
      pola: null,
      bpm: 96,
      capo: 0,
      suara: 'akustik-steel',
      modePindah: 'langsung',
      metronom: false
    };

    this.pendengarLangkah = null;
    this.pendengarGantiChord = null;
    this.antreanVisual = [];
    this.rafId = null;
    this.tiketMulai = 0;
  }

  pastikanAudio() {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    if (!this.ctx) {
      this.ctx = new Ctx();
      this.bangunRantaiMaster();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.dekodeSuaraTersimpan(this.status.suara);
    return this.ctx;
  }

  bangunRantaiMaster() {
    const ctx = this.ctx;
    const masukan = ctx.createGain();
    masukan.gain.value = 1;

    const potongBawah = ctx.createBiquadFilter();
    potongBawah.type = 'highpass';
    potongBawah.Q.value = 0.7;

    const eqMidRendah = ctx.createBiquadFilter();
    eqMidRendah.type = 'peaking';
    eqMidRendah.Q.value = 1.1;

    const eqCerah = ctx.createBiquadFilter();
    eqCerah.type = 'highshelf';

    const penguatSuara = ctx.createGain();
    penguatSuara.gain.value = 1;

    const kering = ctx.createGain();
    kering.gain.value = 0.9;

    const tundaKiri = ctx.createDelay(0.1);
    tundaKiri.delayTime.value = 0.024;
    const tundaKanan = ctx.createDelay(0.1);
    tundaKanan.delayTime.value = 0.039;
    const filterRuang = ctx.createBiquadFilter();
    filterRuang.type = 'lowpass';
    filterRuang.frequency.value = 4200;
    const umpanRuang = ctx.createGain();
    umpanRuang.gain.value = 0.14;
    const basah = ctx.createGain();
    basah.gain.value = 0.11;

    const kompresor = ctx.createDynamicsCompressor();
    kompresor.threshold.value = -8;
    kompresor.knee.value = 14;
    kompresor.ratio.value = 3;
    kompresor.attack.value = 0.006;
    kompresor.release.value = 0.16;

    const master = ctx.createGain();
    master.gain.value = 0.96;

    masukan.connect(potongBawah);
    potongBawah.connect(eqMidRendah);
    eqMidRendah.connect(eqCerah);
    eqCerah.connect(penguatSuara);

    penguatSuara.connect(kering);
    kering.connect(kompresor);

    penguatSuara.connect(tundaKiri);
    tundaKiri.connect(filterRuang);
    filterRuang.connect(tundaKanan);
    tundaKanan.connect(umpanRuang);
    umpanRuang.connect(tundaKiri);
    filterRuang.connect(basah);
    tundaKanan.connect(basah);
    basah.connect(kompresor);

    kompresor.connect(master);
    master.connect(ctx.destination);

    this.jalurSuara = { masukan, potongBawah, eqMidRendah, eqCerah, penguatSuara, master };
    this.terapkanEqSuara(this.status.suara);
  }

  terapkanEqSuara(jenisSuara) {
    if (!this.jalurSuara || !this.ctx) return;
    const profil = PROFIL_EQ[jenisSuara] || PROFIL_EQ['akustik-steel'];
    const t = this.ctx.currentTime;
    this.jalurSuara.potongBawah.frequency.setTargetAtTime(profil.potongBawahHz, t, 0.025);
    this.jalurSuara.eqMidRendah.frequency.setTargetAtTime(profil.midRendahHz, t, 0.025);
    this.jalurSuara.eqMidRendah.gain.setTargetAtTime(profil.midRendahDb, t, 0.025);
    this.jalurSuara.eqCerah.frequency.setTargetAtTime(profil.cerahHz, t, 0.025);
    this.jalurSuara.eqCerah.gain.setTargetAtTime(profil.cerahDb, t, 0.025);
    this.jalurSuara.penguatSuara.gain.setTargetAtTime(profil.penguat, t, 0.025);
  }

  async siapkanSuara(jenisSuara) {
    const daftarMidi = SAMPLE_MIDI_PER_SUARA[jenisSuara];
    if (!daftarMidi || typeof fetch === 'undefined') return;
    if (this.janjiMuat.has(jenisSuara)) return this.janjiMuat.get(jenisSuara);

    const basis = ambilBasisUrl();
    const tugas = Promise.all(
      daftarMidi.map(async (midi) => {
        const kunci = `${jenisSuara}:${midi}`;
        if (this.cacheSample.has(kunci) || this.cacheMentah.has(kunci)) return;
        try {
          const res = await fetch(`${basis}suara/${jenisSuara}/${midi}.mp3`);
          if (!res.ok) return;
          const arrayBuf = await res.arrayBuffer();
          this.cacheMentah.set(kunci, arrayBuf);
          if (this.ctx) {
            await this.dekodeSatu(kunci);
          }
        } catch {
          // Gunakan cadangan bila jaringan gagal saat offline sebelum cache penuh
        }
      })
    );

    this.janjiMuat.set(jenisSuara, tugas);
    return tugas;
  }

  dekodeSatu(kunci) {
    if (!this.ctx || this.cacheSample.has(kunci)) return Promise.resolve();
    if (this.janjiDekode.has(kunci)) return this.janjiDekode.get(kunci);
    const mentah = this.cacheMentah.get(kunci);
    if (!mentah) return Promise.resolve();

    const tugas = (async () => {
      try {
        const salinan = mentah.slice(0);
        const buffer = await this.ctx.decodeAudioData(salinan);
        this.cacheSample.set(kunci, {
          buffer,
          offsetAwal: cariOffsetAwal(buffer)
        });
        this.cacheMentah.delete(kunci);
      } catch {
        // Abaikan bila berkas rusak
      } finally {
        this.janjiDekode.delete(kunci);
      }
    })();

    this.janjiDekode.set(kunci, tugas);
    return tugas;
  }

  async dekodeSuaraTersimpan(jenisSuara) {
    if (!this.ctx) return;
    const daftarMidi = SAMPLE_MIDI_PER_SUARA[jenisSuara] || [];
    const janji = [];
    for (const midi of daftarMidi) {
      const kunci = `${jenisSuara}:${midi}`;
      if (this.cacheMentah.has(kunci) && !this.cacheSample.has(kunci)) {
        janji.push(this.dekodeSatu(kunci));
      }
    }
    if (janji.length > 0) {
      await Promise.all(janji);
    }
  }

  suaraSudahSiap(jenisSuara) {
    const daftarMidi = SAMPLE_MIDI_PER_SUARA[jenisSuara] || [];
    return daftarMidi.length > 0 && daftarMidi.every((m) => this.cacheSample.has(`${jenisSuara}:${m}`));
  }

  async pastikanSampleSiap(jenisSuara) {
    if (this.suaraSudahSiap(jenisSuara)) return;
    await this.siapkanSuara(jenisSuara);
    await this.dekodeSuaraTersimpan(jenisSuara);
  }

  ambilSampleNada(midiTarget, jenisSuara) {
    const daftarMidi = SAMPLE_MIDI_PER_SUARA[jenisSuara] || SAMPLE_MIDI_PER_SUARA['akustik-steel'];
    const cocok = pilihSampleTerdekat(midiTarget, daftarMidi);
    if (cocok) {
      const kunci = `${jenisSuara}:${cocok.midiSample}`;
      const sample = this.cacheSample.get(kunci);
      if (sample) {
        return {
          buffer: sample.buffer,
          offsetAwal: sample.offsetAwal,
          rasioKecepatan: cocok.rasioKecepatan
        };
      }
    }

    const kunciCadangan = `${jenisSuara}:${midiTarget}`;
    let cadangan = this.cacheCadangan.get(kunciCadangan);
    if (!cadangan) {
      cadangan = buatBufferCadanganCerah(this.ctx, midiTarget, jenisSuara);
      this.cacheCadangan.set(kunciCadangan, cadangan);
    }
    return {
      buffer: cadangan.buffer,
      offsetAwal: cadangan.offsetAwal,
      rasioKecepatan: 1
    };
  }

  bersihkanLapisanSelesai() {
    this.lapisanAktif = this.lapisanAktif.filter((l) => l.sumber.size > 0);
  }

  redamLapisan(lapisan, waktuMulai, konstantaDetik = 0.036) {
    if (!lapisan || lapisan.sedangRedam || !this.ctx) return;
    lapisan.sedangRedam = true;
    const waktuAman = Math.max(this.ctx.currentTime, waktuMulai, lapisan.waktuMulai || 0);
    lapisan.gain.gain.cancelScheduledValues(waktuAman);
    lapisan.gain.gain.setTargetAtTime(0.0001, waktuAman, konstantaDetik);

    const waktuHenti = waktuAman + konstantaDetik * 6 + 0.06;
    for (const sumber of Array.from(lapisan.sumber)) {
      try {
        sumber.stop(waktuHenti);
      } catch {
        // Sumber sudah berhenti
      }
    }
  }

  redamSemuaLapisan(waktuMulai, konstantaDetik = 0.036) {
    const daftar = this.lapisanAktif;
    this.lapisanAktif = [];
    for (const lapisan of daftar) {
      this.redamLapisan(lapisan, waktuMulai, konstantaDetik);
    }
  }

  kelolaLapisanSaatGenjreng(chordKunci, waktuMulai, adalahPetikan) {
    this.bersihkanLapisanSelesai();

    const sisaSama = [];
    for (const lapisan of this.lapisanAktif) {
      if (lapisan.chordKunci !== chordKunci) {
        // Pindah ke chord berbeda: redam chord lama secara halus agar transisi bersih
        this.redamLapisan(lapisan, waktuMulai, 0.036);
      } else {
        sisaSama.push(lapisan);
      }
    }
    this.lapisanAktif = sisaSama;

    if (adalahPetikan && this.lapisanAktif.length > 0) {
      return this.lapisanAktif[this.lapisanAktif.length - 1];
    }

    // Pada chord yang sama, biarkan dering lama menyatu sambil menurunkannya sedikit agar tetap jernih
    const waktuAman = Math.max(this.ctx.currentTime, waktuMulai);
    for (const lapisan of this.lapisanAktif) {
      const target = Math.max(0.28, (lapisan.level || 1) * 0.68);
      lapisan.level = target;
      lapisan.gain.gain.setTargetAtTime(target, waktuAman, 0.045);
    }

    while (this.lapisanAktif.length >= 3) {
      const tertua = this.lapisanAktif.shift();
      this.redamLapisan(tertua, waktuMulai, 0.045);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(1, waktuAman);
    gain.connect(this.jalurSuara.masukan);
    const baru = {
      chordKunci,
      gain,
      sumber: new Set(),
      waktuMulai: waktuAman,
      level: 1,
      sedangRedam: false
    };
    this.lapisanAktif.push(baru);
    return baru;
  }

  bunyikanSenar(lapisan, midi, waktu, volume) {
    const sample = this.ambilSampleNada(midi, this.status.suara);
    const sumber = this.ctx.createBufferSource();
    sumber.buffer = sample.buffer;
    sumber.playbackRate.setValueAtTime(sample.rasioKecepatan, waktu);

    const durasiTersedia = Math.max(0.5, (sample.buffer.duration - sample.offsetAwal) / sample.rasioKecepatan);
    const durasiMain = Math.min(5.2, durasiTersedia);

    const gainSenar = this.ctx.createGain();
    gainSenar.gain.setValueAtTime(0.0001, waktu);
    gainSenar.gain.linearRampToValueAtTime(volume, waktu + 0.004);
    if (durasiMain > 0.35) {
      gainSenar.gain.setValueAtTime(volume, waktu + durasiMain - 0.25);
      gainSenar.gain.exponentialRampToValueAtTime(0.0001, waktu + durasiMain);
    }

    sumber.connect(gainSenar);
    gainSenar.connect(lapisan.gain);

    lapisan.sumber.add(sumber);
    sumber.onended = () => {
      lapisan.sumber.delete(sumber);
    };
    sumber.start(waktu, sample.offsetAwal);
    sumber.stop(waktu + durasiMain + 0.02);
  }

  jadwalkanGenjreng(chord, arah, waktuMulai, aksen = 0.92) {
    const ctx = this.pastikanAudio();
    if (!ctx || !chord) return;

    const waktu = Math.max(ctx.currentTime + 0.005, waktuMulai);

    if (arah === 'mute') {
      this.redamSemuaLapisan(waktu, 0.014);
      if (!this.bufferMute) this.bufferMute = buatBufferMute(ctx);
      const sumber = ctx.createBufferSource();
      sumber.buffer = this.bufferMute;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.9 * aksen, waktu);
      sumber.connect(gain);
      gain.connect(this.jalurSuara.masukan);
      sumber.start(waktu);
      return;
    }

    const nadaSenar = midiSenarChord(chord.fret, this.status.capo);
    const senarAktif = nadaSenar
      .map((midi, indeks) => ({ midi, indeks }))
      .filter((item) => item.midi !== null);

    if (senarAktif.length === 0) return;

    const chordKunci = `${chord.id}:${this.status.capo}:${this.status.suara}`;
    const adalahPetikan = arah.startsWith('petik-');
    const lapisan = this.kelolaLapisanSaatGenjreng(chordKunci, waktu, adalahPetikan);

    if (adalahPetikan) {
      let target = senarAktif[0];
      if (arah === 'petik-bass') {
        target = senarAktif.find((s) => s.indeks === chord.senarBass) || senarAktif[0];
      } else if (arah === 'petik-3') {
        target = senarAktif.find((s) => s.indeks === 3) || senarAktif[Math.max(0, senarAktif.length - 3)];
      } else if (arah === 'petik-2') {
        target = senarAktif.find((s) => s.indeks === 4) || senarAktif[Math.max(0, senarAktif.length - 2)];
      } else if (arah === 'petik-1') {
        target = senarAktif.find((s) => s.indeks === 5) || senarAktif[senarAktif.length - 1];
      }
      this.bunyikanSenar(lapisan, target.midi, waktu, 0.72 * aksen);
      return;
    }

    const urutan = arah === 'atas'
      ? [...senarAktif].slice(-Math.min(5, senarAktif.length)).reverse()
      : senarAktif;

    const jedaSenar = jarakSapuanDetik(this.status.bpm, arah);
    const jumlah = urutan.length;

    urutan.forEach((item, posisi) => {
      const waktuSenar = waktu + posisi * jedaSenar;
      const bobot = arah === 'bawah'
        ? 0.96 - (posisi / Math.max(1, jumlah)) * 0.1
        : 0.88 - (posisi / Math.max(1, jumlah)) * 0.12;
      const vol = (0.48 / Math.sqrt(jumlah / 4)) * aksen * bobot;
      this.bunyikanSenar(lapisan, item.midi, waktuSenar, vol);
    });
  }

  jadwalkanMetronom(waktu, ketukanPertama) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(ketukanPertama ? 1040 : 740, waktu);
    gain.gain.setValueAtTime(0.001, waktu);
    gain.gain.linearRampToValueAtTime(ketukanPertama ? 0.15 : 0.09, waktu + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, waktu + 0.036);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(waktu);
    osc.stop(waktu + 0.04);
  }

  perbaruiStatus(bagian) {
    const suaraBerubah = bagian.suara && bagian.suara !== this.status.suara;
    Object.assign(this.status, bagian);
    if (suaraBerubah) {
      this.terapkanEqSuara(this.status.suara);
      this.siapkanSuara(this.status.suara);
    }
  }

  hangatkanChord() {
    this.siapkanSuara(this.status.suara);
  }

  pilihChord(chord) {
    if (!chord) return;
    if (this.sedangBerjalan && this.status.modePindah === 'awal-bar') {
      this.status.chordAntre = chord;
      return;
    }
    this.status.chord = chord;
    this.status.chordAntre = null;
  }

  async genjrengSekali(chord, arah = 'bawah') {
    const ctx = this.pastikanAudio();
    if (!ctx || !chord) return;
    const suaraTarget = this.status.suara;
    if (!this.suaraSudahSiap(suaraTarget)) {
      await this.pastikanSampleSiap(suaraTarget);
    }
    this.jadwalkanGenjreng(chord, arah, ctx.currentTime + 0.008, 0.98);
  }

  async mulai(pendengarLangkah, pendengarGantiChord) {
    const ctx = this.pastikanAudio();
    if (!ctx || !this.status.pola || !this.status.chord) return;

    const tiket = ++this.tiketMulai;
    const suaraTarget = this.status.suara;
    if (!this.suaraSudahSiap(suaraTarget)) {
      await this.pastikanSampleSiap(suaraTarget);
      if (tiket !== this.tiketMulai) return;
    }

    this.berhenti(false);
    this.pendengarLangkah = pendengarLangkah;
    this.pendengarGantiChord = pendengarGantiChord;
    this.sedangBerjalan = true;
    this.indeksLangkah = 0;
    this.waktuLangkahBerikutnya = ctx.currentTime + 0.03;
    this.antreanVisual = [];

    this.timerJadwal = window.setInterval(() => this.prosesJadwal(), 20);
    this.prosesJadwal();
    this.mulaiLoopVisual();
  }

  prosesJadwal() {
    if (!this.sedangBerjalan || !this.ctx || !this.status.pola) return;

    const batas = this.ctx.currentTime + 0.085;
    while (this.waktuLangkahBerikutnya < batas) {
      const pola = this.status.pola;
      const panjang = pola.langkah.length;
      const indeks = this.indeksLangkah % panjang;

      if (indeks === 0 && this.status.chordAntre) {
        this.status.chord = this.status.chordAntre;
        this.status.chordAntre = null;
        if (this.pendengarGantiChord) {
          const chordBaru = this.status.chord;
          const waktuTarget = this.waktuLangkahBerikutnya;
          this.antreanVisual.push({ waktu: waktuTarget, indeks, chordBaru });
        }
      } else {
        this.antreanVisual.push({ waktu: this.waktuLangkahBerikutnya, indeks, chordBaru: null });
      }

      const aksi = pola.langkah[indeks];
      const aksen = Array.isArray(pola.aksen) ? pola.aksen[indeks] ?? 0.85 : 0.85;

      if (this.status.metronom && indeks % pola.langkahPerKetuk === 0) {
        this.jadwalkanMetronom(this.waktuLangkahBerikutnya, indeks === 0);
      }

      if (aksi && aksi !== 'diam' && this.status.chord) {
        this.jadwalkanGenjreng(this.status.chord, aksi, this.waktuLangkahBerikutnya, aksen);
      }

      const durasi = durasiLangkahDetik(this.status.bpm, pola.langkahPerKetuk) || 0.3;
      this.waktuLangkahBerikutnya += durasi;
      this.indeksLangkah = (indeks + 1) % panjang;
    }
  }

  mulaiLoopVisual() {
    const pantau = () => {
      if (!this.sedangBerjalan || !this.ctx) return;
      const sekarang = this.ctx.currentTime;
      while (this.antreanVisual.length > 0 && this.antreanVisual[0].waktu <= sekarang + 0.012) {
        const item = this.antreanVisual.shift();
        if (item.chordBaru && this.pendengarGantiChord) {
          this.pendengarGantiChord(item.chordBaru);
        }
        if (this.pendengarLangkah) {
          this.pendengarLangkah(item.indeks);
        }
      }
      this.rafId = window.requestAnimationFrame(pantau);
    };
    this.rafId = window.requestAnimationFrame(pantau);
  }

  berhenti(redamSuara = true) {
    this.tiketMulai += 1;
    this.sedangBerjalan = false;
    if (this.timerJadwal) {
      window.clearInterval(this.timerJadwal);
      this.timerJadwal = null;
    }
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.antreanVisual = [];
    this.status.chordAntre = null;
    if (redamSuara && this.ctx) {
      // Saat berhenti, biarkan dering meredup perlahan agar tidak terputus kasar
      this.redamSemuaLapisan(this.ctx.currentTime, 0.08);
    }
  }
}

export const mesinGitar = new MesinGitar();
