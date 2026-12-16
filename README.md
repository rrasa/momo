# MOMO · Your Little Desktop Companion

[**Buka MOMO di browser**](https://momo-sage-five.vercel.app/) · Tanpa instalasi atau login

![Kamar Momo dan timer Pomodoro](preview.jpg)

Mulai sesi fokus, beri makan Momo, lalu centang kebiasaan harianmu. Setiap 100 XP menaikkan level Momo. Buka Statistik untuk melihat menit fokus dan progres tujuh hari terakhir.

## Menjalankan proyek

Teman fokus berbentuk kucing 3D. Jalankan dengan Node.js 22.12+ dan npm.

    npm ci
    npm run dev

Untuk mencoba hasil produksi, jalankan npm run build kemudian npm run preview.

Klik Momo untuk mengelus, atau bola untuk bermain. Momo tidur setelah 75 detik tanpa interaksi di halaman. Dekorasi mengganti warna dinding, tirai, karpet dan gambar dinding. Tombol roda gigi mengatur durasi sesi serta target harian.

Progres tersimpan di localStorage per browser dan alamat web. Timer mengacu ke waktu selesai lokal. Jika halaman ditutup, penyelesaian dicatat saat kembali ke alamat yang sama. Statistik memakai tanggal lokal untuk tujuh hari terakhir. Tidak ada akun, sinkronisasi, atau notifikasi di luar halaman.

Three.js, Lucide, Nunito, Vite. Tampilan 3D membutuhkan WebGL 2.

