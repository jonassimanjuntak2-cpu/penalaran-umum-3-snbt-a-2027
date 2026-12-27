# Penalaran Umum Gacor Mister Jonas 3

Aplikasi web latihan dan try out **SNBT 2027 — Penalaran Umum** berbasis React, TypeScript, dan Vite. Seluruh fitur inti (bank 30 soal HOTS, visualisasi grafik/tabel interaktif, pembahasan mendalam, penyimpanan otomatis `localStorage`, narator dwibahasa via Web Speech API, mode fullscreen, dan estimasi skor IRT 2PL rentang 200–800) berjalan sepenuhnya di sisi klien tanpa API key eksternal atau database berbayar.

## Fitur Utama

- **Cover Premium SNBT 2027** dengan input nama peserta, pilihan durasi try out (default 30 menit), Mode Latihan, Mode Try Out, dan tombol Lanjutkan Progres otomatis.
- **30 Soal HOTS Terverifikasi** yang mempertahankan jumlah, urutan, bentuk soal, jumlah opsi (A–E), dan jenis stimulus asli (paragraf, tabel evaluasi B/S, daftar pernyataan, kode bahasa buatan, grafik batang ganda, scatter plot, tabel tren produksi, dan grafik garis majemuk).
- **Outline Gelombang Mekanis Aktif** yang mengalir halus pada tepi kotak soal dengan variasi palet warna antarslide serta dukungan `prefers-reduced-motion` dan tombol pengurangan animasi.
- **Narator Dwibahasa (Indonesia & Inggris)** menggunakan Web Speech API dengan deteksi bahasa per bagian teks, pengaturan kecepatan baca, serta kunci otomatis pada pembahasan selama mode Try Out.
- **Estimasi Skor IRT Latihan (2PL)** rentang 200–800 menggunakan estimasi *Maximum A Posteriori (MAP)* yang stabil untuk semua kondisi jawaban (termasuk semua benar, semua salah, maupun kosong).

## Instalasi & Pengujian Lokal

```bash
npm install
npm run dev
```

Untuk memeriksa build produksi secara lokal:

```bash
npm run build
npm run preview
```

Untuk menjalankan unit test logika IRT, narator dwibahasa, dan integritas bank soal:

```bash
npx tsx --test src/utils/irt.test.ts
```

## Pengaturan Deploy ke Vercel

1. Push repositori ini ke GitHub.
2. Impor proyek di dashboard Vercel.
3. Gunakan pengaturan berikut:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. `vercel.json` sudah disertakan untuk menangani rewrite SPA. Tidak diperlukan environment variable tambahan untuk fungsi utama aplikasi.
