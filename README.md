# SiPustaka Web (ReactJS + Vite + Tailwind CSS)

Aplikasi frontend ReactJS untuk mengonsumsi REST API Laravel SiPustaka (Tugas Praktikum Modul 12 Nomor 1).

## Cara Menjalankan

1. Pastikan backend Laravel SiPustaka (Modul 11) sudah berjalan di `http://localhost:8000` dan berkas `.env` Laravel sudah mengizinkan frontend:
   ```env
   FRONTEND_URL=http://localhost:5173
   ```
2. Masuk ke folder project (ganti `nim` dengan NIM Anda jika diperlukan), lalu pasang dependensi:
   ```bash
   npm install
   ```
3. Pastikan berkas `.env` pada root project berisi:
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Untuk build produksi:
   ```bash
   npm run build
   npm run preview
   ```

## Fitur Utama

- **Autentikasi Sanctum**: Registrasi (`POST /api/auth/register`), Login (`POST /api/auth/login`), Cek sesi (`GET /api/auth/me`), dan Logout (`POST /api/auth/logout`).
- **Katalog Buku Publik**: Daftar buku (`GET /api/books`) dan detail buku (`GET /api/books/{id}`) dapat diakses tanpa login.
- **CRUD Buku & Upload Sampul**: Tambah (`POST /api/books`), ubah (`POST /api/books/{id}` + `_method=PATCH`), dan hapus (`DELETE /api/books/{id}`) hanya muncul setelah login. Mendukung upload sampul (`.jpg`, `.jpeg`, `.png`, maks. 2 MB) dengan pratinjau langsung serta tampilan sampul dari `GET /api/books/{id}/cover`.
- **Peminjaman Buku (ProtectedRoute)**: Pengguna yang login dapat meminjam buku (`POST /api/loans`), melihat daftar peminjaman miliknya (`GET /api/loans`), mengubah status menjadi `"Dikembalikan"` (`PATCH /api/loans/{id}`), dan menghapus peminjamannya sendiri (`DELETE /api/loans/{id}`).
- **Penanganan Error**: Menangani status `401`, `403`, `404`, `409`, `422`, serta kondisi server tidak dapat dihubungi.
