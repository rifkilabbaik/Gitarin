import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirIni = path.dirname(fileURLToPath(import.meta.url));
const folderTujuan = path.resolve(dirIni, '../apps/gitarin/public/suara');
const BASIS_URL = 'https://fastly.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples';

const PETA_UNDUH = {
  'akustik-steel': {
    sumber: 'guitar-acoustic',
    nada: [
      ['40', 'E2'], ['43', 'G2'], ['46', 'As2'], ['49', 'Cs3'],
      ['52', 'E3'], ['55', 'G3'], ['58', 'As3'], ['61', 'Cs4'],
      ['64', 'E4'], ['67', 'G4'], ['70', 'As4'], ['73', 'Cs5']
    ]
  },
  'akustik-nylon': {
    sumber: 'guitar-nylon',
    nada: [
      ['40', 'E2'], ['44', 'Gs2'], ['47', 'B2'], ['50', 'D3'],
      ['52', 'E3'], ['55', 'G3'], ['57', 'A3'], ['61', 'Cs4'],
      ['64', 'E4'], ['68', 'Gs4'], ['71', 'B4'], ['74', 'D5']
    ]
  },
  'elektrik-clean': {
    sumber: 'guitar-electric',
    nada: [
      ['40', 'E2'], ['42', 'Fs2'], ['45', 'A2'], ['48', 'C3'],
      ['51', 'Ds3'], ['54', 'Fs3'], ['57', 'A3'], ['60', 'C4'],
      ['63', 'Ds4'], ['66', 'Fs4'], ['69', 'A4'], ['72', 'C5'],
      ['75', 'Ds5']
    ]
  }
};

async function ambilDenganUlang(url) {
  const host = [
    url,
    url.replace('fastly.jsdelivr.net', 'cdn.jsdelivr.net'),
    url.replace('fastly.jsdelivr.net', 'gcore.jsdelivr.net')
  ];
  for (let putaran = 0; putaran < 3; putaran += 1) {
    const target = host[putaran % host.length];
    try {
      const res = await fetch(target, { signal: AbortSignal.timeout(15000) });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch {
      // Coba mirror berikutnya
    }
  }
  throw new Error(`Gagal mengunduh ${url}`);
}

async function utama() {
  let totalByte = 0;
  let totalFile = 0;

  for (const [idSuara, konfigurasi] of Object.entries(PETA_UNDUH)) {
    const dirSuara = path.join(folderTujuan, idSuara);
    fs.mkdirSync(dirSuara, { recursive: true });
    let byteSuara = 0;

    for (const [midi, namaFile] of konfigurasi.nada) {
      const tujuan = path.join(dirSuara, `${midi}.mp3`);
      if (!fs.existsSync(tujuan)) {
        const url = `${BASIS_URL}/${konfigurasi.sumber}/${namaFile}.mp3`;
        const isi = await ambilDenganUlang(url);
        fs.writeFileSync(tujuan, isi);
      }
      byteSuara += fs.statSync(tujuan).size;
      totalFile += 1;
    }

    totalByte += byteSuara;
    process.stdout.write(`${idSuara}: ${konfigurasi.nada.length} file (${Math.round(byteSuara / 1024)} KB)\n`);
  }

  process.stdout.write(`Total: ${totalFile} file (${(totalByte / (1024 * 1024)).toFixed(2)} MB)\n`);
}

utama();
