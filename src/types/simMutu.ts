export type UserRole = 'admin' | 'pengawas';

export type NavSectionId =
  | 'dashboard'
  | 'pengawas'
  | 'rencana-kerja'
  | 'rencana-pendampingan'
  | 'laporan-pendampingan'
  | 'sekolah'
  | 'dokumen-sekolah'
  | 'praktik-pengawasan'
  | 'praktik-sekolah'
  | 'regulasi'
  | 'materi-pelatihan'
  | 'laporan-analisis'
  | 'verifikasi-audit'
  | 'pengaturan';

export type VerificationStatus =
  | 'Menunggu verifikasi'
  | 'Terverifikasi'
  | 'Perlu perbaikan'
  | 'Ditolak';

export type RegulationValidityStatus =
  | 'Berlaku'
  | 'Diubah'
  | 'Dicabut'
  | 'Tidak berlaku'
  | 'Belum dikonfirmasi';

export type RegulationCategory =
  | 'Undang-Undang'
  | 'Peraturan Pemerintah'
  | 'Peraturan Presiden'
  | 'Peraturan Menteri Pendidikan'
  | 'Peraturan Menteri lainnya'
  | 'Keputusan Menteri'
  | 'Surat Edaran'
  | 'Peraturan Daerah'
  | 'Peraturan Bupati'
  | 'Pedoman dan Petunjuk Teknis'
  | 'Regulasi lainnya';

export type SchoolDocCategory =
  | 'Kurikulum satuan pendidikan'
  | 'RKT'
  | 'RKAS'
  | 'Program sekolah'
  | 'Supervisi akademik'
  | 'Supervisi manajerial'
  | 'Dokumen perencanaan'
  | 'Dokumen evaluasi'
  | 'Dokumen pengembangan sekolah'
  | 'Dokumen akreditasi'
  | 'Dokumen lainnya';

export interface ActiveUserSession {
  id: string;
  role: UserRole;
  name: string;
  nip: string;
  title: string;
  wilayahKerja: string;
  avatarUrl: string;
  supervisorId?: string;
}

export interface SupervisorProfile {
  id: string;
  namaLengkap: string;
  nip: string;
  nuptk: string;
  nomorHp: string;
  email: string;
  fotoProfil: string;
  pangkatGolongan: string;
  jabatan: string;
  jenjangBinaan: string;
  wilayahKerja: string;
  pendidikanTerakhir: string;
  riwayatPelatihan: string[];
  riwayatJabatan: string[];
  dokumenAdministrasi: { nama: string; jenis: string; tahun: string }[];
  riwayatPerubahan: { tanggal: string; pengubah: string; catatan: string }[];
  status: 'Aktif' | 'Tugas Belajar' | 'Pensiun';
}

export interface School {
  id: string;
  npsn: string;
  namaSekolah: string;
  status: 'Negeri' | 'Swasta';
  kecamatan: string;
  desaKelurahan: string;
  alamat: string;
  namaKepalaSekolah: string;
  jumlahGuru: number;
  jumlahTendik: number;
  jumlahPesertaDidik: number;
  akreditasi: 'A' | 'B' | 'C' | 'Belum Terakreditasi';
  emailSekolah: string;
  nomorTelepon: string;
  fotoSekolah: string;
  supervisorId: string;
  namaPengawasPembina: string;
  tahunPenetapanBinaan: number;
  statusVerifikasi: VerificationStatus;
  riwayatPerubahan: { tanggal: string; penginput: string; keterangan: string }[];
}

export interface AnnualWorkPlanItem {
  id: string;
  tahun: number;
  supervisorId: string;
  namaPengawas: string;
  dasarPenyusunan: string;
  tujuan: string;
  sasaran: string;
  programKerja: string;
  kegiatan: string;
  indikatorKeberhasilan: string;
  jadwalBulanan: number[]; // 1..12
  target: string;
  hasilDiharapkan: string;
  penanggungJawab: string;
  keterangan: string;
  statusPelaksanaan: 'Belum Mulai' | 'Berjalan' | 'Selesai';
  persentaseCapaian: number;
}

export interface MentoringPlan {
  id: string;
  workPlanId: string;
  workPlanTitle: string;
  supervisorId: string;
  namaPengawas: string;
  schoolId: string;
  namaSekolah: string;
  npsn: string;
  tahunPelajaran: string;
  semester: 'Ganjil' | 'Genap';
  fokusPendampingan: string;
  kondisiAwalSekolah: string;
  identifikasiMasalah: string;
  tujuanPendampingan: string;
  strategiPendampingan: string;
  langkahKegiatan: string[];
  jadwal: string;
  indikatorKeberhasilan: string;
  targetPerubahan: string;
  buktiDiperlukan: string;
  status: 'Draf' | 'Aktif' | 'Selesai';
}

export interface MentoringReport {
  id: string;
  mentoringPlanId: string;
  rencanaJudul: string;
  supervisorId: string;
  namaPengawas: string;
  schoolId: string;
  sekolahDampingan: string;
  tanggalKegiatan: string;
  bentukKegiatan: string;
  tujuan: string;
  materiPendampingan: string;
  permasalahanDitemukan: string;
  prosesPendampingan: string;
  hasilKegiatan: string;
  perubahanTerjadi: string;
  rekomendasi: string;
  rencanaTindakLanjut: string;
  fotoDokumentasi: string;
  lampiranDokumen: string;
  statusLaporan: 'Draf' | 'Terkirim' | 'Terverifikasi';
}

export interface SchoolDocument {
  id: string;
  namaDokumen: string;
  kategori: SchoolDocCategory;
  tahunDokumen: number;
  schoolId: string;
  namaSekolah: string;
  supervisorId: string;
  namaPengunggah: string;
  tanggalUnggah: string;
  deskripsi: string;
  versiDokumen: string;
  tipeSumber: 'Berkas Unggahan' | 'Tautan Google Drive';
  namaFileAtauTautan: string;
  ukuranFile?: string;
  klasifikasiKeamanan: 'JANGAN PUBLIK';
}

export interface SupervisionGoodPractice {
  id: string;
  judul: string;
  supervisorId: string;
  namaPengawas: string;
  tahun: number;
  sekolahDampingan: string;
  kategori: string;
  latarBelakang: string;
  masalahDihadapi: string;
  tujuan: string;
  strategiInovasi: string;
  tahapanPelaksanaan: string[];
  hasil: string;
  dampak: string;
  faktorKeberhasilan: string;
  pelajaranDiperoleh: string;
  fotoUrl: string;
  videoAtauTautan: string;
  dokumenPendukung: string;
  statusVerifikasi: VerificationStatus;
}

export interface SchoolGoodPractice {
  id: string;
  jenis: 'Praktik Baik Sekolah' | 'Program Unggulan Sekolah';
  schoolId: string;
  namaSekolah: string;
  judulProgram: string;
  supervisorId: string;
  namaPengawasPembina: string;
  tahunPelaksanaan: number;
  latarBelakang: string;
  tujuan: string;
  sasaran: string;
  strategiPelaksanaan: string;
  inovasiSekolah: string;
  hasilDanDampak: string;
  dokumentasiUrl: string;
  statusVerifikasi: VerificationStatus;
}

export interface RegulationDocument {
  id: string;
  judulPeraturan: string;
  nomorPeraturan: string;
  tahun: number;
  jenisPeraturan: RegulationCategory;
  instansiPenerbit: string;
  tanggalPenetapan: string;
  tanggalPengundangan: string;
  sumberResmi: string;
  urlSumberResmi: string;
  namaFile: string;
  ringkasanIsi: string;
  topikTerkait: string[];
  statusVerifikasi: VerificationStatus;
  statusKeberlakuan: RegulationValidityStatus;
  catatanPerubahan: string;
  namaPemeriksa: string;
  tanggalPemeriksaanTerakhir: string;
  pengunggah: string;
  riwayatPembaruan: { tanggal: string; catatan: string; oleh: string }[];
}

export interface TrainingMaterial {
  id: string;
  judulMateri: string;
  namaPelatihan: string;
  penyelenggara: string;
  tahunPelatihan: number;
  tanggalKegiatan: string;
  supervisorId: string;
  namaPengunggah: string;
  deskripsi: string;
  kategoriTema: string;
  formatBerkas: 'PDF' | 'Word' | 'PowerPoint' | 'Excel' | 'Video' | 'Google Drive' | 'Tautan';
  tautanAtauFile: string;
  kataKunci: string[];
  statusVerifikasi: VerificationStatus;
}

export interface AppNotification {
  id: string;
  judul: string;
  pesan: string;
  waktu: string;
  jenis: 'verifikasi' | 'regulasi' | 'pendampingan' | 'sistem';
  dibaca: boolean;
  targetMenu?: NavSectionId;
}

export interface AuditLogEntry {
  id: string;
  pengguna: string;
  peran: string;
  waktu: string;
  jenisAktivitas: 'Tambah' | 'Ubah' | 'Verifikasi' | 'Hapus' | 'Unduh';
  modul: string;
  dataDiubah: string;
  nilaiSebelum: string;
  nilaiSesudah: string;
}

export interface AgendaItem {
  id: string;
  tanggal: string;
  judul: string;
  lokasi: string;
  peserta: string;
  jenis: 'Rakor' | 'Pendampingan' | 'Bimtek' | 'Verifikasi';
}

export interface AppSettings {
  namaAplikasi: string;
  subjudulAplikasi: string;
  identitasDinas: string;
  logoUrl: string;
  warnaTemaUtama: 'sky' | 'mint' | 'lavender';
  tahunKerjaAktif: number;
  batasUkuranFileMb: number;
  formatFileDiizinkan: string[];
  kategoriDokumenAktif: SchoolDocCategory[];
}
