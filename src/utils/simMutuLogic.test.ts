import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarMonthGrid,
  buildCsvContent,
  canEditSchoolDocument,
  canManageSchool,
  canVerifyContent,
  computeDashboardMetrics,
  filterMentoringReports,
  filterRegulations,
  formatIndonesianDate,
  formatIndonesianShortDate,
  formatIndonesianTime,
  formatMonthYearId,
  paginateItems,
  toIsoDateString,
  validateRegulationInput,
  validateSchoolInput,
} from './simMutuLogic';
import type {
  ActiveUserSession,
  RegulationDocument,
  School,
  SchoolDocument,
} from '../types/simMutu';

const adminUser: ActiveUserSession = {
  id: 'u-admin',
  role: 'admin',
  name: 'Drs. Hendra Wijaya, M.Pd.',
  nip: '197004121998021003',
  title: 'Admin Kabupaten',
  wilayahKerja: 'Kabupaten Jember',
  avatarUrl: '/avatar.jpg',
};

const pengawasA: ActiveUserSession = {
  id: 'u-pengawas-1',
  role: 'pengawas',
  supervisorId: 'sup-1',
  name: 'Dra. Siti Aminah, M.Pd.',
  nip: '196908141994032007',
  title: 'Pengawas Ahli Madya',
  wilayahKerja: 'Korwil Sumbersari - Patrang',
  avatarUrl: '/avatar.jpg',
};

test('RBAC: Admin manages all schools & documents, Pengawas only manages binaan', () => {
  const schools: Pick<School, 'id' | 'supervisorId'>[] = [
    { id: 'sch-1', supervisorId: 'sup-1' },
    { id: 'sch-2', supervisorId: 'sup-2' },
  ];
  const docBinaan: Pick<SchoolDocument, 'supervisorId' | 'schoolId'> = {
    schoolId: 'sch-1',
    supervisorId: 'sup-1',
  };
  const docLain: Pick<SchoolDocument, 'supervisorId' | 'schoolId'> = {
    schoolId: 'sch-2',
    supervisorId: 'sup-2',
  };

  assert.equal(canManageSchool(adminUser, 'sup-2'), true);
  assert.equal(canManageSchool(pengawasA, 'sup-1'), true);
  assert.equal(canManageSchool(pengawasA, 'sup-2'), false);

  assert.equal(canEditSchoolDocument(adminUser, docLain, schools), true);
  assert.equal(canEditSchoolDocument(pengawasA, docBinaan, schools), true);
  assert.equal(canEditSchoolDocument(pengawasA, docLain, schools), false);

  assert.equal(canVerifyContent(adminUser), true);
  assert.equal(canVerifyContent(pengawasA), false);
});

test('School NPSN validation prevents duplicate NPSN and invalid format', () => {
  const existing = [{ id: 'sch-1', npsn: '20523829' }];

  const dup = validateSchoolInput(
    {
      npsn: '20523829',
      namaSekolah: 'SMPN 1 Jember',
      kecamatan: 'Sumbersari',
      namaKepalaSekolah: 'Drs. Budi',
      status: 'Negeri',
    },
    existing
  );
  assert.equal(dup.valid, false);
  assert.match(dup.errors.npsn, /sudah terdaftar/i);

  const editSelf = validateSchoolInput(
    {
      npsn: '20523829',
      namaSekolah: 'SMPN 1 Jember',
      kecamatan: 'Sumbersari',
      namaKepalaSekolah: 'Drs. Budi',
      status: 'Negeri',
    },
    existing,
    'sch-1'
  );
  assert.equal(editSelf.valid, true);

  const shortNpsn = validateSchoolInput(
    {
      npsn: '1234',
      namaSekolah: 'SMP Baru',
      kecamatan: 'Kaliwates',
      namaKepalaSekolah: 'Ibu Rina',
      status: 'Swasta',
    },
    existing
  );
  assert.equal(shortNpsn.valid, false);
  assert.match(shortNpsn.errors.npsn, /8 digit/i);
});

test('Regulation validation requires official source and valid year', () => {
  const invalid = validateRegulationInput({
    judulPeraturan: '',
    nomorPeraturan: 'No 12',
    tahun: 1800,
    instansiPenerbit: '',
    sumberResmi: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.judulPeraturan);
  assert.ok(invalid.errors.tahun);
  assert.ok(invalid.errors.sumberResmi);
});

test('Pagination clamps page range cleanly', () => {
  const data = Array.from({ length: 12 }, (_, idx) => idx + 1);
  const p2 = paginateItems(data, 2, 5);
  assert.deepEqual(p2.items, [6, 7, 8, 9, 10]);
  assert.equal(p2.totalPages, 3);

  const pOverflow = paginateItems(data, 99, 5);
  assert.deepEqual(pOverflow.items, [11, 12]);
  assert.equal(pOverflow.currentPage, 3);
});

test('Regulation filter handles query, validity status, and verification status', () => {
  const regs: RegulationDocument[] = [
    {
      id: 'r1',
      judulPeraturan: 'Kurikulum pada PAUD, Dikdas, dan Dikmen',
      nomorPeraturan: 'Permendikbudristek Nomor 12 Tahun 2024',
      tahun: 2024,
      jenisPeraturan: 'Peraturan Menteri Pendidikan',
      instansiPenerbit: 'Kemendikbudristek',
      tanggalPenetapan: '2024-03-25',
      tanggalPengundangan: '2024-03-27',
      sumberResmi: 'JDIH Kemendikbudristek',
      urlSumberResmi: 'https://jdih.kemdikbud.go.id',
      namaFile: 'permendikbud_12_2024.pdf',
      ringkasanIsi: 'Ketentuan Kurikulum Merdeka nasional.',
      topikTerkait: ['Kurikulum Merdeka', 'KSP'],
      statusVerifikasi: 'Terverifikasi',
      statusKeberlakuan: 'Diubah',
      catatanPerubahan: 'Terdapat penyesuaian lampiran pada tahun berjalan.',
      namaPemeriksa: 'Admin Kabupaten',
      tanggalPemeriksaanTerakhir: '2026-01-10',
      pengunggah: 'Admin Kabupaten',
      riwayatPembaruan: [],
    },
    {
      id: 'r2',
      judulPeraturan: 'Pengelolaan Kinerja Pengawas Sekolah',
      nomorPeraturan: 'Perdirjen GTK Nomor 4831/B/HK.03.01/2023',
      tahun: 2023,
      jenisPeraturan: 'Pedoman dan Petunjuk Teknis',
      instansiPenerbit: 'Ditjen GTK',
      tanggalPenetapan: '2023-10-12',
      tanggalPengundangan: '2023-10-12',
      sumberResmi: 'JDIH Kemendikbudristek',
      urlSumberResmi: 'https://jdih.kemdikbud.go.id',
      namaFile: 'perdirjen_4831_2023.pdf',
      ringkasanIsi: 'Siklus pendampingan pengawas sekolah.',
      topikTerkait: ['Pendampingan', 'Kinerja Pengawas'],
      statusVerifikasi: 'Terverifikasi',
      statusKeberlakuan: 'Berlaku',
      catatanPerubahan: '-',
      namaPemeriksa: 'Admin Kabupaten',
      tanggalPemeriksaanTerakhir: '2026-01-12',
      pengunggah: 'Dra. Siti Aminah, M.Pd.',
      riwayatPembaruan: [],
    },
  ];

  const filteredByValidity = filterRegulations(regs, {
    query: '',
    jenis: 'Semua',
    tahun: 'Semua',
    instansi: 'Semua',
    keberlakuan: 'Diubah',
    verifikasi: 'Semua',
  });
  assert.equal(filteredByValidity.length, 1);
  assert.equal(filteredByValidity[0].id, 'r1');

  const filteredByQuery = filterRegulations(regs, {
    query: '4831',
    jenis: 'Semua',
    tahun: 'Semua',
    instansi: 'Semua',
    keberlakuan: 'Semua',
    verifikasi: 'Semua',
  });
  assert.equal(filteredByQuery.length, 1);
  assert.equal(filteredByQuery[0].id, 'r2');
});

test('Dashboard metrics adapt between Admin aggregate and Pengawas personal scope', () => {
  const schools = [
    { id: 's1', status: 'Negeri', kecamatan: 'Sumbersari', supervisorId: 'sup-1' },
    { id: 's2', status: 'Swasta', kecamatan: 'Kaliwates', supervisorId: 'sup-2' },
    { id: 's3', status: 'Negeri', kecamatan: 'Patrang', supervisorId: 'sup-1' },
  ] as School[];

  const adminKpi = computeDashboardMetrics({
    user: adminUser,
    supervisorsCount: 6,
    schools,
    workPlans: [
      { supervisorId: 'sup-1', persentaseCapaian: 80 },
      { supervisorId: 'sup-2', persentaseCapaian: 60 },
    ] as never,
    mentoringPlans: [{ supervisorId: 'sup-1' }, { supervisorId: 'sup-2' }] as never,
    mentoringReports: [{ supervisorId: 'sup-1' }, { supervisorId: 'sup-2' }] as never,
    goodPractices: [] as never,
    schoolPracticesCount: 2,
    regulations: [] as never,
    materials: [] as never,
  });
  assert.equal(adminKpi.totalSekolah, 3);
  assert.equal(adminKpi.smpNegeri, 2);
  assert.equal(adminKpi.smpSwasta, 1);
  assert.equal(adminKpi.rataRataCapaianRkt, 70);

  const pengawasKpi = computeDashboardMetrics({
    user: pengawasA,
    supervisorsCount: 6,
    schools,
    workPlans: [
      { supervisorId: 'sup-1', persentaseCapaian: 80 },
      { supervisorId: 'sup-2', persentaseCapaian: 60 },
    ] as never,
    mentoringPlans: [{ supervisorId: 'sup-1' }, { supervisorId: 'sup-2' }] as never,
    mentoringReports: [{ supervisorId: 'sup-1' }, { supervisorId: 'sup-2' }] as never,
    goodPractices: [] as never,
    schoolPracticesCount: 2,
    regulations: [] as never,
    materials: [] as never,
  });
  assert.equal(pengawasKpi.totalSekolah, 2);
  assert.equal(pengawasKpi.smpNegeri, 2);
  assert.equal(pengawasKpi.smpSwasta, 0);
  assert.equal(pengawasKpi.rataRataCapaianRkt, 80);
});

test('Mentoring reports filter by bulan, tahun, and CSV generator escapes commas', () => {
  const reports = [
    {
      id: 'rep-1',
      supervisorId: 'sup-1',
      schoolId: 's1',
      tanggalKegiatan: '2026-03-14',
      sekolahDampingan: 'SMPN 1 Jember',
      bentukKegiatan: 'Observasi Kelas',
      materiPendampingan: 'Asesmen',
      namaPengawas: 'Siti',
    },
  ] as never;

  assert.equal(
    filterMentoringReports(reports, {
      query: '',
      supervisorId: 'Semua',
      schoolId: 'Semua',
      bulan: '03',
      tahun: '2026',
    }).length,
    1
  );

  const csv = buildCsvContent(['Sekolah', 'Catatan'], [['SMPN 1, Jember', 'Baik']]);
  assert.match(csv, /"SMPN 1, Jember",Baik/);
});

test('Calendar month grid builds Monday-first cells accurately including leap years', () => {
  // Februari 2024: tahun kabisat (29 hari), 1 Feb 2024 adalah Kamis (index 3)
  const feb2024 = buildCalendarMonthGrid(2024, 1);
  assert.equal(feb2024.length, 35);
  assert.equal(feb2024[0].day, null);
  assert.equal(feb2024[2].day, null);
  assert.deepEqual(feb2024[3], { day: 1, isoDate: '2024-02-01' });
  assert.deepEqual(feb2024[31], { day: 29, isoDate: '2024-02-29' });
  assert.equal(feb2024[32].day, null);

  // Desember 2026: 1 Des 2026 adalah Selasa (index 1), 31 hari
  const dec2026 = buildCalendarMonthGrid(2026, 11);
  assert.equal(dec2026.length, 35);
  assert.equal(dec2026[0].day, null);
  assert.deepEqual(dec2026[1], { day: 1, isoDate: '2026-12-01' });
  assert.deepEqual(dec2026[31], { day: 31, isoDate: '2026-12-31' });

  const sampleDate = new Date(2026, 11, 1, 9, 5, 3);
  assert.equal(toIsoDateString(sampleDate), '2026-12-01');
  assert.equal(formatIndonesianDate(sampleDate), 'Selasa, 1 Desember 2026');
  assert.equal(formatIndonesianShortDate(sampleDate), '1 Des 2026');
  assert.equal(formatIndonesianTime(sampleDate), '09:05:03');
  assert.equal(formatMonthYearId(2026, 11), 'Desember 2026');
});

