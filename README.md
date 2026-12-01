# Ruang Belajar — Bangun Ruang

**Versi online:** https://nurbaiti29.github.io/lms-bangun-ruang/

LMS Matematika satu halaman untuk materi bangun ruang: alur bertahap, materi, video, kuis, absensi, game, dan halaman progres. Tanpa framework dan tanpa server aplikasi; video diputar dari YouTube.

## Cara membuka

1. Klik dua kali `Buka LMS.bat` — server lokal dijalankan dan browser terbuka di `http://localhost:8765/`.
2. Atau buka `index.html` langsung di browser. Semua fitur berjalan tanpa internet kecuali pemutar video.

Server lokal dipakai agar `localStorage` dan pemutar video berperilaku normal. Jika port 8765 sedang dipakai, ubah angka port di `Buka LMS.bat` dan `server.ps1`.

## Alur tahap

| Tahap | Isi | Syarat selesai |
| --- | --- | --- |
| 1. Sisi datar | Materi kubus, balok, prisma, limas + Kuis 1 (6 soal) | Semua materi dibaca dan Kuis 1 ≥ 5/6 |
| 2. Sisi lengkung | Materi tabung, kerucut, bola + Kuis 2 (4 soal) | Semua materi dibaca dan Kuis 2 ≥ 3/4 |
| 3. Tantangan | Game cocokkan rumus | Skor game ≥ 40 |

Tahap berikutnya terkunci sampai tahap sebelumnya selesai. Halaman **Progres** menampilkan persen keseluruhan, checklist materi, nilai kuis, status tiap tahap, dan langkah berikutnya.

Rumus persen:

- Tahap sisi datar berbobot 45%, sisi lengkung 35%, tantangan 20%.
- Tahap materi + kuis: 60% dari materi dibaca, 40% dari nilai kuis.
- Tahap tantangan: skor game dibagi skor maksimal (60).
- Absensi dicatat terpisah dan tidak masuk persen.

Mode simulasi di halaman Progres membuka semua tahap tanpa menambah persen, untuk mencoba fitur tanpa menyelesaikan prasyarat.

## Fitur

| Bagian | Isi |
| --- | --- |
| Masuk | Nama, kelas, sekolah; disimpan di perangkat. Tanpa kata sandi. |
| Beranda | Sapaan, langkah berikutnya, kartu modul, dan ringkasan progres. |
| Materi | 7 bangun ruang dikelompokkan per tahap. Rumus, contoh soal, dan kalkulator volume/luas permukaan. |
| Video | 4 video pilihan dengan pemutar tertanam dan tautan ke YouTube. |
| Kuis | Dua kuis per tahap, pembahasan langsung, nilai terbaik, ulasan jawaban, dan syarat lulus 70%. |
| Progres | Persen keseluruhan, status tahap, checklist materi, nilai kuis, skor game, langkah berikutnya. |
| Absensi | Kode sesi 6 digit berganti tiap 90 detik; mode guru menampilkan kode, daftar hadir, salin CSV, reset. |
| Game | Tahap 3: cocokkan bangun dengan rumus volume, 75 detik, skor terbaik. |
| XP & badge | XP dari kuis, game, dan absensi; badge Penjelajah Baru, Detektif Rumus, Master Bangun Ruang. |

## Struktur folder

```
lms-bangun-ruang/
├── index.html
├── Buka LMS.bat
├── server.ps1
├── README.md
├── css/style.css
├── js/app.js
└── assets/fonts/jost-latin.woff2
```

## Catatan teknis

- Tampilan memakai gaya Memphis: palet pink, kuning, teal, periwinkle, coral, dan aqua; kartu miring dengan bayangan offset; font Jost dimuat lokal dari `assets/fonts`.
- Navigasi hash: `#beranda`, `#materi`, `#video`, `#kuis`, `#progres`, `#absensi`, `#game`.
- Data disimpan di `localStorage` kunci `lms-br-v1`: profil, XP, materi dibaca, nilai per kuis (`stageQuiz`), skor game, absensi, dan preferensi mode simulasi.
- Kode absensi diturunkan dari tanggal dan periode 90 detik; kode periode sebelumnya masih diterima.
- Rumus dan kunci kuis diverifikasi manual; kalkulator memakai π = 3,14.
- Video dimuat dari `youtube-nocookie.com`; tanpa jaringan, kartu video tetap tampil tetapi pemutar tidak berjalan.

## Keterbatasan

- Satu perangkat, satu profil. Belum ada akun guru/siswa di server, jadi daftar hadir dan progres hanya mencakup aktivitas di perangkat itu.
- Guru belum bisa melihat progres beberapa siswa sekaligus; data contoh multi-siswa belum ada.
- Mode guru dan mode simulasi hanya untuk tampilan; belum ada autentikasi.
- Kode sesi berbasis jam perangkat, bukan server.
- Belum ada bank soal yang bisa diedit, unggahan materi, atau sinkronisasi antarperangkat.