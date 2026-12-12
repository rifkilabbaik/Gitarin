import { useEffect, useMemo, useState } from 'react';
import {
  DAFTAR_CHORD,
  KATEGORI_CHORD,
  KUNCI_KEYBOARD_BAWAAN,
  NADA_DASAR_PRESET,
  buatSlotDariDaftar,
  cariChord,
  labelKategoriUtama,
  saringChord
} from '@shared/chord.js';
import { normalisasiTombol } from '@shared/penyimpanan.js';
import { Dialog, Ikon, KeadaanKosong, Konfirmasi, Pill } from '@shared/ui/index.js';

export function HalamanChord({
  slotChord,
  namaSetAktif,
  daftarPreset,
  sedangRekamTombol,
  padaUbahRekamTombol,
  padaUbahSlot,
  padaMuatSet,
  padaSimpanPreset,
  padaHapusPreset,
  padaPratinjauChord,
  padaToast
}) {
  const [kategori, setKategori] = useState('populer');
  const [kueri, setKueri] = useState('');
  const [slotRekam, setSlotRekam] = useState(null);
  const [bukaSimpan, setBukaSimpan] = useState(false);
  const [namaPresetBaru, setNamaPresetBaru] = useState('');
  const [bukaNadaDasar, setBukaNadaDasar] = useState(false);
  const [presetHapus, setPresetHapus] = useState(null);

  const chordDiLayar = useMemo(
    () => new Set(slotChord.map((s) => s.chordId)),
    [slotChord]
  );

  const hasilPustaka = useMemo(
    () => saringChord(kategori, kueri),
    [kategori, kueri]
  );

  useEffect(() => {
    padaUbahRekamTombol(Boolean(slotRekam));
    if (!slotRekam) return undefined;

    const padaKey = (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setSlotRekam(null);
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        const baru = slotChord.map((s) =>
          s.chordId === slotRekam ? { ...s, tombol: '' } : s
        );
        padaUbahSlot(baru);
        setSlotRekam(null);
        padaToast('Pintasan tombol dihapus');
        return;
      }
      if (e.key.length !== 1 && e.key !== ' ') return;
      const tombolBaru = normalisasiTombol(e.key);
      if (!tombolBaru || tombolBaru === 'Space' || tombolBaru === 'Enter') {
        padaToast('Pilih huruf atau angka lain');
        return;
      }

      const baru = slotChord.map((s) => {
        if (s.chordId === slotRekam) return { ...s, tombol: tombolBaru };
        if (s.tombol === tombolBaru) return { ...s, tombol: '' };
        return s;
      });
      padaUbahSlot(baru);
      setSlotRekam(null);
      padaToast(`Tombol ${tombolBaru} dipasang ke ${slotRekam}`);
    };

    window.addEventListener('keydown', padaKey, true);
    return () => window.removeEventListener('keydown', padaKey, true);
  }, [slotRekam, slotChord, padaUbahSlot, padaUbahRekamTombol, padaToast]);

  const geserSlot = (indeks, arah) => {
    const target = indeks + arah;
    if (target < 0 || target >= slotChord.length) return;
    const salinan = [...slotChord];
    const sementara = salinan[indeks];
    salinan[indeks] = salinan[target];
    salinan[target] = sementara;
    padaUbahSlot(salinan);
  };

  const hapusSlot = (chordId) => {
    if (slotChord.length <= 1) {
      padaToast('Minimal 1 chord di layar');
      return;
    }
    padaUbahSlot(slotChord.filter((s) => s.chordId !== chordId));
  };

  const tambahKeLayar = (chordId) => {
    if (chordDiLayar.has(chordId)) {
      hapusSlot(chordId);
      return;
    }
    if (slotChord.length >= 16) {
      padaToast('Maksimal 16 chord di layar');
      return;
    }
    const terpakai = new Set(slotChord.map((s) => s.tombol).filter(Boolean));
    const tombolOtomatis = KUNCI_KEYBOARD_BAWAAN.find((k) => !terpakai.has(k)) || '';
    padaUbahSlot([...slotChord, { chordId, tombol: tombolOtomatis }]);
    padaPratinjauChord(chordId);
  };

  const kirimSimpanPreset = (e) => {
    e.preventDefault();
    const bersih = namaPresetBaru.trim();
    if (!bersih) return;
    const berhasil = padaSimpanPreset(bersih);
    if (berhasil) {
      setNamaPresetBaru('');
      setBukaSimpan(false);
    }
  };

  return (
    <div className="grid-dua">
      <section className="ui-kartu" aria-label="Susunan chord di layar">
        <div className="kepala-kartu">
          <div>
            <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Chord di Layar</h2>
            <div className="ui-teks-samar">
              {sedangRekamTombol
                ? `Tekan tombol keyboard untuk ${slotRekam} (Esc batal)`
                : `${slotChord.length} dari 16 slot, urut dan atur tombol`}
            </div>
          </div>
          <button
            type="button"
            className="ui-tombol-kecil aktif"
            onClick={() => {
              setNamaPresetBaru('');
              setBukaSimpan(true);
            }}
          >
            Simpan Set
          </button>
        </div>

        <div className="deret-chip">
          <button
            type="button"
            className="chip"
            onClick={() => setBukaNadaDasar(true)}
          >
            <Ikon nama="musik" kecil />
            Nada Dasar
          </button>
          {daftarPreset.map((preset) => {
            const aktif = preset.nama === namaSetAktif;
            return (
              <span key={preset.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                <button
                  type="button"
                  className={`chip${aktif ? ' aktif' : ''}`}
                  onClick={() => padaMuatSet(preset.nama, preset.slotChord)}
                >
                  {preset.nama}
                </button>
                <button
                  type="button"
                  className="ui-tombol-bulat"
                  style={{ width: '1.9rem', height: '1.9rem' }}
                  aria-label={`Hapus set ${preset.nama}`}
                  onClick={() => setPresetHapus(preset)}
                >
                  <Ikon nama="tutup" kecil />
                </button>
              </span>
            );
          })}
        </div>

        <div className="daftar-baris">
          {slotChord.map((slot, indeks) => {
            const chord = cariChord(slot.chordId);
            if (!chord) return null;
            const rekamIni = slotRekam === slot.chordId;
            return (
              <div key={slot.chordId} className="item-baris">
                <div className="item-kiri">
                  <button
                    type="button"
                    className="badge-chord-sm"
                    title="Dengar nada"
                    onClick={() => padaPratinjauChord(chord.id)}
                  >
                    {chord.nama}
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div>{chord.sebutan}</div>
                    <div className="ui-teks-samar">{labelKategoriUtama(chord)}</div>
                  </div>
                </div>

                <div className="aksi-baris">
                  <button
                    type="button"
                    className={`kunci-kbd${rekamIni ? ' rekam' : ''}`}
                    title="Ubah tombol keyboard laptop"
                    onClick={() => setSlotRekam(rekamIni ? null : slot.chordId)}
                  >
                    {rekamIni ? '...' : slot.tombol || 'Key'}
                  </button>
                  <button
                    type="button"
                    className="ui-tombol-bulat"
                    style={{ width: '2.1rem', height: '2.1rem' }}
                    aria-label={`Naikkan ${chord.nama}`}
                    disabled={indeks === 0}
                    onClick={() => geserSlot(indeks, -1)}
                  >
                    <Ikon nama="bukaAtas" kecil />
                  </button>
                  <button
                    type="button"
                    className="ui-tombol-bulat"
                    style={{ width: '2.1rem', height: '2.1rem' }}
                    aria-label={`Turunkan ${chord.nama}`}
                    disabled={indeks === slotChord.length - 1}
                    onClick={() => geserSlot(indeks, 1)}
                  >
                    <Ikon nama="bukaBawah" kecil />
                  </button>
                  <button
                    type="button"
                    className="ui-tombol-bulat"
                    style={{ width: '2.1rem', height: '2.1rem' }}
                    aria-label={`Hapus ${chord.nama} dari layar`}
                    disabled={slotChord.length <= 1}
                    onClick={() => hapusSlot(chord.id)}
                  >
                    <Ikon nama="hapus" kecil />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ui-kartu" aria-label="Pustaka chord">
        <div className="kepala-kartu">
          <div>
            <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Pustaka Chord</h2>
            <div className="ui-teks-samar">Pilih chord untuk tampil di layar</div>
          </div>
          <Pill>{DAFTAR_CHORD.length} chord</Pill>
        </div>

        <div className="baris-cari-bungkus">
          <input
            type="text"
            className="ui-input"
            value={kueri}
            onChange={(e) => setKueri(e.target.value)}
            placeholder="Cari chord (contoh: Bm, F#m, gantung)"
            aria-label="Cari chord"
          />
          <span className="ikon-cari-kanan">
            <Ikon nama="cari" kecil />
          </span>
        </div>

        <div className="deret-chip" role="tablist" aria-label="Kategori chord">
          {KATEGORI_CHORD.map((kat) => (
            <button
              key={kat.id}
              type="button"
              role="tab"
              aria-selected={kategori === kat.id}
              className={`chip${kategori === kat.id ? ' aktif' : ''}`}
              onClick={() => setKategori(kat.id)}
            >
              {kat.nama}
            </button>
          ))}
        </div>

        {hasilPustaka.length === 0 ? (
          <KeadaanKosong
            ikon="cari"
            teks="Chord tidak ditemukan."
            labelAksi="Reset Pencarian"
            padaAksi={() => {
              setKueri('');
              setKategori('semua');
            }}
          />
        ) : (
          <div className="daftar-baris">
            {hasilPustaka.map((chord) => {
              const aktif = chordDiLayar.has(chord.id);
              return (
                <div
                  key={chord.id}
                  className={`item-baris${aktif ? ' terpilih' : ''}`}
                >
                  <div className="item-kiri">
                    <button
                      type="button"
                      className="badge-chord-sm"
                      title="Dengar nada"
                      onClick={() => padaPratinjauChord(chord.id)}
                    >
                      {chord.nama}
                    </button>
                    <div>
                      <div>{chord.sebutan}</div>
                      <div className="ui-teks-samar">
                        {chord.gantung ? `Fret ${chord.fretAwal}, Gantung` : labelKategoriUtama(chord)}
                      </div>
                    </div>
                  </div>
                  <div className="aksi-baris">
                    <button
                      type="button"
                      className="ui-tombol-bulat"
                      style={{ width: '2.1rem', height: '2.1rem' }}
                      aria-label={`Dengar ${chord.nama}`}
                      onClick={() => padaPratinjauChord(chord.id)}
                    >
                      <Ikon nama="suara" kecil />
                    </button>
                    <button
                      type="button"
                      className={`ui-tombol-kecil${aktif ? ' aktif' : ''}`}
                      onClick={() => tambahKeLayar(chord.id)}
                    >
                      {aktif ? 'Di layar' : '+ Tambah'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Dialog terbuka={bukaSimpan} judul="Simpan Set Chord" padaTutup={() => setBukaSimpan(false)}>
        <form onSubmit={kirimSimpanPreset} className="tumpuk">
          <input
            type="text"
            className="ui-input"
            value={namaPresetBaru}
            onChange={(e) => setNamaPresetBaru(e.target.value)}
            maxLength={60}
            placeholder="Nama set (contoh: Lagu Akustik)"
            aria-label="Nama set chord"
            autoFocus
          />
          <div className="baris-dua">
            <button type="button" className="ui-tombol" onClick={() => setBukaSimpan(false)}>
              Batal
            </button>
            <button type="submit" className="ui-tombol ui-tombol-utama" disabled={!namaPresetBaru.trim()}>
              Simpan
            </button>
          </div>
        </form>
      </Dialog>

      <Dialog terbuka={bukaNadaDasar} judul="Pilih Nada Dasar" padaTutup={() => setBukaNadaDasar(false)}>
        <div className="daftar-baris">
          {NADA_DASAR_PRESET.map((item) => (
            <button
              key={item.id}
              type="button"
              className="tombol-menu-pengaturan"
              onClick={() => {
                padaMuatSet(item.nama, buatSlotDariDaftar(item.chord));
                setBukaNadaDasar(false);
              }}
            >
              <div>
                <div>{item.nama}</div>
                <div className="ui-teks-samar">{item.chord.join(', ')}</div>
              </div>
              <Ikon nama="lanjut" kecil />
            </button>
          ))}
        </div>
      </Dialog>

      <Konfirmasi
        terbuka={Boolean(presetHapus)}
        judul="Hapus Set Chord"
        pesan={presetHapus ? `Hapus set "${presetHapus.nama}" dari perangkat?` : ''}
        labelSetuju="Hapus"
        bahaya
        padaBatal={() => setPresetHapus(null)}
        padaSetuju={() => {
          if (presetHapus) padaHapusPreset(presetHapus.id);
          setPresetHapus(null);
        }}
      />
    </div>
  );
}
