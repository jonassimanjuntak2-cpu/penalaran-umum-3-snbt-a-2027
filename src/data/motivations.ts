import { WavePalette } from '../types/exam';

export interface SlideMotivation {
  header: string;
  footer: string;
}

/** 30 unique, funny, positive, SNBT-2027-relevant motivational lines for each slide */
export const SLIDE_MOTIVATIONS: SlideMotivation[] = [
  {
    header: 'Logika tajam, distraktor tumbang!',
    footer: 'Napas dulu, soalnya nggak lari — yang lari cuma mantan.',
  },
  {
    header: 'Baca pelan, nalar cepat, PTN makin dekat.',
    footer: 'Jangan pilih B cuma karena hurufnya paling sopan.',
  },
  {
    header: 'Premis dipegang, asumsi liar dibuang.',
    footer: 'Overthinking boleh, asal buat cari celah logika, bukan chat dia.',
  },
  {
    header: 'Tabel B/S nggak seram kalau dibaca satu-satu.',
    footer: 'Teliti hari ini, senyum lebar saat pengumuman SNBT 2027.',
  },
  {
    header: 'Modus Tollens jalan, skor aman.',
    footer: 'Kalau kamu konsisten latihan, hasilnya bukan kebetulan.',
  },
  {
    header: 'Cari penyebab asli, bukan alasan klasik.',
    footer: 'Kopi boleh pahit, perjuangan menuju kampus impian jangan.',
  },
  {
    header: 'Kata "pasti salah" itu sinyal alarm ketelitian.',
    footer: 'Distraktor cantik itu cuma ilusi, tetap setia sama teks.',
  },
  {
    header: 'Fokus inti manfaat, bukan lompatan imajinasi.',
    footer: 'Otak kayak otot: makin dilatih, makin susah dibohongi soal.',
  },
  {
    header: 'Ingat: akibat gagal belum tentu sebab tunggalnya gagal.',
    footer: 'Satu soal sulit bukan akhir dunia, cuma pemanasan neuron.',
  },
  {
    header: 'Serang klaimnya, jangan terpancing kalimat manis.',
    footer: 'Skor tinggi dibangun dari kebiasaan mengecek ulang.',
  },
  {
    header: 'Negasi implikasi: syarat terpenuhi, hasil malah ingkar.',
    footer: 'Janji palsu gampang dikenali kalau sudah jago logika.',
  },
  {
    header: 'Argumen kuat butuh bukti yang pas sasaran.',
    footer: 'Jangan asal klik, pastikan alasanmu bisa dipertahankan.',
  },
  {
    header: 'Rantai logika itu seperti domino, ikuti arahnya.',
    footer: 'Lelah sebentar boleh, menyerah jangan dulu!',
  },
  {
    header: 'Data cukup itu bukan yang paling ramai, tapi yang paling perlu.',
    footer: 'Minimalis dalam informasi, maksimal dalam ketepatan.',
  },
  {
    header: 'Pecahkan polanya, bukan kepalanya!',
    footer: 'Bahasa asing saja bisa ditebak polanya, apalagi masa depanmu.',
  },
  {
    header: 'Hati-hati diagram Venn: irisan itu belum tentu pasti.',
    footer: 'Jangan menyimpulkan cinta bertepuk sebelah tangan tanpa bukti.',
  },
  {
    header: 'Cocokkan kedua pernyataan sebelum mengunci opsi.',
    footer: 'Dua benar lebih kuat daripada satu setengah ragu.',
  },
  {
    header: 'Bandingkan dua klaim tanpa terbawa perasaan.',
    footer: 'Netral di depan argumen, tegas di depan jawaban benar.',
  },
  {
    header: 'Urutkan sebab-akibat biar nggak ketuker arah.',
    footer: 'Jalan menuju PTN impian butuh peta logika yang rapi.',
  },
  {
    header: 'Kontraposisi itu teman sejati pejuang SNBT.',
    footer: 'Balik posisinya, negasikan keduanya, ketemu jawabannya!',
  },
  {
    header: 'Nominal besar belum tentu persentase tertinggi.',
    footer: 'Grafik bisa menipu mata, tapi tidak bisa menipu hitungan.',
  },
  {
    header: 'Kecepatan itu jarak bagi waktu, bukan siapa paling jauh.',
    footer: 'Ngebut di jalan salah tetap saja ketinggalan.',
  },
  {
    header: 'Baca tren dari awal sampai akhir, jangan setengah.',
    footer: 'Performa naik bertahap itu ciri calon mahasiswa tangguh.',
  },
  {
    header: 'Jumlahkan seluruh garis, jangan terkecoh satu yang turun.',
    footer: 'Rezeki skor kadang tersembunyi di grafik yang kelihatan ribet.',
  },
  {
    header: 'Pertumbuhan berlipat dua bikin angka cepat meledak.',
    footer: 'Usaha kecil yang rutin juga berlipat ganda hasilnya!',
  },
  {
    header: 'Paket terbesar belum tentu paling hemat per satuan.',
    footer: 'Pintar atur uang di soal, pintar juga atur waktu di ujian.',
  },
  {
    header: 'Kunci rasio yang tetap, baru hitung sisanya.',
    footer: 'Yang ditanya tambahan atau total? Baca ujung soalnya!',
  },
  {
    header: 'Sisa dari sisa — teliti titik mulainya.',
    footer: 'Selangkah demi selangkah, Pos Puncak pasti tercapai.',
  },
  {
    header: 'Samakan bentuk pecahan dulu sebelum membandingkan.',
    footer: 'Jangan tertipu angka kelihatan besar padahal nilainya kecil.',
  },
  {
    header: 'Soal terakhir! Tutup dengan fokus paling tajam.',
    footer: 'Yang dikejar skor, bukan bayangan mantan. Gas SNBT 2027!',
  },
];

/** Harmonious outline wave palettes cycling across slides */
export const WAVE_PALETTES: WavePalette[] = [
  {
    name: 'Crimson Electric',
    c1: '#c8102e',
    c2: '#2563eb',
    c3: '#d97706',
    glow: 'rgba(200, 16, 46, 0.30)',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-700',
  },
  {
    name: 'Sapphire Gold',
    c1: '#2563eb',
    c2: '#0ea5e9',
    c3: '#c9971f',
    glow: 'rgba(37, 99, 235, 0.30)',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
  },
  {
    name: 'Emerald Cyan',
    c1: '#059669',
    c2: '#0284c7',
    c3: '#d97706',
    glow: 'rgba(5, 150, 105, 0.28)',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
  },
  {
    name: 'Indigo Crimson',
    c1: '#4f46e5',
    c2: '#c8102e',
    c3: '#0ea5e9',
    glow: 'rgba(79, 70, 229, 0.30)',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
  },
  {
    name: 'Amber Cobalt',
    c1: '#d97706',
    c2: '#1d4ed8',
    c3: '#e11d48',
    glow: 'rgba(217, 119, 6, 0.28)',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
  },
  {
    name: 'Teal Garnet',
    c1: '#0d9488',
    c2: '#2563eb',
    c3: '#be123c',
    glow: 'rgba(13, 148, 136, 0.28)',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700',
  },
];

export function getWavePalette(slideIndex: number): WavePalette {
  const safe = Math.abs(Math.floor(slideIndex));
  return WAVE_PALETTES[safe % WAVE_PALETTES.length];
}

export function getSlideMotivation(slideIndex: number): SlideMotivation {
  const safe = Math.abs(Math.floor(slideIndex));
  return SLIDE_MOTIVATIONS[safe % SLIDE_MOTIVATIONS.length];
}
