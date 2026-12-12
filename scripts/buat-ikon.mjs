import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dirIni = path.dirname(fileURLToPath(import.meta.url));
const folderTujuan = path.resolve(dirIni, '../apps/gitarin/public');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buatChunk(tipe, data) {
  const tipeBuf = Buffer.from(tipe, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const isi = Buffer.concat([tipeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(isi), 0);
  return Buffer.concat([lenBuf, isi, crcBuf]);
}

function jarakSegmen(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const panjangKuadrat = dx * dx + dy * dy;
  let t = 0;
  if (panjangKuadrat > 0) {
    t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / panjangKuadrat));
  }
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function jarakLingkaranKosong(px, py, cx, cy, r) {
  return Math.abs(Math.hypot(px - cx, py - cy) - r);
}

function buatPngIkon(ukuran, maskable = false) {
  const mentah = Buffer.alloc((ukuran * 4 + 1) * ukuran);
  const latar = [217, 119, 6];
  const putih = [255, 255, 255];

  // Skala sedikit mengecil pada maskable agar ikon aman di semua bentuk potongan OS
  const skala = maskable ? 0.72 : 0.86;
  const tebal = 0.068;

  for (let y = 0; y < ukuran; y += 1) {
    const awalBaris = y * (ukuran * 4 + 1);
    mentah[awalBaris] = 0;

    for (let x = 0; x < ukuran; x += 1) {
      const nx = ((x + 0.5) / ukuran - 0.5) / skala + 0.5;
      const ny = ((y + 0.5) / ukuran - 0.5) / skala + 0.5;

      const d1 = jarakSegmen(nx, ny, 0.42, 0.68, 0.42, 0.28);
      const d2 = jarakSegmen(nx, ny, 0.42, 0.28, 0.74, 0.22);
      const d3 = jarakSegmen(nx, ny, 0.74, 0.22, 0.74, 0.58);
      const d4 = jarakLingkaranKosong(nx, ny, 0.33, 0.68, 0.095);
      const d5 = jarakLingkaranKosong(nx, ny, 0.65, 0.61, 0.095);

      const jarak = Math.min(d1, d2, d3, d4, d5);
      const lebarPiksel = 1 / (ukuran * skala);
      const batas = tebal / 2;
      const t = Math.max(0, Math.min(1, (batas + lebarPiksel - jarak) / (2 * lebarPiksel)));

      const r = Math.round(latar[0] + (putih[0] - latar[0]) * t);
      const g = Math.round(latar[1] + (putih[1] - latar[1]) * t);
      const b = Math.round(latar[2] + (putih[2] - latar[2]) * t);

      const pos = awalBaris + 1 + x * 4;
      mentah[pos] = r;
      mentah[pos + 1] = g;
      mentah[pos + 2] = b;
      mentah[pos + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ukuran, 0);
  ihdr.writeUInt32BE(ukuran, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(mentah, { level: 9 });
  const tanda = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  return Buffer.concat([
    tanda,
    buatChunk('IHDR', ihdr),
    buatChunk('IDAT', idat),
    buatChunk('IEND', Buffer.alloc(0))
  ]);
}

fs.mkdirSync(folderTujuan, { recursive: true });
fs.writeFileSync(path.join(folderTujuan, 'ikon-192.png'), buatPngIkon(192, false));
fs.writeFileSync(path.join(folderTujuan, 'ikon-512.png'), buatPngIkon(512, true));
