-- =============================================================================
-- SIM-MUTU SMP JEMBER — RANCANGAN SKEMA POSTGRESQL & ROW LEVEL SECURITY (TAHAP 2)
-- 23 Tabel Relasional + UUID + Audit + Kebijakan Keamanan Akses
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  nip TEXT UNIQUE,
  email TEXT NOT NULL,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_roles
CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'pengawas')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- 3. supervisors
CREATE TABLE IF NOT EXISTS supervisors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES profiles(id) ON DELETE SET NULL,
  nama_lengkap TEXT NOT NULL,
  nip TEXT NOT NULL UNIQUE,
  nuptk TEXT,
  nomor_hp TEXT,
  email TEXT,
  foto_profil TEXT,
  pangkat_golongan TEXT,
  jabatan TEXT,
  jenjang_binaan TEXT NOT NULL DEFAULT 'SMP',
  wilayah_kerja TEXT NOT NULL,
  pendidikan_terakhir TEXT,
  riwayat_pelatihan JSONB NOT NULL DEFAULT '[]'::jsonb,
  riwayat_jabatan JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Aktif',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. schools
CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  npsn TEXT NOT NULL UNIQUE CHECK (npsn ~ '^[0-9]{8}$'),
  nama_sekolah TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Negeri', 'Swasta')),
  kecamatan TEXT NOT NULL,
  desa_kelurahan TEXT,
  alamat TEXT,
  nama_kepala_sekolah TEXT,
  jumlah_guru INTEGER NOT NULL DEFAULT 0,
  jumlah_tendik INTEGER NOT NULL DEFAULT 0,
  jumlah_peserta_didik INTEGER NOT NULL DEFAULT 0,
  akreditasi TEXT,
  email_sekolah TEXT,
  nomor_telepon TEXT,
  foto_sekolah TEXT,
  status_verifikasi TEXT NOT NULL DEFAULT 'Menunggu verifikasi',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. supervisor_school_assignments (riwayat penugasan binaan)
CREATE TABLE IF NOT EXISTS supervisor_school_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  tahun_penetapan INTEGER NOT NULL,
  tanggal_mulai DATE NOT NULL,
  tanggal_selesai DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. annual_work_plans
CREATE TABLE IF NOT EXISTS annual_work_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  tahun INTEGER NOT NULL,
  dasar_penyusunan TEXT,
  tujuan_umum TEXT,
  sasaran_umum TEXT,
  status TEXT NOT NULL DEFAULT 'Aktif',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. annual_work_plan_items
CREATE TABLE IF NOT EXISTS annual_work_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_plan_id UUID NOT NULL REFERENCES annual_work_plans(id) ON DELETE CASCADE,
  program_kerja TEXT NOT NULL,
  kegiatan TEXT NOT NULL,
  indikator_keberhasilan TEXT,
  jadwal_bulanan INTEGER[] NOT NULL DEFAULT '{}',
  target TEXT,
  hasil_diharapkan TEXT,
  penanggung_jawab TEXT,
  keterangan TEXT,
  status_pelaksanaan TEXT NOT NULL DEFAULT 'Belum Mulai',
  persentase_capaian INTEGER NOT NULL DEFAULT 0 CHECK (persentase_capaian BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. mentoring_plans
CREATE TABLE IF NOT EXISTS mentoring_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_plan_item_id UUID REFERENCES annual_work_plan_items(id) ON DELETE SET NULL,
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  tahun_pelajaran TEXT NOT NULL,
  semester TEXT NOT NULL CHECK (semester IN ('Ganjil', 'Genap')),
  fokus_pendampingan TEXT NOT NULL,
  kondisi_awal TEXT,
  identifikasi_masalah TEXT,
  tujuan_pendampingan TEXT,
  strategi_pendampingan TEXT,
  status TEXT NOT NULL DEFAULT 'Aktif',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. mentoring_plan_items
CREATE TABLE IF NOT EXISTS mentoring_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentoring_plan_id UUID NOT NULL REFERENCES mentoring_plans(id) ON DELETE CASCADE,
  langkah_kegiatan TEXT NOT NULL,
  jadwal TEXT,
  indikator_keberhasilan TEXT,
  target_perubahan TEXT,
  bukti_diperlukan TEXT,
  urutan INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. mentoring_reports
CREATE TABLE IF NOT EXISTS mentoring_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentoring_plan_id UUID REFERENCES mentoring_plans(id) ON DELETE SET NULL,
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  tanggal_kegiatan DATE NOT NULL,
  bentuk_kegiatan TEXT NOT NULL,
  tujuan TEXT NOT NULL,
  materi_pendampingan TEXT,
  permasalahan_ditemukan TEXT,
  proses_pendampingan TEXT,
  hasil_kegiatan TEXT NOT NULL,
  perubahan_terjadi TEXT,
  rekomendasi TEXT,
  rencana_tindak_lanjut TEXT,
  status_laporan TEXT NOT NULL DEFAULT 'Terkirim',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. mentoring_attachments
CREATE TABLE IF NOT EXISTS mentoring_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentoring_report_id UUID NOT NULL REFERENCES mentoring_reports(id) ON DELETE CASCADE,
  jenis TEXT NOT NULL CHECK (jenis IN ('foto', 'dokumen')),
  storage_path TEXT NOT NULL,
  nama_berkas TEXT NOT NULL,
  ukuran_byte BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. document_categories (dibuat sebelum school_documents untuk FK)
CREATE TABLE IF NOT EXISTS document_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_kategori TEXT NOT NULL UNIQUE,
  deskripsi TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. school_documents (JANGAN PUBLIK - private storage)
CREATE TABLE IF NOT EXISTS school_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  category_id UUID REFERENCES document_categories(id),
  nama_dokumen TEXT NOT NULL,
  tahun_dokumen INTEGER NOT NULL,
  versi_dokumen TEXT NOT NULL DEFAULT 'v1.0',
  deskripsi TEXT,
  storage_path TEXT,
  google_drive_url TEXT,
  klasifikasi TEXT NOT NULL DEFAULT 'JANGAN PUBLIK',
  uploaded_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. good_practices_supervision
CREATE TABLE IF NOT EXISTS good_practices_supervision (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  tahun INTEGER NOT NULL,
  sekolah_dampingan TEXT,
  latar_belakang TEXT,
  masalah TEXT,
  tujuan TEXT,
  strategi_inovasi TEXT NOT NULL,
  tahapan_pelaksanaan JSONB NOT NULL DEFAULT '[]'::jsonb,
  hasil TEXT,
  dampak TEXT,
  faktor_keberhasilan TEXT,
  pelajaran_diperoleh TEXT,
  media_url TEXT,
  status_verifikasi TEXT NOT NULL DEFAULT 'Menunggu verifikasi',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. school_good_practices
CREATE TABLE IF NOT EXISTS school_good_practices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  tahun_pelaksanaan INTEGER NOT NULL,
  latar_belakang TEXT,
  tujuan TEXT,
  sasaran TEXT,
  strategi_pelaksanaan TEXT,
  inovasi_sekolah TEXT,
  hasil_dampak TEXT,
  dokumentasi_path TEXT,
  status_verifikasi TEXT NOT NULL DEFAULT 'Menunggu verifikasi',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. school_flagship_programs
CREATE TABLE IF NOT EXISTS school_flagship_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  supervisor_id UUID NOT NULL REFERENCES supervisors(id) ON DELETE CASCADE,
  judul_program TEXT NOT NULL,
  tahun_pelaksanaan INTEGER NOT NULL,
  deskripsi TEXT,
  inovasi_unggulan TEXT,
  dampak TEXT,
  status_verifikasi TEXT NOT NULL DEFAULT 'Menunggu verifikasi',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. regulations
CREATE TABLE IF NOT EXISTS regulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul_peraturan TEXT NOT NULL,
  nomor_peraturan TEXT NOT NULL,
  tahun INTEGER NOT NULL,
  jenis_peraturan TEXT NOT NULL,
  instansi_penerbit TEXT NOT NULL,
  tanggal_penetapan DATE,
  tanggal_pengundangan DATE,
  sumber_resmi TEXT NOT NULL,
  url_sumber_resmi TEXT,
  ringkasan_isi TEXT,
  topik_terkait TEXT[] NOT NULL DEFAULT '{}',
  status_verifikasi TEXT NOT NULL DEFAULT 'Menunggu verifikasi',
  status_keberlakuan TEXT NOT NULL DEFAULT 'Belum dikonfirmasi',
  catatan_perubahan TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. regulation_versions
CREATE TABLE IF NOT EXISTS regulation_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id UUID NOT NULL REFERENCES regulations(id) ON DELETE CASCADE,
  versi TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  catatan_pembaruan TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. regulation_verifications
CREATE TABLE IF NOT EXISTS regulation_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id UUID NOT NULL REFERENCES regulations(id) ON DELETE CASCADE,
  verified_by UUID NOT NULL REFERENCES profiles(id),
  status_verifikasi TEXT NOT NULL,
  status_keberlakuan TEXT NOT NULL,
  catatan_pemeriksaan TEXT,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. training_materials
CREATE TABLE IF NOT EXISTS training_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul_materi TEXT NOT NULL,
  nama_pelatihan TEXT NOT NULL,
  penyelenggara TEXT,
  tahun_pelatihan INTEGER NOT NULL,
  tanggal_kegiatan DATE,
  kategori TEXT,
  format_berkas TEXT,
  storage_path_atau_tautan TEXT NOT NULL,
  deskripsi TEXT,
  kata_kunci TEXT[] NOT NULL DEFAULT '{}',
  status_verifikasi TEXT NOT NULL DEFAULT 'Menunggu verifikasi',
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  pesan TEXT NOT NULL,
  jenis TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  jenis_aktivitas TEXT NOT NULL,
  modul TEXT NOT NULL,
  data_diubah TEXT NOT NULL,
  nilai_sebelum JSONB,
  nilai_sesudah JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. app_settings
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_aplikasi TEXT NOT NULL DEFAULT 'SIM-MUTU SMP JEMBER',
  subjudul TEXT,
  identitas_dinas TEXT NOT NULL DEFAULT 'Dinas Pendidikan Kabupaten Jember',
  logo_url TEXT,
  tahun_kerja_aktif INTEGER NOT NULL DEFAULT 2026,
  batas_ukuran_file_mb INTEGER NOT NULL DEFAULT 25,
  format_diizinkan TEXT[] NOT NULL DEFAULT ARRAY['PDF','DOC','DOCX','XLS','XLSX','PPT','PPTX'],
  updated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- CONTOH KEBIJAKAN ROW LEVEL SECURITY (RLS) UNTUK TAHAP 2
-- =============================================================================
ALTER TABLE school_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper fungsi cek peran admin
CREATE OR REPLACE FUNCTION is_admin(uid UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles WHERE user_id = uid AND role = 'admin'
  );
$$;

-- Kebijakan school_documents:
-- Semua pengawas terdaftar boleh MEMBACA dokumen internal sekolah (JANGAN PUBLIK).
CREATE POLICY "pengawas_terdaftar_baca_dokumen_sekolah"
ON school_documents FOR SELECT
TO authenticated
USING (TRUE);

-- Hanya Admin atau Pengawas Pembina aktif sekolah terkait yang boleh MENAMBAH/MENGUBAH/MENGHAPUS.
CREATE POLICY "pembina_atau_admin_kelola_dokumen_sekolah"
ON school_documents FOR ALL
TO authenticated
USING (
  is_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM supervisor_school_assignments a
    JOIN supervisors s ON s.id = a.supervisor_id
    WHERE a.school_id = school_documents.school_id
      AND a.is_active = TRUE
      AND s.profile_id = auth.uid()
  )
);
