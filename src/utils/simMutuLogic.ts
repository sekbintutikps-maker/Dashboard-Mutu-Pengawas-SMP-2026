import type {
  ActiveUserSession,
  AnnualWorkPlanItem,
  MentoringPlan,
  MentoringReport,
  RegulationDocument,
  RegulationValidityStatus,
  School,
  SchoolDocument,
  SupervisionGoodPractice,
  TrainingMaterial,
  VerificationStatus,
} from '../types/simMutu';

export interface PaginationResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): PaginationResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    totalItems,
    totalPages,
    currentPage,
  };
}

/**
 * Policy check:
 * - Admin Kabupaten can edit/delete any school data or school document.
 * - Pengawas SMP can READ/DOWNLOAD all school documents across Kab. Jember,
 *   but may ONLY edit or delete schools/documents assigned as their binaan.
 */
export function canManageSchool(
  user: ActiveUserSession,
  schoolSupervisorId: string
): boolean {
  if (user.role === 'admin') {
    return true;
  }
  return Boolean(user.supervisorId && user.supervisorId === schoolSupervisorId);
}

export function canEditSchoolDocument(
  user: ActiveUserSession,
  doc: Pick<SchoolDocument, 'supervisorId' | 'schoolId'>,
  schools: Pick<School, 'id' | 'supervisorId'>[]
): boolean {
  if (user.role === 'admin') {
    return true;
  }
  if (!user.supervisorId) {
    return false;
  }
  const school = schools.find((s) => s.id === doc.schoolId);
  if (school) {
    return school.supervisorId === user.supervisorId;
  }
  return doc.supervisorId === user.supervisorId;
}

export function canVerifyContent(user: ActiveUserSession): boolean {
  return user.role === 'admin';
}

export interface SchoolInputPayload {
  npsn: string;
  namaSekolah: string;
  kecamatan: string;
  namaKepalaSekolah: string;
  status: 'Negeri' | 'Swasta';
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateSchoolInput(
  input: SchoolInputPayload,
  existingSchools: Pick<School, 'id' | 'npsn'>[],
  editingSchoolId?: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedNpsn = input.npsn.trim();

  if (!trimmedNpsn) {
    errors.npsn = 'NPSN wajib diisi.';
  } else if (!/^\d{8}$/.test(trimmedNpsn)) {
    errors.npsn = 'NPSN harus terdiri dari 8 digit angka.';
  } else {
    const duplicate = existingSchools.find(
      (s) => s.npsn.trim() === trimmedNpsn && s.id !== editingSchoolId
    );
    if (duplicate) {
      errors.npsn = `NPSN ${trimmedNpsn} sudah terdaftar. Duplikasi sekolah dicegah.`;
    }
  }

  if (!input.namaSekolah.trim()) {
    errors.namaSekolah = 'Nama sekolah wajib diisi.';
  }
  if (!input.kecamatan.trim()) {
    errors.kecamatan = 'Kecamatan wajib dipilih atau diisi.';
  }
  if (!input.namaKepalaSekolah.trim()) {
    errors.namaKepalaSekolah = 'Nama kepala sekolah wajib diisi.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegulationInput(input: {
  judulPeraturan: string;
  nomorPeraturan: string;
  tahun: number;
  instansiPenerbit: string;
  sumberResmi: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.judulPeraturan.trim()) {
    errors.judulPeraturan = 'Judul peraturan wajib diisi.';
  }
  if (!input.nomorPeraturan.trim()) {
    errors.nomorPeraturan = 'Nomor peraturan wajib diisi.';
  }
  if (!input.tahun || input.tahun < 1945 || input.tahun > 2100) {
    errors.tahun = 'Tahun peraturan tidak valid.';
  }
  if (!input.instansiPenerbit.trim()) {
    errors.instansiPenerbit = 'Instansi penerbit wajib diisi.';
  }
  if (!input.sumberResmi.trim()) {
    errors.sumberResmi = 'Sumber resmi wajib dicantumkan untuk verifikasi.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface RegulationFilterCriteria {
  query: string;
  jenis: string;
  tahun: string;
  instansi: string;
  keberlakuan: RegulationValidityStatus | 'Semua';
  verifikasi: VerificationStatus | 'Semua';
}

export function filterRegulations(
  regulations: RegulationDocument[],
  criteria: RegulationFilterCriteria
): RegulationDocument[] {
  const q = criteria.query.trim().toLowerCase();
  return regulations.filter((item) => {
    if (q) {
      const matchesQuery =
        item.judulPeraturan.toLowerCase().includes(q) ||
        item.nomorPeraturan.toLowerCase().includes(q) ||
        item.ringkasanIsi.toLowerCase().includes(q) ||
        item.topikTerkait.some((t) => t.toLowerCase().includes(q));
      if (!matchesQuery) return false;
    }
    if (criteria.jenis !== 'Semua' && item.jenisPeraturan !== criteria.jenis) {
      return false;
    }
    if (criteria.tahun !== 'Semua' && String(item.tahun) !== criteria.tahun) {
      return false;
    }
    if (
      criteria.instansi !== 'Semua' &&
      item.instansiPenerbit !== criteria.instansi
    ) {
      return false;
    }
    if (
      criteria.keberlakuan !== 'Semua' &&
      item.statusKeberlakuan !== criteria.keberlakuan
    ) {
      return false;
    }
    if (
      criteria.verifikasi !== 'Semua' &&
      item.statusVerifikasi !== criteria.verifikasi
    ) {
      return false;
    }
    return true;
  });
}

export function filterSchools(
  schools: School[],
  criteria: {
    query: string;
    status: 'Semua' | 'Negeri' | 'Swasta';
    kecamatan: string;
    onlyMyBinaan?: boolean;
    supervisorId?: string;
  }
): School[] {
  const q = criteria.query.trim().toLowerCase();
  return schools.filter((s) => {
    if (q) {
      const match =
        s.namaSekolah.toLowerCase().includes(q) ||
        s.npsn.toLowerCase().includes(q) ||
        s.kecamatan.toLowerCase().includes(q) ||
        s.namaPengawasPembina.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (criteria.status !== 'Semua' && s.status !== criteria.status) {
      return false;
    }
    if (criteria.kecamatan !== 'Semua' && s.kecamatan !== criteria.kecamatan) {
      return false;
    }
    if (
      criteria.onlyMyBinaan &&
      criteria.supervisorId &&
      s.supervisorId !== criteria.supervisorId
    ) {
      return false;
    }
    return true;
  });
}

export function filterMentoringReports(
  reports: MentoringReport[],
  criteria: {
    query: string;
    supervisorId: string;
    schoolId: string;
    bulan: string;
    tahun: string;
  }
): MentoringReport[] {
  const q = criteria.query.trim().toLowerCase();
  return reports.filter((r) => {
    if (q) {
      const match =
        r.sekolahDampingan.toLowerCase().includes(q) ||
        r.bentukKegiatan.toLowerCase().includes(q) ||
        r.materiPendampingan.toLowerCase().includes(q) ||
        r.namaPengawas.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (criteria.supervisorId !== 'Semua' && r.supervisorId !== criteria.supervisorId) {
      return false;
    }
    if (criteria.schoolId !== 'Semua' && r.schoolId !== criteria.schoolId) {
      return false;
    }
    const [yearPart, monthPart] = r.tanggalKegiatan.split('-');
    if (criteria.tahun !== 'Semua' && yearPart !== criteria.tahun) {
      return false;
    }
    if (criteria.bulan !== 'Semua' && monthPart !== criteria.bulan) {
      return false;
    }
    return true;
  });
}

export interface DashboardMetrics {
  totalPengawas: number;
  smpNegeri: number;
  smpSwasta: number;
  totalSekolah: number;
  totalKecamatan: number;
  totalRencanaKerja: number;
  rataRataCapaianRkt: number;
  totalRencanaPendampingan: number;
  totalLaporanPendampingan: number;
  totalPraktikBaik: number;
  totalRegulasi: number;
  totalMateriPelatihan: number;
}

export function computeDashboardMetrics(params: {
  user: ActiveUserSession;
  supervisorsCount: number;
  schools: School[];
  workPlans: AnnualWorkPlanItem[];
  mentoringPlans: MentoringPlan[];
  mentoringReports: MentoringReport[];
  goodPractices: SupervisionGoodPractice[];
  schoolPracticesCount: number;
  regulations: RegulationDocument[];
  materials: TrainingMaterial[];
}): DashboardMetrics {
  const { user, schools, workPlans, mentoringPlans, mentoringReports } = params;
  const isSupervisorScope = user.role === 'pengawas' && Boolean(user.supervisorId);

  const scopedSchools = isSupervisorScope
    ? schools.filter((s) => s.supervisorId === user.supervisorId)
    : schools;

  const scopedWorkPlans = isSupervisorScope
    ? workPlans.filter((w) => w.supervisorId === user.supervisorId)
    : workPlans;

  const scopedMentoringPlans = isSupervisorScope
    ? mentoringPlans.filter((m) => m.supervisorId === user.supervisorId)
    : mentoringPlans;

  const scopedReports = isSupervisorScope
    ? mentoringReports.filter((r) => r.supervisorId === user.supervisorId)
    : mentoringReports;

  const kecamatanSet = new Set(scopedSchools.map((s) => s.kecamatan));
  const avgRkt =
    scopedWorkPlans.length > 0
      ? Math.round(
          scopedWorkPlans.reduce((acc, item) => acc + item.persentaseCapaian, 0) /
            scopedWorkPlans.length
        )
      : 0;

  return {
    totalPengawas: params.supervisorsCount,
    smpNegeri: scopedSchools.filter((s) => s.status === 'Negeri').length,
    smpSwasta: scopedSchools.filter((s) => s.status === 'Swasta').length,
    totalSekolah: scopedSchools.length,
    totalKecamatan: kecamatanSet.size,
    totalRencanaKerja: scopedWorkPlans.length,
    rataRataCapaianRkt: avgRkt,
    totalRencanaPendampingan: scopedMentoringPlans.length,
    totalLaporanPendampingan: scopedReports.length,
    totalPraktikBaik: params.goodPractices.length + params.schoolPracticesCount,
    totalRegulasi: params.regulations.length,
    totalMateriPelatihan: params.materials.length,
  };
}

export function buildCsvContent(
  headers: string[],
  rows: Array<Array<string | number>>
): string {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.map(escapeCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCell).join(','));
  return `\uFEFF${[headerLine, ...bodyLines].join('\n')}`;
}

export const WEEKDAY_SHORT_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

export const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export interface CalendarDayCell {
  day: number | null;
  isoDate: string | null;
}

export function padTwoDigits(value: number): string {
  return String(Math.floor(Math.abs(value))).padStart(2, '0');
}

export function toIsoDateString(date: Date): string {
  const year = date.getFullYear();
  const month = padTwoDigits(date.getMonth() + 1);
  const day = padTwoDigits(date.getDate());
  return `${year}-${month}-${day}`;
}

export function formatIndonesianTime(date: Date): string {
  return `${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}:${padTwoDigits(
    date.getSeconds()
  )}`;
}

export function formatIndonesianDate(date: Date): string {
  const dayName = DAY_NAMES_ID[date.getDay()];
  const monthName = MONTH_NAMES_ID[date.getMonth()];
  return `${dayName}, ${date.getDate()} ${monthName} ${date.getFullYear()}`;
}

export function formatIndonesianShortDate(date: Date): string {
  const monthShort = MONTH_SHORT_ID[date.getMonth()];
  return `${date.getDate()} ${monthShort} ${date.getFullYear()}`;
}

export function formatMonthYearId(year: number, monthIndex0: number): string {
  const normalizedMonth = ((monthIndex0 % 12) + 12) % 12;
  return `${MONTH_NAMES_ID[normalizedMonth]} ${year}`;
}

/**
 * Generates a Monday-first calendar grid (columns: Sen .. Min)
 * padded with null cells so the length is always a multiple of 7.
 */
export function buildCalendarMonthGrid(
  year: number,
  monthIndex0: number
): CalendarDayCell[] {
  const firstDay = new Date(year, monthIndex0, 1);
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < mondayOffset; i += 1) {
    cells.push({ day: null, isoDate: null });
  }

  const monthStr = padTwoDigits(monthIndex0 + 1);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      isoDate: `${year}-${monthStr}-${padTwoDigits(day)}`,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ day: null, isoDate: null });
  }

  return cells;
}

