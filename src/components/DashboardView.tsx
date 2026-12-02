import React from 'react';
import {
  Award,
  BookOpenCheck,
  Building2,
  Calendar,
  CalendarCheck2,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  MapPin,
  School as SchoolIcon,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  ActiveUserSession,
  AgendaItem,
  AnnualWorkPlanItem,
  AppNotification,
  AuditLogEntry,
  MentoringPlan,
  MentoringReport,
  NavSectionId,
  RegulationDocument,
  School,
  SupervisionGoodPractice,
  TrainingMaterial,
} from '../types/simMutu';
import { computeDashboardMetrics } from '../utils/simMutuLogic';
import { ACTIVITY_CHART_DATA, MENTORING_PROGRESS_DATA } from '../data/demoData';
import { PageHeader, StatCard, StatusText } from './CommonUI';
import { DashboardClockCalendarCard } from './ClockCalendarWidget';

export function DashboardView({
  user,
  supervisorsCount,
  schools,
  workPlans,
  mentoringPlans,
  mentoringReports,
  goodPractices,
  schoolPracticesCount,
  regulations,
  materials,
  agenda,
  notifications,
  auditLogs,
  onNavigate,
}: {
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
  agenda: AgendaItem[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  onNavigate: (menu: NavSectionId) => void;
}) {
  const metrics = computeDashboardMetrics({
    user,
    supervisorsCount,
    schools,
    workPlans,
    mentoringPlans,
    mentoringReports,
    goodPractices,
    schoolPracticesCount,
    regulations,
    materials,
  });

  const isAdmin = user.role === 'admin';
  const pendingRegulations = regulations.filter(
    (r) => r.statusVerifikasi === 'Menunggu verifikasi'
  );
  const changedRegulations = regulations.filter(
    (r) => r.statusKeberlakuan === 'Diubah' || r.statusKeberlakuan === 'Dicabut'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          isAdmin
            ? 'Dashboard Mutu Pengawasan Kabupaten Jember'
            : `Dashboard Pengawas · ${user.name}`
        }
        description={
          isAdmin
            ? 'Ringkasan agregat kinerja pengawas SMP, sebaran sekolah binaan, progres pendampingan, dan status verifikasi mutu Kabupaten Jember (Data DEMO).'
            : `Ringkasan rencana kerja pribadi, sekolah binaan di wilayah ${user.wilayahKerja}, dan pembaruan dokumen bersama Dinas Pendidikan Kabupaten Jember (Data DEMO).`
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate('laporan-pendampingan')}
              className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 transition-colors whitespace-nowrap"
            >
              Isi Laporan Pendampingan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('regulasi')}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Buka Perpustakaan Regulasi
            </button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <section aria-label="Statistik utama SIM-MUTU">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Jumlah Pengawas SMP"
            value={metrics.totalPengawas}
            subtext="Aktif di Kabupaten Jember"
            icon={<Users className="w-5 h-5" />}
            tone="sky"
          />
          <StatCard
            label={isAdmin ? 'Total Sekolah SMP' : 'Sekolah Binaan Saya'}
            value={metrics.totalSekolah}
            subtext={`${metrics.smpNegeri} Negeri · ${metrics.smpSwasta} Swasta`}
            icon={<Building2 className="w-5 h-5" />}
            tone="mint"
          />
          <StatCard
            label="Wilayah / Kecamatan Binaan"
            value={metrics.totalKecamatan}
            subtext={isAdmin ? 'Sebaran kecamatan aktif' : user.wilayahKerja}
            icon={<MapPin className="w-5 h-5" />}
            tone="lavender"
          />
          <StatCard
            label="Rencana Kerja Tahunan"
            value={metrics.totalRencanaKerja}
            subtext={`Rata-rata capaian ${metrics.rataRataCapaianRkt}%`}
            icon={<CalendarCheck2 className="w-5 h-5" />}
            tone="amber"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <StatCard
            label="SMP Negeri / Swasta"
            value={`${metrics.smpNegeri} / ${metrics.smpSwasta}`}
            subtext="Negeri vs Swasta terdata"
            icon={<SchoolIcon className="w-5 h-5" />}
            tone="sky"
          />
          <StatCard
            label="Rencana & Laporan Pendampingan"
            value={`${metrics.totalRencanaPendampingan} / ${metrics.totalLaporanPendampingan}`}
            subtext="Rencana aktif vs Laporan masuk"
            icon={<ClipboardList className="w-5 h-5" />}
            tone="mint"
          />
          <StatCard
            label="Dokumentasi Praktik Baik"
            value={metrics.totalPraktikBaik}
            subtext="Pengawasan & program unggulan"
            icon={<Award className="w-5 h-5" />}
            tone="pink"
          />
          <StatCard
            label="Regulasi & Materi Pelatihan"
            value={`${metrics.totalRegulasi} / ${metrics.totalMateriPelatihan}`}
            subtext="Koleksi perpustakaan bersama"
            icon={<BookOpenCheck className="w-5 h-5" />}
            tone="lavender"
          />
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-label="Grafik aktivitas dan perkembangan">
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Grafik Aktivitas Pengawas SMP (Semester Genap)
              </h2>
              <p className="text-xs text-slate-500">
                Rencana pendampingan, laporan masuk, dan unggahan dokumen bulanan (DEMO)
              </p>
            </div>
            <ClipboardCheck className="w-4 h-4 text-sky-600 shrink-0" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ACTIVITY_CHART_DATA} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="skyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="mintFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="laporan"
                  name="Laporan Pendampingan"
                  stroke="#0284c7"
                  strokeWidth={2}
                  fill="url(#skyFill)"
                />
                <Area
                  type="monotone"
                  dataKey="dokumen"
                  name="Dokumen Sekolah"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#mintFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Perkembangan Pendampingan per Wilayah Binaan
              </h2>
              <p className="text-xs text-slate-500">
                Perbandingan target pendampingan vs kegiatan terlaksana (DEMO)
              </p>
            </div>
            <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MENTORING_PROGRESS_DATA} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="wilayah" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="target" name="Target Sesi" fill="#bae6fd" radius={[4, 4, 0, 0]} />
                <Bar dataKey="terlaksana" name="Terlaksana" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bottom Operational Grid: Kalender & Jam, Agenda, Verifikasi & Regulasi Alert, Aktivitas Terbaru */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-label="Kalender, agenda, verifikasi, dan aktivitas">
        <DashboardClockCalendarCard agenda={agenda} />

        {/* Agenda Kegiatan */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Agenda Kegiatan Pengawas</h2>
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <div className="divide-y divide-slate-100">
            {agenda.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-medium text-sky-700">
                    {item.tanggal}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.jenis}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-900 leading-snug">
                  {item.judul}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.lokasi} · {item.peserta}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Notifikasi Verifikasi & Status Regulasi */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Verifikasi Dokumen & Regulasi
            </h2>
            <ShieldAlert className="w-4 h-4 text-amber-600" />
          </div>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200/80">
              <p className="text-xs font-semibold text-amber-900">
                {pendingRegulations.length} Regulasi & {notifications.filter((n) => !n.dibaca).length} Notifikasi Perlu Tindak Lanjut
              </p>
              <p className="mt-1 text-xs text-amber-800/90 leading-relaxed">
                Admin Kabupaten memeriksa keabsahan sumber resmi sebelum menetapkan status keberlakuan regulasi.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {changedRegulations.map((reg) => (
                <div key={reg.id} className="py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {reg.nomorPeraturan}
                    </span>
                    <StatusText status={reg.statusKeberlakuan} />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                    {reg.catatanPerubahan}
                  </p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('verifikasi-audit')}
              className="w-full py-2 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Buka Modul Verifikasi Terpusat
            </button>
          </div>
        </div>

        {/* Aktivitas Terbaru */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Aktivitas Terbaru</h2>
            <button
              type="button"
              onClick={() => onNavigate('verifikasi-audit')}
              className="text-xs font-medium text-sky-700 hover:text-sky-800"
            >
              Lihat Log
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700 truncate">{log.pengguna}</span>
                  <span className="font-mono-tabular whitespace-nowrap">{log.waktu}</span>
                </div>
                <p className="mt-1 text-xs text-slate-800">
                  <span className="font-medium">{log.jenisAktivitas}</span> · {log.modul}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 truncate">{log.dataDiubah}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
