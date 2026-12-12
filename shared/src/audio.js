import {
  durasiLangkahDetik,
  frekuensiMidi,
  jarakSapuanDetik,
  midiSenarChord
} from './perhitungan.js';

const PROFIL_SUARA = {
  'akustik-steel': {
    durasiDetik: 2.5,
    posisiPetik: 0.19,
    kecerahan: 0.62,
    redamanDasar: 0.9964,
    penguat: 0.95,
    eqRendahDb: 2.8,
    eqTengahHz: 2700,
    eqTengahDb: 2.2,
    potongAtasHz: 7800
  },
  'akustik-nylon': {
    durasiDetik: 2.2,
    posisiPetik: 0.28,
    kecerahan: 0.34,
    redamanDasar: 0.9946,
    penguat: 1.0,
    eqRendahDb: 3.4,
    eqTengahHz: 1100,
    eqTengahDb: 1.4,
    potongAtasHz: 4600
  },
  'elektrik-clean': {
    durasiDetik: 2.9,
    posisiPetik: 0.24,
    kecerahan: 0.5,
    redamanDasar: 0.9974,
    penguat: 0.9,
    eqRendahDb: -1.5,
    eqTengahHz: 1500,
    eqTengahDb: 2.4,
    potongAtasHz: 5600
  }
};

function buatBufferDawai(ctx, midi, jenisSuara) {
  const profil = PROFIL_SUARA[jenisSuara] || PROFIL_SUARA['akustik-steel'];
  const frekuensi = frekuensiMidi(midi);
  const sr = ctx.sampleRate;
  const panjang = Math.floor(sr * profil.durasiDetik);
  const buffer = ctx.createBuffer(1, panjang, sr);
  const data = buffer.getChannelData(0);

  const periode = sr / frekuensi;
  const ukuranTunda = Math.max(2, Math.floor(periode));
  const fraksi = periode - ukuranTunda;
  const garis = new Float32Array(ukuranTunda + 2);

  let rata = 0;
  let sebelumnya = 0;
  const alfaEksitasi = 0.22 + profil.kecerahan * 0.58;
  for (let i = 0; i < ukuranTunda; i += 1) {
    const acak = Math.random() * 2 - 1;
    sebelumnya = sebelumnya + alfaEksitasi * (acak - sebelumnya);
    garis[i] = sebelumnya;
    rata += garis[i];
  }
  rata /= ukuranTunda;
  for (let i = 0; i < ukuranTunda; i += 1) {
    garis[i] -= rata;
  }

  // Filter sisir posisi petikan agar karakter harmoni senar gitar alami
  const geserPetik = Math.max(1, Math.floor(ukuranTunda * profil.posisiPetik));
  const salinan = new Float32Array(garis);
  for (let i = 0; i < ukuranTunda; i += 1) {
    const j = (i - geserPetik + ukuranTunda) % ukuranTunda;
    garis[i] = salinan[i] - 0.62 * salinan[j];
  }

  const kompensasiTinggi = Math.max(0, (midi - 48) * 0.00009);
  const redaman = Math.min(0.9985, Math.max(0.988, profil.redamanDasar - kompensasiTinggi));
  const campur = 0.48 + (1 - profil.kecerahan) * 0.14;
  const serang = Math.max(1, Math.floor(sr * 0.0028));
  const ekor = Math.floor(sr * 0.035);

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

    data[i] = interpolated * env * profil.penguat;
    baca = berikutnya;
  }

  let puncak = 0.001;
  for (let i = 0; i < Math.min(panjang, Math.floor(sr * 0.25)); i += 1) {
    const abs = Math.abs(data[i]);
    if (abs > puncak) puncak = abs;
  }
  const skala = 0.42 / puncak;
  for (let i = 0; i < panjang; i += 1) {
    data[i] *= skala;
  }

  return buffer;
}

function buatBufferMute(ctx) {
  const sr = ctx.sampleRate;
  const panjang = Math.floor(sr * 0.085);
  const buffer = ctx.createBuffer(1, panjang, sr);
  const data = buffer.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < panjang; i += 1) {
    const t = i / sr;
    const env = Math.exp(-t * 58) * Math.min(1, i / (sr * 0.002));
    const noise = Math.random() * 2 - 1;
    lp = lp + 0.32 * (noise - lp);
    const thump = Math.sin(2 * Math.PI * 165 * t) * Math.exp(-t * 45) * 0.45;
    data[i] = (lp * 0.65 + thump) * env * 0.55;
  }
  return buffer;
}

class MesinGitar {
  constructor() {
    this.ctx = null;
    this.cacheDawai = new Map();
    this.bufferMute = null;
    this.jalurSuara = null;
    this.busAktif = null;
    this.chordBusAktif = null;
    this.sumberAktif = new Set();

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
    return this.ctx;
  }

  bangunRantaiMaster() {
    const ctx = this.ctx;
    const masukan = ctx.createGain();
    masukan.gain.value = 1;

    const eqRendah = ctx.createBiquadFilter();
    eqRendah.type = 'lowshelf';
    eqRendah.frequency.value = 130;

    const eqTengah = ctx.createBiquadFilter();
    eqTengah.type = 'peaking';
    eqTengah.Q.value = 1.1;

    const potongAtas = ctx.createBiquadFilter();
    potongAtas.type = 'lowpass';

    const kering = ctx.createGain();
    kering.gain.value = 0.88;

    // Ruang akustik tipis agar perpindahan chord menyatu bersih tanpa gaung berlebihan
    const tundaKiri = ctx.createDelay(0.1);
    tundaKiri.delayTime.value = 0.023;
    const tundaKanan = ctx.createDelay(0.1);
    tundaKanan.delayTime.value = 0.037;
    const filterRuang = ctx.createBiquadFilter();
    filterRuang.type = 'lowpass';
    filterRuang.frequency.value = 2600;
    const umpanRuang = ctx.createGain();
    umpanRuang.gain.value = 0.16;
    const basah = ctx.createGain();
    basah.gain.value = 0.14;

    const kompresor = ctx.createDynamicsCompressor();
    kompresor.threshold.value = -10;
    kompresor.knee.value = 16;
    kompresor.ratio.value = 3.5;
    kompresor.attack.value = 0.004;
    kompresor.release.value = 0.14;

    const master = ctx.createGain();
    master.gain.value = 0.88;

    masukan.connect(eqRendah);
    eqRendah.connect(eqTengah);
    eqTengah.connect(potongAtas);

    potongAtas.connect(kering);
    kering.connect(kompresor);

    potongAtas.connect(tundaKiri);
    tundaKiri.connect(filterRuang);
    filterRuang.connect(tundaKanan);
    tundaKanan.connect(umpanRuang);
    umpanRuang.connect(tundaKiri);
    filterRuang.connect(basah);
    tundaKanan.connect(basah);
    basah.connect(kompresor);

    kompresor.connect(master);
    master.connect(ctx.destination);

    this.jalurSuara = { masukan, eqRendah, eqTengah, potongAtas, master };
    this.terapkanEqSuara(this.status.suara);
  }

  terapkanEqSuara(jenisSuara) {
    if (!this.jalurSuara || !this.ctx) return;
    const profil = PROFIL_SUARA[jenisSuara] || PROFIL_SUARA['akustik-steel'];
    const t = this.ctx.currentTime;
    this.jalurSuara.eqRendah.gain.setTargetAtTime(profil.eqRendahDb, t, 0.03);
    this.jalurSuara.eqTengah.frequency.setTargetAtTime(profil.eqTengahHz, t, 0.03);
    this.jalurSuara.eqTengah.gain.setTargetAtTime(profil.eqTengahDb, t, 0.03);
    this.jalurSuara.potongAtas.frequency.setTargetAtTime(profil.potongAtasHz, t, 0.03);
  }

  ambilBufferDawai(midi, jenisSuara) {
    const kunci = `${jenisSuara}:${midi}`;
    let buffer = this.cacheDawai.get(kunci);
    if (!buffer) {
      buffer = buatBufferDawai(this.ctx, midi, jenisSuara);
      this.cacheDawai.set(kunci, buffer);
    }
    return buffer;
  }

  redamBusLama(waktuMulai, konstantaDetik = 0.024) {
    if (!this.busAktif || !this.ctx) return;
    const busLama = this.busAktif;
    const daftarSumber = Array.from(busLama.sumber);
    this.busAktif = null;
    this.chordBusAktif = null;

    const waktuAman = Math.max(this.ctx.currentTime, waktuMulai, busLama.waktuMulai || 0);
    busLama.gain.gain.cancelScheduledValues(waktuAman);
    busLama.gain.gain.setTargetAtTime(0.0001, waktuAman, konstantaDetik);

    const waktuHenti = waktuAman + konstantaDetik * 6 + 0.04;
    for (const sumber of daftarSumber) {
      try {
        sumber.stop(waktuHenti);
      } catch {
        // Sumber sudah berhenti secara alami
      }
    }
  }

  buatBusBaru(chordId, waktuMulai) {
    const waktuAman = Math.max(this.ctx.currentTime, waktuMulai);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(1, waktuAman);
    gain.connect(this.jalurSuara.masukan);
    const bus = { gain, sumber: new Set(), waktuMulai: waktuAman };
    this.busAktif = bus;
    this.chordBusAktif = chordId;
    return bus;
  }

  hangatkanChord(daftarChord) {
    if (!this.ctx || !Array.isArray(daftarChord)) return;
    for (const chord of daftarChord) {
      if (!chord) continue;
      const daftarMidi = midiSenarChord(chord.fret, this.status.capo);
      for (const midi of daftarMidi) {
        if (midi !== null) {
          this.ambilBufferDawai(midi, this.status.suara);
        }
      }
    }
  }

  bunyikanSenar(bus, midi, waktu, volume) {
    const sumber = this.ctx.createBufferSource();
    sumber.buffer = this.ambilBufferDawai(midi, this.status.suara);

    const gainSenar = this.ctx.createGain();
    gainSenar.gain.setValueAtTime(volume, waktu);

    sumber.connect(gainSenar);
    gainSenar.connect(bus.gain);

    bus.sumber.add(sumber);
    this.sumberAktif.add(sumber);
    sumber.onended = () => {
      bus.sumber.delete(sumber);
      this.sumberAktif.delete(sumber);
    };
    sumber.start(waktu);
  }

  jadwalkanGenjreng(chord, arah, waktuMulai, aksen = 0.9) {
    const ctx = this.pastikanAudio();
    if (!ctx || !chord) return;

    const waktu = Math.max(ctx.currentTime + 0.005, waktuMulai);

    if (arah === 'mute') {
      this.redamBusLama(waktu, 0.016);
      if (!this.bufferMute) this.bufferMute = buatBufferMute(ctx);
      const sumber = ctx.createBufferSource();
      sumber.buffer = this.bufferMute;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.85 * aksen, waktu);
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

    if (arah.startsWith('petik-')) {
      // Pada petikan, biarkan senar di chord sama saling berdering agar transisi tidak kering
      let bus = this.busAktif;
      if (!bus || this.chordBusAktif !== `${chord.id}:${this.status.capo}`) {
        this.redamBusLama(waktu, 0.02);
        bus = this.buatBusBaru(`${chord.id}:${this.status.capo}`, waktu);
      }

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

      this.bunyikanSenar(bus, target.midi, waktu, 0.56 * aksen);
      return;
    }

    // Crossfade halus untuk genjrengan baru agar bebas klik dan tidak terputus mendadak
    this.redamBusLama(waktu, 0.022);
    const bus = this.buatBusBaru(`${chord.id}:${this.status.capo}`, waktu);

    const urutan = arah === 'atas'
      ? [...senarAktif].slice(-Math.min(5, senarAktif.length)).reverse()
      : senarAktif;

    const jedaSenar = jarakSapuanDetik(this.status.bpm, arah);
    const jumlah = urutan.length;

    urutan.forEach((item, posisi) => {
      const waktuSenar = waktu + posisi * jedaSenar;
      const bobotBass = arah === 'bawah'
        ? 1 - (posisi / Math.max(1, jumlah)) * 0.16
        : 0.88 - (posisi / Math.max(1, jumlah)) * 0.14;
      const vol = (0.36 / Math.sqrt(jumlah / 4)) * aksen * bobotBass;
      this.bunyikanSenar(bus, item.midi, waktuSenar, vol);
    });
  }

  jadwalkanMetronom(waktu, ketukanPertama) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(ketukanPertama ? 1040 : 740, waktu);
    gain.gain.setValueAtTime(0.001, waktu);
    gain.gain.linearRampToValueAtTime(ketukanPertama ? 0.16 : 0.095, waktu + 0.003);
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
    }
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

  genjrengSekali(chord, arah = 'bawah') {
    const ctx = this.pastikanAudio();
    if (!ctx || !chord) return;
    this.jadwalkanGenjreng(chord, arah, ctx.currentTime + 0.008, 0.96);
  }

  mulai(pendengarLangkah, pendengarGantiChord) {
    const ctx = this.pastikanAudio();
    if (!ctx || !this.status.pola || !this.status.chord) return;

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
      this.redamBusLama(this.ctx.currentTime, 0.032);
    }
  }
}

export const mesinGitar = new MesinGitar();
