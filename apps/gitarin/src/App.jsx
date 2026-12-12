import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mesinGitar } from '@shared/audio.js';
import { cariChord } from '@shared/chord.js';
import { terapkanTampilan } from '@shared/palet.js';
import { BATAS_CAPO, hitungBpmDariKetukan, jepitBpm, jepitCapo } from '@shared/perhitungan.js';
import {
  SETELAN_MAIN_BAWAAN,
  TAMPILAN_BAWAAN,
  muatPolaKustom,
  muatPreset,
  muatSetelanMain,
  muatTampilan,
  normalisasiTombol,
  resetSemuaDataLokal,
  simpanPolaKustom,
  simpanPreset,
  simpanSetelanMain,
  simpanTampilan
} from '@shared/penyimpanan.js';
import { POLA_BAWAAN } from '@shared/pola.js';
import { Dialog, Ikon, Toast } from '@shared/ui/index.js';
import { LogoGitarin } from './komponen/LogoGitarin.jsx';
import { HalamanChord } from './halaman/HalamanChord.jsx';
import { HalamanMain } from './halaman/HalamanMain.jsx';
import { HalamanPengaturan } from './halaman/HalamanPengaturan.jsx';
import { HalamanPola } from './halaman/HalamanPola.jsx';

const JUDUL_HALAMAN = {
  main: 'Gitarin',
  chord: 'Chord',
  pola: 'Pola Genjrengan',
  pengaturan: 'Pengaturan'
};

const JUDUL_SUB = {
  tampilan: 'Tampilan',
  pintasan: 'Pintasan Keyboard',
  pasang: 'Pasang Aplikasi',
  reset: 'Reset Data Lokal'
};

export function App() {
  const [halaman, setHalaman] = useState('main');
  const [subPengaturan, setSubPengaturan] = useState(null);
  const [tampilan, setTampilan] = useState(() => muatTampilan());
  const [setelan, setSetelan] = useState(() => muatSetelanMain());
  const [daftarPreset, setDaftarPreset] = useState(() => muatPreset());
  const [polaKustom, setPolaKustom] = useState(() => muatPolaKustom());

  const [chordAktifId, setChordAktifId] = useState(() => muatSetelanMain().slotChord[0]?.chordId || 'C');
  const [chordAntreId, setChordAntreId] = useState(null);
  const [sedangBerjalan, setSedangBerjalan] = useState(false);
  const [langkahAktif, setLangkahAktif] = useState(-1);
  const [sedangRekamTombol, setSedangRekamTombol] = useState(false);
  const [bukaCapo, setBukaCapo] = useState(false);
  const [toast, setToast] = useState('');
  const [promptPasang, setPromptPasang] = useState(null);

  const timerToastRef = useRef(null);
  const ketukanTempoRef = useRef([]);

  const tampilkanToast = useCallback((pesan) => {
    setToast(pesan);
    if (timerToastRef.current) window.clearTimeout(timerToastRef.current);
    timerToastRef.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  const semuaPola = useMemo(() => [...POLA_BAWAAN, ...polaKustom], [polaKustom]);

  const polaAktif = useMemo(
    () => semuaPola.find((p) => p.id === setelan.polaId) || POLA_BAWAAN[0],
    [semuaPola, setelan.polaId]
  );

  const chordAktif = useMemo(
    () => cariChord(chordAktifId) || cariChord(setelan.slotChord[0]?.chordId) || cariChord('C'),
    [chordAktifId, setelan.slotChord]
  );

  const chordAntre = useMemo(
    () => (chordAntreId ? cariChord(chordAntreId) : null),
    [chordAntreId]
  );

  useEffect(() => {
    terapkanTampilan(tampilan);
    if (tampilan.tema !== 'otomatis' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const padaGanti = () => terapkanTampilan(tampilan);
    mq.addEventListener('change', padaGanti);
    return () => mq.removeEventListener('change', padaGanti);
  }, [tampilan]);

  useEffect(() => {
    const padaPrompt = (e) => {
      e.preventDefault();
      setPromptPasang(e);
    };
    window.addEventListener('beforeinstallprompt', padaPrompt);
    return () => window.removeEventListener('beforeinstallprompt', padaPrompt);
  }, []);

  useEffect(() => {
    mesinGitar.perbaruiStatus({
      chord: chordAktif,
      pola: polaAktif,
      bpm: setelan.bpm,
      capo: setelan.capo,
      suara: setelan.suara,
      modePindah: setelan.modePindah,
      metronom: setelan.metronom
    });
  }, [chordAktif, polaAktif, setelan]);

  useEffect(() => {
    mesinGitar.siapkanSuara(setelan.suara);
  }, [setelan.suara]);

  useEffect(() => () => mesinGitar.berhenti(true), []);

  const ubahTampilan = useCallback(
    (bagian) => {
      setTampilan((prev) => {
        const kandidat = { ...prev, ...bagian };
        terapkanTampilan(kandidat);
        const { ok, data } = simpanTampilan(kandidat);
        if (!ok) {
          terapkanTampilan(prev);
          tampilkanToast('Gagal menyimpan tampilan');
          return prev;
        }
        return data;
      });
    },
    [tampilkanToast]
  );

  const ubahSetelan = useCallback((bagian) => {
    setSetelan((prev) => {
      const kandidat = { ...prev, ...bagian };
      const { data } = simpanSetelanMain(kandidat);
      return data;
    });
  }, []);

  const hangatkanPapan = useCallback(() => {
    const daftar = setelan.slotChord.map((s) => cariChord(s.chordId)).filter(Boolean);
    window.setTimeout(() => mesinGitar.hangatkanChord(daftar), 20);
  }, [setelan.slotChord]);

  const mulaiDenganPola = useCallback(
    (polaTarget) => {
      mesinGitar.perbaruiStatus({
        chord: chordAktif,
        pola: polaTarget,
        bpm: setelan.bpm,
        capo: setelan.capo,
        suara: setelan.suara,
        modePindah: setelan.modePindah,
        metronom: setelan.metronom
      });
      mesinGitar.mulai(
        (indeks) => setLangkahAktif(indeks),
        (chordBaru) => {
          setChordAktifId(chordBaru.id);
          setChordAntreId(null);
        }
      );
      setSedangBerjalan(true);
      hangatkanPapan();
    },
    [chordAktif, setelan, hangatkanPapan]
  );

  const hentikan = useCallback(() => {
    mesinGitar.berhenti(true);
    setSedangBerjalan(false);
    setLangkahAktif(-1);
    setChordAntreId(null);
  }, []);

  const padaMulaiBerhenti = useCallback(() => {
    if (sedangBerjalan) {
      hentikan();
    } else {
      mulaiDenganPola(polaAktif);
    }
  }, [sedangBerjalan, hentikan, mulaiDenganPola, polaAktif]);

  const padaGenjrengManual = useCallback(() => {
    if (!chordAktif) return;
    mesinGitar.genjrengSekali(chordAktif, 'bawah');
    hangatkanPapan();
  }, [chordAktif, hangatkanPapan]);

  const padaPilihChord = useCallback(
    (id) => {
      const chord = cariChord(id);
      if (!chord) return;
      if (sedangBerjalan && setelan.modePindah === 'awal-bar') {
        setChordAntreId(chord.id);
        mesinGitar.pilihChord(chord);
        return;
      }
      setChordAktifId(chord.id);
      setChordAntreId(null);
      mesinGitar.pilihChord(chord);
      if (!sedangBerjalan) {
        mesinGitar.genjrengSekali(chord, 'bawah');
        hangatkanPapan();
      }
    },
    [sedangBerjalan, setelan.modePindah, hangatkanPapan]
  );

  const padaKetukTempo = useCallback(() => {
    const sekarang = performance.now();
    const riwayat = ketukanTempoRef.current;
    if (riwayat.length > 0 && sekarang - riwayat[riwayat.length - 1] > 2000) {
      ketukanTempoRef.current = [sekarang];
      return;
    }
    riwayat.push(sekarang);
    if (riwayat.length > 6) riwayat.shift();
    const hasil = hitungBpmDariKetukan(riwayat);
    if (hasil !== null) {
      ubahSetelan({ bpm: jepitBpm(hasil) });
    }
  }, [ubahSetelan]);

  useEffect(() => {
    const padaKeyDown = (e) => {
      if (e.repeat || sedangRekamTombol || bukaCapo) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;
      if (document.querySelector('.ui-lapisan')) return;

      const tombol = normalisasiTombol(e.key);
      if (!tombol) return;

      if (tombol === setelan.pintasanGlobal.putar) {
        e.preventDefault();
        padaMulaiBerhenti();
        return;
      }
      if (tombol === setelan.pintasanGlobal.genjreng) {
        e.preventDefault();
        padaGenjrengManual();
        return;
      }
      if (tombol === setelan.pintasanGlobal.capoNaik) {
        e.preventDefault();
        ubahSetelan({ capo: jepitCapo(setelan.capo + 1) });
        return;
      }
      if (tombol === setelan.pintasanGlobal.capoTurun) {
        e.preventDefault();
        ubahSetelan({ capo: jepitCapo(setelan.capo - 1) });
        return;
      }

      const slotCocok = setelan.slotChord.find((s) => s.tombol === tombol);
      if (slotCocok) {
        e.preventDefault();
        padaPilihChord(slotCocok.chordId);
      }
    };

    window.addEventListener('keydown', padaKeyDown);
    return () => window.removeEventListener('keydown', padaKeyDown);
  }, [
    sedangRekamTombol,
    bukaCapo,
    setelan,
    padaMulaiBerhenti,
    padaGenjrengManual,
    padaPilihChord,
    ubahSetelan
  ]);

  const padaUbahSlot = useCallback(
    (slotBaru) => {
      ubahSetelan({ slotChord: slotBaru, namaSetAktif: 'Kustom' });
      if (!slotBaru.some((s) => s.chordId === chordAktifId) && slotBaru[0]) {
        setChordAktifId(slotBaru[0].chordId);
      }
    },
    [ubahSetelan, chordAktifId]
  );

  const padaMuatSet = useCallback(
    (namaSet, slotBaru) => {
      ubahSetelan({ slotChord: slotBaru, namaSetAktif: namaSet });
      if (slotBaru[0]) {
        setChordAktifId(slotBaru[0].chordId);
        setChordAntreId(null);
      }
      tampilkanToast(`Set "${namaSet}" dimuat`);
    },
    [ubahSetelan, tampilkanToast]
  );

  const padaSimpanPreset = useCallback(
    (namaPreset) => {
      const duplikat = daftarPreset.some(
        (p) => p.nama.toLowerCase() === namaPreset.trim().toLowerCase()
      );
      if (duplikat) {
        tampilkanToast('Nama set sudah dipakai');
        return false;
      }
      const baru = [
        ...daftarPreset,
        { id: `preset-${Date.now()}`, nama: namaPreset.trim(), slotChord: setelan.slotChord }
      ];
      const { data } = simpanPreset(baru);
      setDaftarPreset(data);
      ubahSetelan({ namaSetAktif: namaPreset.trim() });
      tampilkanToast('Set chord tersimpan');
      return true;
    },
    [daftarPreset, setelan.slotChord, ubahSetelan, tampilkanToast]
  );

  const padaHapusPreset = useCallback(
    (id) => {
      const sisa = daftarPreset.filter((p) => p.id !== id);
      const { data } = simpanPreset(sisa);
      setDaftarPreset(data);
      tampilkanToast('Set chord dihapus');
    },
    [daftarPreset, tampilkanToast]
  );

  const padaSimpanPolaKustom = useCallback(
    (polaBaru, adalahEdit) => {
      const duplikat = semuaPola.some(
        (p) => p.id !== polaBaru.id && p.nama.toLowerCase() === polaBaru.nama.toLowerCase()
      );
      if (duplikat) {
        tampilkanToast('Nama pola sudah dipakai');
        return false;
      }
      const daftarBaru = adalahEdit
        ? polaKustom.map((p) => (p.id === polaBaru.id ? polaBaru : p))
        : [...polaKustom, polaBaru];
      const { data } = simpanPolaKustom(daftarBaru);
      setPolaKustom(data);
      ubahSetelan({ polaId: polaBaru.id });
      tampilkanToast(adalahEdit ? 'Pola diperbarui' : 'Pola tersimpan');
      return true;
    },
    [semuaPola, polaKustom, ubahSetelan, tampilkanToast]
  );

  const padaHapusPolaKustom = useCallback(
    (id) => {
      const sisa = polaKustom.filter((p) => p.id !== id);
      const { data } = simpanPolaKustom(sisa);
      setPolaKustom(data);
      if (setelan.polaId === id) {
        ubahSetelan({ polaId: POLA_BAWAAN[0].id });
      }
      tampilkanToast('Pola dihapus');
    },
    [polaKustom, setelan.polaId, ubahSetelan, tampilkanToast]
  );

  const padaCobaPola = useCallback(
    (polaTarget) => {
      if (sedangBerjalan && polaTarget.id === polaAktif.id) {
        hentikan();
        return;
      }
      mulaiDenganPola(polaTarget);
    },
    [sedangBerjalan, polaAktif.id, hentikan, mulaiDenganPola]
  );

  const padaPasangApp = useCallback(async () => {
    if (!promptPasang) return;
    promptPasang.prompt();
    const pilihan = await promptPasang.userChoice;
    if (pilihan?.outcome === 'accepted') {
      setPromptPasang(null);
      tampilkanToast('Aplikasi dipasang');
    }
  }, [promptPasang, tampilkanToast]);

  const padaResetSemua = useCallback(() => {
    hentikan();
    resetSemuaDataLokal();
    setTampilan({ ...TAMPILAN_BAWAAN });
    terapkanTampilan(TAMPILAN_BAWAAN);
    const mainBaru = muatSetelanMain();
    setSetelan(mainBaru);
    setDaftarPreset([]);
    setPolaKustom([]);
    setChordAktifId(mainBaru.slotChord[0]?.chordId || SETELAN_MAIN_BAWAAN.slotChord[0].chordId);
    tampilkanToast('Data dikembalikan ke bawaan');
  }, [hentikan, tampilkanToast]);

  const judulTopbar =
    halaman === 'pengaturan' && subPengaturan
      ? JUDUL_SUB[subPengaturan] || 'Pengaturan'
      : JUDUL_HALAMAN[halaman];

  return (
    <div className="aplikasi">
      <header className="topbar">
        <div className="topbar-kiri">
          {halaman === 'pengaturan' && subPengaturan ? (
            <button
              type="button"
              className="ui-tombol-bulat"
              aria-label="Kembali ke Pengaturan"
              onClick={() => setSubPengaturan(null)}
            >
              <Ikon nama="kembali" kecil />
            </button>
          ) : (
            <LogoGitarin />
          )}
          <h1 className="judul-topbar">{judulTopbar}</h1>
        </div>

        <div className="topbar-kanan">
          {halaman === 'main' && (
            <button
              type="button"
              className={`tombol-capo-top${setelan.capo > 0 ? ' aktif' : ''}`}
              onClick={() => setBukaCapo(true)}
            >
              Capo {setelan.capo}
            </button>
          )}
          <button
            type="button"
            className={`tombol-gerigi${halaman === 'pengaturan' ? ' aktif' : ''}`}
            aria-label="Pengaturan"
            onClick={() => {
              if (halaman === 'pengaturan') {
                setHalaman('main');
                setSubPengaturan(null);
              } else {
                setHalaman('pengaturan');
                setSubPengaturan(null);
              }
            }}
          >
            <Ikon nama="pengaturan" />
          </button>
        </div>
      </header>

      <main className="konten-utama">
        {halaman === 'main' && (
          <HalamanMain
            chordAktif={chordAktif}
            chordAntre={chordAntre}
            slotChord={setelan.slotChord}
            sedangBerjalan={sedangBerjalan}
            langkahAktif={langkahAktif}
            polaAktif={polaAktif}
            semuaPola={semuaPola}
            setelan={setelan}
            tampilFret={tampilan.tampilFret}
            padaMulaiBerhenti={padaMulaiBerhenti}
            padaGenjrengManual={padaGenjrengManual}
            padaPilihChord={padaPilihChord}
            padaUbahSetelan={ubahSetelan}
            padaKetukTempo={padaKetukTempo}
            padaBukaChord={() => setHalaman('chord')}
          />
        )}

        {halaman === 'chord' && (
          <HalamanChord
            slotChord={setelan.slotChord}
            namaSetAktif={setelan.namaSetAktif}
            daftarPreset={daftarPreset}
            sedangRekamTombol={sedangRekamTombol}
            padaUbahRekamTombol={setSedangRekamTombol}
            padaUbahSlot={padaUbahSlot}
            padaMuatSet={padaMuatSet}
            padaSimpanPreset={padaSimpanPreset}
            padaHapusPreset={padaHapusPreset}
            padaPratinjauChord={(id) => {
              const c = cariChord(id);
              if (c) mesinGitar.genjrengSekali(c, 'bawah');
            }}
            padaToast={tampilkanToast}
          />
        )}

        {halaman === 'pola' && (
          <HalamanPola
            suaraAktif={setelan.suara}
            polaAktifId={polaAktif.id}
            semuaPola={semuaPola}
            sedangBerjalan={sedangBerjalan}
            padaUbahSuara={(suara) => {
              ubahSetelan({ suara });
              if (!sedangBerjalan && chordAktif) {
                mesinGitar.perbaruiStatus({ suara });
                mesinGitar.genjrengSekali(chordAktif, 'bawah');
              }
            }}
            padaPilihPola={(polaId) => ubahSetelan({ polaId })}
            padaCobaPola={padaCobaPola}
            padaCobaSuara={() => chordAktif && mesinGitar.genjrengSekali(chordAktif, 'bawah')}
            padaSimpanPolaKustom={padaSimpanPolaKustom}
            padaHapusPolaKustom={padaHapusPolaKustom}
            padaToast={tampilkanToast}
          />
        )}

        {halaman === 'pengaturan' && (
          <HalamanPengaturan
            subHalaman={subPengaturan}
            padaPilihSub={setSubPengaturan}
            tampilan={tampilan}
            pintasanGlobal={setelan.pintasanGlobal}
            promptPasang={promptPasang}
            padaUbahTampilan={ubahTampilan}
            padaUbahPintasanGlobal={(pintasanGlobal) => ubahSetelan({ pintasanGlobal })}
            padaUbahRekamTombol={setSedangRekamTombol}
            padaPasangApp={padaPasangApp}
            padaResetSemua={padaResetSemua}
            padaToast={tampilkanToast}
          />
        )}
      </main>

      <div className="wadah-menu-bawah">
        <nav className="menu-bawah" aria-label="Menu utama">
          <button
            type="button"
            className={`item-nav${halaman === 'main' ? ' aktif' : ''}`}
            onClick={() => {
              setHalaman('main');
              setSubPengaturan(null);
            }}
          >
            <Ikon nama="musik" />
            <span>Main</span>
          </button>
          <button
            type="button"
            className={`item-nav${halaman === 'chord' ? ' aktif' : ''}`}
            onClick={() => {
              setHalaman('chord');
              setSubPengaturan(null);
            }}
          >
            <Ikon nama="chord" />
            <span>Chord</span>
          </button>
          <button
            type="button"
            className={`item-nav${halaman === 'pola' ? ' aktif' : ''}`}
            onClick={() => {
              setHalaman('pola');
              setSubPengaturan(null);
            }}
          >
            <Ikon nama="pola" />
            <span>Pola</span>
          </button>
        </nav>
      </div>

      <Dialog terbuka={bukaCapo} judul="Atur Capo" padaTutup={() => setBukaCapo(false)}>
        <div className="ui-teks-samar">Naikkan nada dasar gitar hingga fret 7.</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.55rem' }}>
          {Array.from({ length: BATAS_CAPO.max + 1 }, (_, fret) => (
            <button
              key={fret}
              type="button"
              className={`ui-tombol${setelan.capo === fret ? ' ui-tombol-utama' : ''}`}
              onClick={() => {
                ubahSetelan({ capo: fret });
                setBukaCapo(false);
                if (!sedangBerjalan && chordAktif) {
                  mesinGitar.perbaruiStatus({ capo: fret });
                  mesinGitar.genjrengSekali(chordAktif, 'bawah');
                }
              }}
            >
              {fret === 0 ? 'Lepas' : `Fret ${fret}`}
            </button>
          ))}
        </div>
      </Dialog>

      <Toast teks={toast} />
    </div>
  );
}
