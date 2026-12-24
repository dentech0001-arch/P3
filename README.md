# SIPANTAS

Prototipe kedisiplinan SMP Nusantara. Dasbor, lambang, dan ilustrasi mengacu pada proyek P2. Jalankan `npm ci` lalu `npm run dev`. Gunakan `npm run build` untuk memeriksa TypeScript dan membuat paket produksi.

## Demo dalam satu tab

1. Sebagai Guru, pilih Input Pelanggaran untuk Raka Pratama atau Nadia Putri. Lengkapi kronologi dan kirim.
2. Pilih Ganti Peran di bagian bawah menu. Sebagai Guru BK, buka laporan terbaru lalu verifikasi. Hanya laporan terverifikasi atau selesai yang menambah poin.
3. Sebagai Orang Tua, lihat laporan kedua anak tersebut, tandai dibaca atau ajukan klarifikasi. Guru BK bisa mencatat tindak lanjut yang terlihat oleh keluarga.
4. Wali Kelas melihat VII A. Kepala Sekolah melihat rekap sekolah. Kedua admin dapat mengubah bobot untuk laporan baru di Tata Tertib.

Semua akun merupakan simulasi tanpa autentikasi. Data berada di sessionStorage tab yang sama. Tutup tab dan buka sesi baru untuk memulai ulang. Jangan gunakan data siswa asli.

## Ekstrakurikuler

Buka **Informasi sekolah → Ekstrakurikuler**. Guru dan kedua admin dapat mencatat, memperbaiki, menghapus, dan mengekspor data. Kepala sekolah dapat melihat dan mengekspor. Guru BK dapat melihat semua data. Tampilan wali kelas dan orang tua membatasi daftar siswa sesuai kelas atau anak yang terhubung.

- **Daftar ekskul** memuat pembina, jadwal dan lokasi latihan, serta anggota. Ekskul yang masih terhubung ke lomba tidak bisa dihapus.
- **Jadwal lomba** memuat lomba yang belum memiliki hasil. Klik nama lomba untuk melihat detail. Mulai hari pelaksanaan, gunakan **Catat hasil** untuk memindahkannya ke riwayat dengan peserta yang sama. Coba dengan Lomba Tingkat Penggalang. Catatan lomba juga terlihat oleh orang tua peserta.
- **Riwayat kejuaraan** memuat hasil, termasuk partisipasi tanpa juara. Gunakan **Tambah kejuaraan** untuk memasukkan hasil lama tanpa membuat jadwal terlebih dahulu.

**Ekspor Excel** mengunduh data dari tab aktif sesuai pencarian dan filter. Untuk rekap satu semester, masukkan tanggal awal dan akhir (keduanya termasuk). File .xlsx memuat satu lembar ringkasan dan satu lembar rincian anggota atau peserta dengan NIS dan kelas. Pencarian nama memilih ekskul atau lomba yang cocok, sehingga semua anggota atau peserta entri tersebut ikut diekspor. Ekspor sebelum menutup tab karena data demo tidak tersimpan di server.

### Uji ekspor

Jalankan `npm run build` lalu `npm run preview -- --port 4173`. Di terminal lain, gunakan Python dengan paket `playwright` dan `openpyxl` beserta Chromium (`python -m playwright install chromium`), lalu jalankan `python tests/ekskul.py`. Bila menggunakan Chromium sistem, atur variabel `CHROMIUM` ke lokasi executable. Pengujian membuat data di sesi browser terpisah dan membaca ulang ketiga jenis berkas Excel.
