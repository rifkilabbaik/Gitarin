import { useEffect, useState } from 'react';
import { labelWarna } from '@shared/palet.js';
import { PINTASAN_GLOBAL_BAWAAN, normalisasiTombol } from '@shared/penyimpanan.js';
import { Ikon, Konfirmasi, PemilihWarna, Pill, TabSegmen } from '@shared/ui/index.js';

const DAFTAR_MENU = [
  { id: 'tampilan', judul: 'Tampilan', ringkas: 'Tema, warna, dan ukuran teks', ikon: 'warna' },
  { id: 'pintasan', judul: 'Pintasan Keyboard', ringkas: 'Mulai, genjreng, dan capo', ikon: 'laptop' },
  { id: 'pasang', judul: 'Pasang Aplikasi', ringkas: 'Bisa dipakai saat offline', ikon: 'pasang' },
  { id: 'reset', judul: 'Reset Data Lokal', ringkas: 'Kembalikan setelan bawaan', ikon: 'reset' }
];

const DAFTAR_PINTASAN = [
  { kunci: 'putar', label: 'Mulai / Berhenti' },
  { kunci: 'genjreng', label: 'Genjreng Manual' },
  { kunci: 'capoTurun', label: 'Capo Turun' },
  { kunci: 'capoNaik', label: 'Capo Naik' }
];

function deteksiIos() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

function deteksiTerpasang() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  );
}

export function HalamanPengaturan({
  subHalaman,
  padaPilihSub,
  tampilan,
  pintasanGlobal,
  promptPasang,
  padaUbahTampilan,
  padaUbahPintasanGlobal,
  padaUbahRekamTombol,
  padaPasangApp,
  padaResetSemua,
  padaToast
}) {
  const [bukaWarna, setBukaWarna] = useState(false);
  const [rekamAksi, setRekamAksi] = useState(null);
  const [bukaKonfirmasiReset, setBukaKonfirmasiReset] = useState(false);
  const [layarLebar, setLayarLebar] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const perbarui = () => setLayarLebar(mq.matches);
    perbarui();
    mq.addEventListener('change', perbarui);
    return () => mq.removeEventListener('change', perbarui);
  }, []);

  useEffect(() => {
    padaUbahRekamTombol(Boolean(rekamAksi));
    if (!rekamAksi) return undefined;

    const padaKey = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setRekamAksi(null);
        return;
      }
      const tombol = normalisasiTombol(e.key);
      if (!tombol) return;
      padaUbahPintasanGlobal({ ...pintasanGlobal, [rekamAksi]: tombol });
      setRekamAksi(null);
      padaToast('Pintasan diperbarui');
    };

    window.addEventListener('keydown', padaKey, true);
    return () => window.removeEventListener('keydown', padaKey, true);
  }, [rekamAksi, pintasanGlobal, padaUbahPintasanGlobal, padaUbahRekamTombol, padaToast]);

  const panelAktif = subHalaman || (layarLebar ? 'tampilan' : null);
  const tampilMenu = layarLebar || !subHalaman;
  const tampilPanel = layarLebar || Boolean(subHalaman);
  const sudahTerpasang = deteksiTerpasang();
  const adalahIos = deteksiIos();

  const renderPanel = () => {
    if (panelAktif === 'tampilan') {
      return (
        <section className="ui-kartu tumpuk" aria-label="Pengaturan tampilan">
          <div className="kepala-kartu" style={{ marginBottom: 0 }}>
            <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Tampilan</h2>
            <span className="ui-teks-samar">Tersimpan di perangkat</span>
          </div>

          <div>
            <div className="ui-teks-samar" style={{ marginBottom: '0.45rem' }}>Tema</div>
            <TabSegmen
              nilai={tampilan.tema}
              labelAkses="Tema tampilan"
              pilihan={[
                { nilai: 'terang', label: 'Terang' },
                { nilai: 'gelap', label: 'Gelap' },
                { nilai: 'otomatis', label: 'Otomatis' }
              ]}
              padaUbah={(tema) => padaUbahTampilan({ tema })}
            />
          </div>

          <button
            type="button"
            className="tombol-menu-pengaturan"
            onClick={() => setBukaWarna(true)}
          >
            <span>Warna</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="titik-warna-app" />
              <span className="ui-teks-samar">{labelWarna(tampilan.warna)}</span>
              <Ikon nama="lanjut" kecil />
            </span>
          </button>

          <div>
            <div className="ui-teks-samar" style={{ marginBottom: '0.45rem' }}>Ukuran teks</div>
            <TabSegmen
              nilai={tampilan.ukuranTeks}
              labelAkses="Ukuran teks"
              pilihan={[
                { nilai: 'kecil', label: 'Kecil' },
                { nilai: 'sedang', label: 'Sedang' },
                { nilai: 'besar', label: 'Besar' }
              ]}
              padaUbah={(ukuranTeks) => padaUbahTampilan({ ukuranTeks })}
            />
          </div>

          <div className="baris-saklar">
            <div>
              <div>Diagram Fret di Layar Main</div>
              <div className="ui-teks-samar">Tampilkan posisi jari chord aktif</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={tampilan.tampilFret}
              aria-label="Diagram fret di layar main"
              className={`saklar${tampilan.tampilFret ? ' nyala' : ''}`}
              onClick={() => padaUbahTampilan({ tampilFret: !tampilan.tampilFret })}
            >
              <span className="bulat-saklar" />
            </button>
          </div>
        </section>
      );
    }

    if (panelAktif === 'pintasan') {
      return (
        <section className="ui-kartu tumpuk" aria-label="Pintasan keyboard">
          <div className="kepala-kartu" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Pintasan Keyboard</h2>
              <div className="ui-teks-samar">
                {rekamAksi ? 'Tekan tombol baru di keyboard (Esc batal)' : 'Klik tombol untuk mengganti'}
              </div>
            </div>
          </div>

          <div className="daftar-baris">
            {DAFTAR_PINTASAN.map((item) => {
              const aktifRekam = rekamAksi === item.kunci;
              return (
                <div key={item.kunci} className="item-baris">
                  <span>{item.label}</span>
                  <button
                    type="button"
                    className={`kunci-kbd${aktifRekam ? ' rekam' : ''}`}
                    onClick={() => setRekamAksi(aktifRekam ? null : item.kunci)}
                  >
                    {aktifRekam ? 'Tekan...' : pintasanGlobal[item.kunci]}
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="ui-tombol"
            onClick={() => {
              padaUbahPintasanGlobal({ ...PINTASAN_GLOBAL_BAWAAN });
              padaToast('Pintasan dikembalikan ke bawaan');
            }}
          >
            Kembalikan Bawaan
          </button>
        </section>
      );
    }

    if (panelAktif === 'pasang') {
      return (
        <section className="ui-kartu tumpuk" aria-label="Pasang aplikasi">
          <div className="kepala-kartu" style={{ marginBottom: 0 }}>
            <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Pasang Aplikasi</h2>
            {sudahTerpasang && <Pill varian="utama">Terpasang</Pill>}
          </div>

          {sudahTerpasang ? (
            <div className="ui-teks-samar">Gitarin sudah berjalan sebagai aplikasi terpasang.</div>
          ) : promptPasang ? (
            <button type="button" className="ui-tombol ui-tombol-utama" onClick={padaPasangApp}>
              <Ikon nama="pasang" kecil />
              Pasang Gitarin
            </button>
          ) : adalahIos ? (
            <div className="ui-teks-samar">
              Di Safari, buka ikon Bagikan, lalu Tambah ke Layar Utama.
            </div>
          ) : (
            <div className="ui-teks-samar">
              Buka menu browser lalu pilih Pasang aplikasi atau Tambah ke Layar Utama.
            </div>
          )}
        </section>
      );
    }

    if (panelAktif === 'reset') {
      return (
        <section className="ui-kartu tumpuk" aria-label="Reset data lokal">
          <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Reset Data Lokal</h2>
          <div className="ui-teks-samar">
            Semua preset chord, pola kustom, pintasan keyboard, dan warna akan dikembalikan ke bawaan.
          </div>
          <button
            type="button"
            className="ui-tombol ui-tombol-bahaya"
            onClick={() => setBukaKonfirmasiReset(true)}
          >
            <Ikon nama="reset" kecil />
            Reset Semua Data
          </button>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="grid-dua">
      {tampilMenu && (
        <section className="ui-kartu" aria-label="Menu pengaturan">
          <div className="daftar-baris">
            {DAFTAR_MENU.map((menu) => (
              <button
                key={menu.id}
                type="button"
                className={`tombol-menu-pengaturan${layarLebar && panelAktif === menu.id ? ' aktif' : ''}`}
                onClick={() => padaPilihSub(menu.id)}
              >
                <div className="item-kiri">
                  <Ikon nama={menu.ikon} />
                  <div>
                    <div>{menu.judul}</div>
                    <div className="ui-teks-samar">{menu.ringkas}</div>
                  </div>
                </div>
                <Ikon nama="lanjut" kecil />
              </button>
            ))}
          </div>
        </section>
      )}

      {tampilPanel && renderPanel()}

      <PemilihWarna
        terbuka={bukaWarna}
        nilaiAwal={tampilan.warna}
        padaBatal={() => setBukaWarna(false)}
        padaSimpan={(warna) => {
          padaUbahTampilan({ warna });
          setBukaWarna(false);
        }}
      />

      <Konfirmasi
        terbuka={bukaKonfirmasiReset}
        judul="Reset Data Lokal"
        pesan="Tindakan ini menghapus preset, pola kustom, dan setelan tampilan di perangkat ini."
        labelSetuju="Reset"
        bahaya
        padaBatal={() => setBukaKonfirmasiReset(false)}
        padaSetuju={() => {
          setBukaKonfirmasiReset(false);
          padaResetSemua();
        }}
      />
    </div>
  );
}
