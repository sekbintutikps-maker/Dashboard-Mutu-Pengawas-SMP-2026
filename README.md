# SIM-MUTU SMP JEMBER

**Sistem Informasi Manajemen Mutu Pengawas Sekolah Menengah Pertama Kabupaten Jember**  
Dinas Pendidikan Kabupaten Jember

## Status Pengembangan: TAHAP 1 (Tampilan dan Struktur)

Aplikasi pada Tahap 1 menyajikan seluruh antarmuka, struktur navigasi, tata letak responsif, formulir rancangan, validasi awal, serta alur peran **Admin Kabupaten** dan **Pengawas SMP** menggunakan data demonstrasi berlabel **DEMO**.

> **Catatan Arsitektur & Kompatibilitas Lingkungan**  
> Lingkungan pratinjau Google AI Studio menggunakan **React + Vite + TypeScript + Tailwind CSS v4** (SPA) dengan `server.ts` Express opsional. Oleh karena itu, Tahap 1 dibangun menggunakan React + Vite + TypeScript modular agar berjalan langsung di AI Studio sekaligus siap dikemas ke GitHub, di-deploy ke Vercel (preset Vite), dan dihubungkan ke **Supabase (PostgreSQL, Auth, Storage, RLS)** pada Tahap 2 tanpa merombak struktur komponen.

## Cara Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Aplikasi berjalan pada `http://localhost:3000`.

Untuk pengujian logika unit dan pemeriksaan tipe TypeScript:

```bash
npx tsx --test src/utils/simMutuLogic.test.ts
npm run lint
npm run build
```

## Modul yang Tersedia (Tahap 1)

1. **Dashboard Beranda** (adaptif antara agregat Admin Kabupaten dan cakupan pribadi/binaan Pengawas SMP)
2. **Manajemen Data Pengawas SMP**
3. **Rencana Kerja Tahunan (RKT) & Kalender 12 Bulan**
4. **Rencana Pendampingan Sekolah** (terhubung ke RKT)
5. **Laporan Pendampingan Pengawas** (filter pengawas/sekolah/bulan/tahun, pratinjau cetak, ekspor CSV)
6. **Database Sekolah SMP Kab. Jember** (validasi NPSN unik anti-duplikasi)
7. **Dokumen Administrasi Sekolah** (klasifikasi `JANGAN PUBLIK`, baca lintas pengawas, ubah khusus binaan/Admin)
8. **Praktik Baik Pengawasan**
9. **Praktik Baik & Program Unggulan Sekolah**
10. **Perpustakaan Digital Regulasi Pendidikan** (status verifikasi & keberlakuan terpisah, peringatan diubah/dicabut)
11. **Pusat Materi Pelatihan Pengawas**
12. **Laporan & Analisis**
13. **Verifikasi Dokumen & Audit Log**
14. **Pengaturan Aplikasi & Rancangan Backup**

## Deployment ke Vercel (Persiapan Tahap 2 & 3)

1. Simpan repositori ke GitHub organisasi Dinas Pendidikan / MKPS SMP Kabupaten Jember.
2. Hubungkan repositori ke Vercel dengan **Framework Preset: Vite**, Build Command `npm run build`, Output Directory `dist`.
3. Tambahkan Environment Variables Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) dari `.env.example` saat Tahap 2 dimulai. Jangan pernah menempatkan `SUPABASE_SERVICE_ROLE_KEY` pada variabel `VITE_*` frontend.
