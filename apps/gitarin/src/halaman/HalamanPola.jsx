import { useState } from 'react';
import {
  PILIHAN_SUARA,
  labelLangkah,
  ringkasanPola,
  siklusLangkahEditor,
  validasiPolaKustom
} from '@shared/pola.js';
import { Ikon, Konfirmasi, Pill, TabSegmen } from '@shared/ui/index.js';

function langkahKosong(birama) {
  return birama === '3/4'
    ? ['bawah', 'diam', 'bawah', 'atas', 'bawah', 'atas']
    : ['bawah', 'diam', 'bawah', 'atas', 'diam', 'atas', 'bawah', 'atas'];
}

function labelKetukan(indeks) {
  return indeks % 2 === 0 ? String(indeks / 2 + 1) : '&';
}

export function HalamanPola({
  suaraAktif,
  polaAktifId,
  semuaPola,
  sedangBerjalan,
  padaUbahSuara,
  padaPilihPola,
  padaCobaPola,
  padaCobaSuara,
  padaSimpanPolaKustom,
  padaHapusPolaKustom,
  padaToast
}) {
  const [idEdit, setIdEdit] = useState(null);
  const [nama, setNama] = useState('');
  const [birama, setBirama] = useState('4/4');
  const [langkah, setLangkah] = useState(() => langkahKosong('4/4'));
  const [polaHapus, setPolaHapus] = useState(null);

  const jumlahKustom = semuaPola.filter((p) => !p.bawaan).length;
  const jumlahBawaan = semuaPola.length - jumlahKustom;

  const gantiBirama = (biramaBaru) => {
    setBirama(biramaBaru);
    setLangkah(langkahKosong(biramaBaru));
  };

  const ubahSlot = (indeks) => {
    setLangkah((prev) =>
      prev.map((item, idx) => (idx === indeks ? siklusLangkahEditor(item) : item))
    );
  };

  const muatUntukUbah = (pola) => {
    setIdEdit(pola.id);
    setNama(pola.nama);
    setBirama(pola.birama);
    setLangkah([...pola.langkah]);
  };

  const resetEditor = () => {
    setIdEdit(null);
    setNama('');
    setBirama('4/4');
    setLangkah(langkahKosong('4/4'));
  };

  const simpanEditor = (e) => {
    e.preventDefault();
    const hasil = validasiPolaKustom({
      id: idEdit || `kustom-${Date.now()}`,
      nama,
      birama,
      langkah
    });
    if (!hasil) {
      padaToast('Isi nama pola dan minimal 1 genjrengan');
      return;
    }
    const berhasil = padaSimpanPolaKustom(hasil, Boolean(idEdit));
    if (berhasil) {
      resetEditor();
    }
  };

  const cobaEditor = () => {
    const sementara = validasiPolaKustom({
      id: 'kustom-coba',
      nama: nama.trim() || 'Pratinjau',
      birama,
      langkah
    });
    if (!sementara) {
      padaToast('Pilih minimal 1 genjrengan');
      return;
    }
    padaCobaPola(sementara);
  };

  return (
    <div className="grid-dua">
      <div className="tumpuk">
        <section className="ui-kartu" aria-label="Pilihan suara gitar">
          <div className="kepala-kartu">
            <div>
              <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Suara Gitar</h2>
              <div className="ui-teks-samar">
                {PILIHAN_SUARA.find((s) => s.id === suaraAktif)?.ringkas}
              </div>
            </div>
            <button type="button" className="ui-tombol-kecil" onClick={padaCobaSuara}>
              <Ikon nama="suara" kecil />
              Coba
            </button>
          </div>
          <TabSegmen
            nilai={suaraAktif}
            labelAkses="Suara gitar"
            pilihan={PILIHAN_SUARA.map((s) => ({ nilai: s.id, label: s.nama }))}
            padaUbah={(id) => {
              padaUbahSuara(id);
            }}
          />
        </section>

        <section className="ui-kartu" aria-label="Daftar pola genjrengan">
          <div className="kepala-kartu">
            <div>
              <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Pola Genjrengan</h2>
              <div className="ui-teks-samar">
                {jumlahBawaan} bawaan, {jumlahKustom} kustom
              </div>
            </div>
          </div>

          <div className="daftar-baris">
            {semuaPola.map((pola) => {
              const aktif = pola.id === polaAktifId;
              return (
                <div key={pola.id} className={`item-baris${aktif ? ' terpilih' : ''}`}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <span>{pola.nama}</span>
                      {!pola.bawaan && <Pill>Kustom</Pill>}
                    </div>
                    <div className="ui-teks-samar">{ringkasanPola(pola)}</div>
                  </div>
                  <div className="aksi-baris">
                    <button
                      type="button"
                      className="ui-tombol-bulat"
                      style={{ width: '2.1rem', height: '2.1rem' }}
                      aria-label={`Coba ${pola.nama}`}
                      onClick={() => padaCobaPola(pola)}
                    >
                      <Ikon nama={sedangBerjalan && aktif ? 'berhenti' : 'mulai'} kecil />
                    </button>
                    {!pola.bawaan && (
                      <>
                        <button
                          type="button"
                          className="ui-tombol-kecil"
                          onClick={() => muatUntukUbah(pola)}
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          className="ui-tombol-bulat"
                          style={{ width: '2.1rem', height: '2.1rem' }}
                          aria-label={`Hapus ${pola.nama}`}
                          onClick={() => setPolaHapus(pola)}
                        >
                          <Ikon nama="hapus" kecil />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className={`ui-tombol-kecil${aktif ? ' aktif' : ''}`}
                      onClick={() => padaPilihPola(pola.id)}
                    >
                      {aktif ? 'Dipakai' : 'Pilih'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="ui-kartu" aria-label="Editor pola kustom">
        <div className="kepala-kartu">
          <div>
            <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>
              {idEdit ? 'Ubah Pola Kustom' : 'Buat Pola Kustom'}
            </h2>
            <div className="ui-teks-samar">Ketuk kotak untuk ganti arah genjrengan</div>
          </div>
          <div style={{ width: '7.5rem' }}>
            <TabSegmen
              nilai={birama}
              labelAkses="Birama pola"
              pilihan={[
                { nilai: '4/4', label: '4/4' },
                { nilai: '3/4', label: '3/4' }
              ]}
              padaUbah={gantiBirama}
            />
          </div>
        </div>

        <form onSubmit={simpanEditor}>
          <input
            type="text"
            className="ui-input"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            maxLength={60}
            placeholder="Nama pola (contoh: Pola Nongkrong)"
            aria-label="Nama pola kustom"
          />

          <div className={`grid-editor-pola ${birama === '3/4' ? 'enam' : 'delapan'}`}>
            {langkah.map((aksi, idx) => (
              <button
                key={idx}
                type="button"
                className={`slot-pola ${aksi}`}
                onClick={() => ubahSlot(idx)}
              >
                <strong>{labelKetukan(idx)}</strong>
                <span>{labelLangkah(aksi)}</span>
              </button>
            ))}
          </div>

          <div className="baris-dua">
            <button type="button" className="ui-tombol" onClick={cobaEditor}>
              <Ikon nama={sedangBerjalan ? 'berhenti' : 'mulai'} kecil />
              Coba Bunyi
            </button>
            <button type="submit" className="ui-tombol ui-tombol-utama">
              {idEdit ? 'Perbarui' : 'Simpan Pola'}
            </button>
          </div>

          {idEdit && (
            <button
              type="button"
              className="ui-tombol-kecil"
              style={{ marginTop: '0.75rem', width: '100%' }}
              onClick={resetEditor}
            >
              Batal Ubah
            </button>
          )}
        </form>
      </section>

      <Konfirmasi
        terbuka={Boolean(polaHapus)}
        judul="Hapus Pola Kustom"
        pesan={polaHapus ? `Hapus pola "${polaHapus.nama}" dari perangkat?` : ''}
        labelSetuju="Hapus"
        bahaya
        padaBatal={() => setPolaHapus(null)}
        padaSetuju={() => {
          if (polaHapus) {
            padaHapusPolaKustom(polaHapus.id);
            if (idEdit === polaHapus.id) resetEditor();
          }
          setPolaHapus(null);
        }}
      />
    </div>
  );
}
