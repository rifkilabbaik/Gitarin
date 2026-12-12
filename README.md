# Gitarin

Gitarin adalah aplikasi web progresif (PWA) gitar virtual dengan pengatur tempo, pola genjrengan, dan papan chord kustom untuk HP serta laptop.

## Definisi angka dan perhitungan
- **Tempo (BPM)**: Rentang 40 sampai 200 ketukan per menit (bawaan 96 BPM).
- **Durasi langkah genjrengan**: `60000 / (BPM * 2)` milidetik (subdivisi nada seperdelapan; contoh: 120 BPM menghasilkan 250 ms per langkah).
- **Tap Tempo**: Rata-rata selisih antar ketukan (mengabaikan jeda di atas 2.000 ms), dikonversi ke `60000 / rataInterval` dan dijepit ke 40 sampai 200 BPM.
- **Nada dan Capo**: Penalaan standar 6 senar gitar (E2=40, A2=45, D3=50, G3=55, B3=59, E4=64) ditambah fret chord dan nilai Capo (0 sampai 7 fret), lalu dicocokkan ke sample rekaman gitar terdekat dengan rasio kecepatan `2^((midiTarget - midiSample) / 12)`.
- **Audio dan Sustain**: Memakai sample rekaman gitar lokal untuk Akustik Steel, Akustik Nylon, dan Elektrik Clean dengan sustain alami hingga 5 detik, dering menyatu pada chord sama, serta redaman halus saat berpindah chord.

## Menjalankan secara lokal
1. Pasang paket: `npm install`
2. Jalankan server pengembangan: `npm run dev`
3. Jalankan tes otomatis: `npm test`
4. Bangun versi produksi: `npm run build`

## Deploy ke GitHub Pages
Workflow otomatis berada di `.github/workflows/deploy.yml`. Setiap push ke branch `main` menjalankan tes, membangun bundel produksi dengan `VITE_BASE_PATH` sesuai nama repositori, lalu menerbitkannya ke GitHub Pages.

Aplikasi ini berjalan penuh di browser tanpa backend, tanpa login, dan tanpa kunci rahasia.
