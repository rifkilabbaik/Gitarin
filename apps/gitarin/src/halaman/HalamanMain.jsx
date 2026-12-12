import { useMemo } from 'react';
import { BATAS_BPM, formatAngka, transposisiNamaNada } from '@shared/perhitungan.js';
import { cariChord, labelKategoriUtama } from '@shared/chord.js';
import { PILIHAN_SUARA, labelLangkah } from '@shared/pola.js';
import { DiagramFret, Ikon, Pilih, Pill, TabSegmen } from '@shared/ui/index.js';

function labelKetukan(indeks) {
  return indeks % 2 === 0 ? String(indeks / 2 + 1) : '&';
}

function ikonLangkah(jenis) {
  if (jenis === 'bawah') return <Ikon nama="panahBawah" kecil />;
  if (jenis === 'atas') return <Ikon nama="panahAtas" kecil />;
  if (jenis === 'mute') return <strong>X</strong>;
  if (jenis === 'petik-bass') return <strong>B</strong>;
  if (jenis === 'petik-3') return <strong>3</strong>;
  if (jenis === 'petik-2') return <strong>2</strong>;
  if (jenis === 'petik-1') return <strong>1</strong>;
  return <span>-</span>;
}

export function HalamanMain({
  chordAktif,
  chordAntre,
  slotChord,
  sedangBerjalan,
  langkahAktif,
  polaAktif,
  semuaPola,
  setelan,
  tampilFret,
  padaMulaiBerhenti,
  padaGenjrengManual,
  padaPilihChord,
  padaUbahSetelan,
  padaKetukTempo,
  padaBukaChord
}) {
  const pilihanPola = useMemo(
    () =>
      semuaPola.map((p) => ({
        nilai: p.id,
        label: p.nama,
        grup: p.bawaan ? 'Pola Bawaan' : 'Pola Kustom'
      })),
    [semuaPola]
  );

  const pilihanSuara = useMemo(
    () => PILIHAN_SUARA.map((s) => ({ nilai: s.id, label: s.nama })),
    []
  );

  const nadaBunyi =
    chordAktif && setelan.capo > 0
      ? `${transposisiNamaNada(chordAktif.akar, setelan.capo)}${chordAktif.akhiran}`
      : null;

  const langkah = polaAktif?.langkah || [];

  return (
    <div className="grid-main">
      <section className="ui-kartu area-pemutar" aria-label="Pemutar gitar">
        <div className="baris-chord-aktif">
          <div className="info-chord-aktif">
            <div className="kotak-chord-besar">{chordAktif?.nama || '-'}</div>
            <div style={{ minWidth: 0 }}>
              <div className="ui-judul" style={{ fontSize: '1.18rem' }}>
                {chordAktif?.sebutan || 'Pilih chord'}
              </div>
              <div className="ui-teks-samar">
                {nadaBunyi
                  ? `Bunyi: ${nadaBunyi} (Capo ${setelan.capo})`
                  : `${polaAktif?.nama || 'Pola'} | ${formatAngka(setelan.bpm)} BPM`}
              </div>
            </div>
          </div>
          <Pill varian={sedangBerjalan ? 'utama' : 'biasa'}>
            {sedangBerjalan ? 'Berjalan' : 'Siap'}
          </Pill>
        </div>

        <div className="aksi-putar">
          <button
            type="button"
            className="ui-tombol ui-tombol-utama"
            onClick={padaMulaiBerhenti}
          >
            <Ikon nama={sedangBerjalan ? 'berhenti' : 'mulai'} kecil />
            {sedangBerjalan ? 'Berhenti' : 'Mulai'}
          </button>
          <button
            type="button"
            className="ui-tombol"
            onPointerDown={() => padaGenjrengManual()}
            onClick={(e) => {
              if (e.detail === 0) padaGenjrengManual();
            }}
          >
            <Ikon nama="genjreng" kecil />
            Genjreng
          </button>
        </div>

        <div
          className="strip-langkah"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, langkah.length)}, 1fr)`,
            marginBottom: 0
          }}
          aria-label="Indikator langkah genjrengan"
        >
          {langkah.map((aksi, idx) => {
            const aktif = sedangBerjalan && langkahAktif === idx;
            const isi = aksi !== 'diam';
            return (
              <div
                key={`${idx}-${aksi}`}
                className={`kotak-langkah${isi ? ' isi' : ''}${aktif ? ' aktif' : ''}`}
                title={labelLangkah(aksi)}
              >
                {ikonLangkah(aksi)}
                <span>{labelKetukan(idx)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ui-kartu area-papan" aria-label="Papan chord">
        <div className="kepala-kartu">
          <div>
            <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>Papan Chord</h2>
            <div className="ui-teks-samar">
              {slotChord.length} chord | {setelan.namaSetAktif}
            </div>
          </div>
          <button type="button" className="ui-tombol-kecil" onClick={padaBukaChord}>
            <Ikon nama="atur" kecil />
            Atur Chord
          </button>
        </div>

        <div className="grid-chord">
          {slotChord.map((slot) => {
            const chord = cariChord(slot.chordId);
            if (!chord) return null;
            const aktif = chordAktif?.id === chord.id;
            const antre = chordAntre?.id === chord.id && !aktif;

            return (
              <button
                key={slot.chordId}
                type="button"
                className={`pad-chord${aktif ? ' aktif' : ''}${antre ? ' antre' : ''}`}
                aria-pressed={aktif}
                onPointerDown={() => padaPilihChord(chord.id)}
                onClick={(e) => {
                  if (e.detail === 0) padaPilihChord(chord.id);
                }}
              >
                {slot.tombol && <span className="lencana-key">{slot.tombol}</span>}
                <span className="nama-pad-chord">{chord.nama}</span>
                <span className="sub-pad-chord">{labelKategoriUtama(chord)}</span>
                {antre && <span className="lencana-antre">Berikutnya</span>}
              </button>
            );
          })}
        </div>

        <div className="info-pintasan-laptop">
          <div className="ui-teks-samar" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span>Pintasan:</span>
            <span className="kunci-kbd">{setelan.pintasanGlobal.putar}</span>
            <span>Mulai/Berhenti</span>
            <span className="kunci-kbd">{setelan.pintasanGlobal.genjreng}</span>
            <span>Genjreng</span>
            <span className="kunci-kbd">{setelan.pintasanGlobal.capoTurun}</span>
            <span className="kunci-kbd">{setelan.pintasanGlobal.capoNaik}</span>
            <span>Capo</span>
          </div>
        </div>
      </section>

      <section className="ui-kartu area-kontrol" aria-label="Pengaturan tempo dan pola">
        <div className="baris-tempo">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
            <span className="angka-bpm">{formatAngka(setelan.bpm)}</span>
            <span className="ui-teks-samar">BPM</span>
          </div>
          <div className="aksi-baris">
            <button
              type="button"
              className="ui-tombol-kecil"
              onClick={padaKetukTempo}
            >
              Ketuk Tempo
            </button>
            <button
              type="button"
              className={`ui-tombol-kecil${setelan.metronom ? ' aktif' : ''}`}
              aria-pressed={setelan.metronom}
              onClick={() => padaUbahSetelan({ metronom: !setelan.metronom })}
            >
              Metronom
            </button>
          </div>
        </div>

        <div className="baris-slider">
          <button
            type="button"
            className="ui-tombol-bulat"
            aria-label="Kurangi tempo"
            onClick={() => padaUbahSetelan({ bpm: Math.max(BATAS_BPM.min, setelan.bpm - 2) })}
          >
            <Ikon nama="kurang" kecil />
          </button>
          <input
            type="range"
            className="slider-bpm"
            min={BATAS_BPM.min}
            max={BATAS_BPM.max}
            value={setelan.bpm}
            aria-label="Tempo BPM"
            onChange={(e) => padaUbahSetelan({ bpm: Number(e.target.value) })}
          />
          <button
            type="button"
            className="ui-tombol-bulat"
            aria-label="Tambah tempo"
            onClick={() => padaUbahSetelan({ bpm: Math.min(BATAS_BPM.max, setelan.bpm + 2) })}
          >
            <Ikon nama="tambah" kecil />
          </button>
        </div>

        <div className="baris-dua" style={{ marginBottom: '0.85rem' }}>
          <Pilih
            nilai={setelan.polaId}
            pilihan={pilihanPola}
            labelAkses="Pilih pola genjrengan"
            padaUbah={(polaId) => padaUbahSetelan({ polaId })}
          />
          <Pilih
            nilai={setelan.suara}
            pilihan={pilihanSuara}
            labelAkses="Pilih suara gitar"
            padaUbah={(suara) => padaUbahSetelan({ suara })}
          />
        </div>

        <TabSegmen
          nilai={setelan.modePindah}
          labelAkses="Mode pindah chord"
          pilihan={[
            { nilai: 'langsung', label: 'Pindah Langsung' },
            { nilai: 'awal-bar', label: 'Tunggu Awal Bar' }
          ]}
          padaUbah={(modePindah) => padaUbahSetelan({ modePindah })}
        />

        {tampilFret && chordAktif && (
          <div className="kartu-fret">
            <div>
              <div style={{ fontSize: '0.94rem' }}>Diagram Fret: {chordAktif.nama}</div>
              <div className="ui-teks-samar">
                {chordAktif.gantung ? 'Bentuk gantung' : 'Bentuk terbuka'}
                {setelan.capo > 0 ? `, Capo ${setelan.capo}` : ''}
              </div>
            </div>
            <DiagramFret chord={chordAktif} capo={setelan.capo} />
          </div>
        )}
      </section>
    </div>
  );
}
