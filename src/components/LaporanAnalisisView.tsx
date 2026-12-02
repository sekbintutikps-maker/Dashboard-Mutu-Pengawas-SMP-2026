import React, { useMemo, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  ActiveUserSession,
  AnnualWorkPlanItem,
  MentoringPlan,
  MentoringReport,
  RegulationDocument,
  School,
  SchoolDocument,
  SchoolGoodPractice,
  SupervisionGoodPractice,
  TrainingMaterial,
} from '../types/simMutu';
import { buildCsvContent } from '../utils/simMutuLogic';
import { PageHeader, StatCard } from './CommonUI';

type ReportKind =
  | 'rekap_rkt'
  | 'rekap_pendampingan_sekolah'
  | 'rekap_aktivitas_pengawas'
  | 'rekap_dokumen'
  | 'rekap_regulasi_materi';

export function LaporanAnalisisView({
  user,
  workPlans,
  mentoringPlans,
  mentoringReports,
  schools,
  documents,
  supervisionPractices,
  schoolPractices,
  regulations,
  materials,
  onNotify,
}: {
  user: ActiveUserSession;
  workPlans: AnnualWorkPlanItem[];
  mentoringPlans: MentoringPlan[];
  mentoringReports: MentoringReport[];
  schools: School[];
  documents: SchoolDocument[];
  supervisionPractices: SupervisionGoodPractice[];
  schoolPractices: SchoolGoodPractice[];
  regulations: RegulationDocument[];
  materials: TrainingMaterial[];
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [reportKind, setReportKind] = useState<ReportKind>('rekap_pendampingan_sekolah');

  const isSupervisor = user.role === 'pengawas' && Boolean(user.supervisorId);

  const scopedSchools = useMemo(
    () =>
      isSupervisor
        ? schools.filter((s) => s.supervisorId === user.supervisorId)
        : schools,
    [schools, isSupervisor, user.supervisorId]
  );

  const scopedReports = useMemo(
    () =>
      isSupervisor
        ? mentoringReports.filter((r) => r.supervisorId === user.supervisorId)
        : mentoringReports,
    [mentoringReports, isSupervisor, user.supervisorId]
  );

  const scopedWorkPlans = useMemo(
    () =>
      isSupervisor
        ? workPlans.filter((w) => w.supervisorId === user.supervisorId)
        : workPlans,
    [workPlans, isSupervisor, user.supervisorId]
  );

  const chartSeries = useMemo(() => {
    return scopedSchools.map((s) => ({
      nama: s.namaSekolah.replace(' [DEMO]', '').slice(0, 18),
      rencana: mentoringPlans.filter((p) => p.schoolId === s.id).length,
      laporan: mentoringReports.filter((r) => r.schoolId === s.id).length,
      dokumen: documents.filter((d) => d.schoolId === s.id).length,
    }));
  }, [scopedSchools, mentoringPlans, mentoringReports, documents]);

  const tableData = useMemo(() => {
    if (reportKind === 'rekap_rkt') {
      return {
        headers: ['Pengawas', 'Program Kerja', 'Tahun', 'Status', 'Capaian (%)'],
        rows: scopedWorkPlans.map((w) => [
          w.namaPengawas,
          w.programKerja,
          w.tahun,
          w.statusPelaksanaan,
          w.persentaseCapaian,
        ]),
      };
    }
    if (reportKind === 'rekap_pendampingan_sekolah') {
      return {
        headers: ['NPSN', 'Sekolah', 'Pengawas Pembina', 'Rencana', 'Laporan', 'Dokumen'],
        rows: scopedSchools.map((s) => [
          s.npsn,
          s.namaSekolah,
          s.namaPengawasPembina,
          mentoringPlans.filter((p) => p.schoolId === s.id).length,
          mentoringReports.filter((r) => r.schoolId === s.id).length,
          documents.filter((d) => d.schoolId === s.id).length,
        ]),
      };
    }
    if (reportKind === 'rekap_aktivitas_pengawas') {
      return {
        headers: ['Tanggal', 'Pengawas', 'Sekolah', 'Bentuk Kegiatan', 'Status'],
        rows: scopedReports.map((r) => [
          r.tanggalKegiatan,
          r.namaPengawas,
          r.sekolahDampingan,
          r.bentukKegiatan,
          r.statusLaporan,
        ]),
      };
    }
    if (reportKind === 'rekap_dokumen') {
      return {
        headers: ['Nama Dokumen', 'Kategori', 'Sekolah', 'Pengunggah', 'Klasifikasi'],
        rows: documents.map((d) => [
          d.namaDokumen,
          d.kategori,
          d.namaSekolah,
          d.namaPengunggah,
          d.klasifikasiKeamanan,
        ]),
      };
    }
    return {
      headers: ['Jenis Koleksi', 'Judul', 'Tahun', 'Status Verifikasi', 'Status Keberlakuan'],
      rows: [
        ...regulations.map((r) => [
          'Regulasi',
          r.nomorPeraturan,
          r.tahun,
          r.statusVerifikasi,
          r.statusKeberlakuan,
        ]),
        ...materials.map((m) => [
          'Materi Pelatihan',
          m.judulMateri,
          m.tahunPelatihan,
          m.statusVerifikasi,
          'Tersedia',
        ]),
      ],
    };
  }, [
    reportKind,
    scopedWorkPlans,
    scopedSchools,
    scopedReports,
    mentoringPlans,
    mentoringReports,
    documents,
    regulations,
    materials,
  ]);

  const handleExportCsv = () => {
    const csv = buildCsvContent(tableData.headers, tableData.rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportKind}_sim_mutu_jember_demo.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'File CSV rekapitulasi berhasil diunduh (Data DEMO).');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pusat Laporan & Analisis Mutu"
        description={
          isSupervisor
            ? 'Rekapitulasi kinerja pribadi, sekolah binaan, dan pemanfaatan repositori bersama (Data DEMO).'
            : 'Rekapitulasi agregat seluruh pengawas SMP, sekolah binaan, praktik baik, regulasi, dan materi pelatihan Kabupaten Jember (Data DEMO).'
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNotify('info', 'Ekspor PDF & Excel multi-sheet otomatis disiapkan pada Tahap 3.')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor PDF / Excel (Tahap 3)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Rekap</span>
            </button>
          </>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Sekolah dalam Rekap"
          value={scopedSchools.length}
          icon={<BarChart3 className="w-5 h-5" />}
          tone="sky"
        />
        <StatCard
          label="Laporan Pendampingan"
          value={scopedReports.length}
          icon={<BarChart3 className="w-5 h-5" />}
          tone="mint"
        />
        <StatCard
          label="Praktik Baik Terdata"
          value={supervisionPractices.length + schoolPractices.length}
          icon={<BarChart3 className="w-5 h-5" />}
          tone="pink"
        />
        <StatCard
          label="Koleksi Regulasi & Materi"
          value={regulations.length + materials.length}
          icon={<BarChart3 className="w-5 h-5" />}
          tone="lavender"
        />
      </div>

      {/* Report Selector + Chart */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Distribusi Rencana, Laporan & Dokumen per Sekolah
            </h2>
            <p className="text-xs text-slate-500">
              Visualisasi cakupan pendampingan dan dokumentasi sekolah binaan (DEMO)
            </p>
          </div>
          <select
            value={reportKind}
            onChange={(e) => setReportKind(e.target.value as ReportKind)}
            aria-label="Pilih jenis rekap laporan"
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white"
          >
            <option value="rekap_pendampingan_sekolah">Rekap Pendampingan per Sekolah</option>
            <option value="rekap_rkt">Rekap Rencana Kerja Tahunan</option>
            <option value="rekap_aktivitas_pengawas">Rekap Aktivitas Pengawas</option>
            <option value="rekap_dokumen">Rekap Dokumen Sekolah</option>
            <option value="rekap_regulasi_materi">Rekap Regulasi & Materi Pelatihan</option>
          </select>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="nama" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
              <Bar dataKey="rencana" name="Rencana" fill="#bae6fd" radius={[4, 4, 0, 0]} />
              <Bar dataKey="laporan" name="Laporan" fill="#0284c7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="dokumen" name="Dokumen" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dynamic Recap Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                {tableData.headers.map((h) => (
                  <th key={h} className="py-3 px-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableData.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3 px-4 ${
                        typeof cell === 'number' ? 'font-mono-tabular' : 'text-slate-700'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
