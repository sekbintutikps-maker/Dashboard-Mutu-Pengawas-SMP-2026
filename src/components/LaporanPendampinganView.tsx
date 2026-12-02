import React, { useMemo, useState } from 'react';
import { Download, Eye, FileSpreadsheet, Plus, Printer, Search } from 'lucide-react';
import type {
  ActiveUserSession,
  MentoringPlan,
  MentoringReport,
  School,
  SupervisorProfile,
} from '../types/simMutu';
import { ASSETS } from '../data/demoData';
import { buildCsvContent, filterMentoringReports } from '../utils/simMutuLogic';
import { EmptyState, ModalDialog, PageHeader, SafeImage, StatusText } from './CommonUI';

export function LaporanPendampinganView({
  user,
  reports,
  plans,
  schools,
  supervisors,
  onSaveReport,
  onNotify,
}: {
  user: ActiveUserSession;
  reports: MentoringReport[];
  plans: MentoringPlan[];
  schools: School[];
  supervisors: SupervisorProfile[];
  onSaveReport: (report: MentoringReport) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [supFilter, setSupFilter] = useState('Semua');
  const [schoolFilter, setSchoolFilter] = useState('Semua');
  const [bulanFilter, setBulanFilter] = useState('Semua');
  const [tahunFilter, setTahunFilter] = useState('2026');
  const [selected, setSelected] = useState<MentoringReport | null>(null);
  const [creating, setCreating] = useState<MentoringReport | null>(null);

  const filtered = useMemo(() => {
    const base = filterMentoringReports(reports, {
      query,
      supervisorId: user.role === 'pengawas' && user.supervisorId ? user.supervisorId : supFilter,
      schoolId: schoolFilter,
      bulan: bulanFilter,
      tahun: tahunFilter,
    });
    return base;
  }, [reports, query, supFilter, schoolFilter, bulanFilter, tahunFilter, user]);

  const openCreate = () => {
    const defaultPlan =
      plans.find((p) => (user.supervisorId ? p.supervisorId === user.supervisorId : true)) ||
      plans[0];
    setCreating({
      id: `lap-${Date.now()}`,
      mentoringPlanId: defaultPlan?.id || '',
      rencanaJudul: defaultPlan?.fokusPendampingan || '',
      supervisorId: user.supervisorId || 'sup-01',
      namaPengawas: user.name,
      schoolId: defaultPlan?.schoolId || schools[0]?.id || '',
      sekolahDampingan: defaultPlan?.namaSekolah || schools[0]?.namaSekolah || '',
      tanggalKegiatan: '2026-04-04',
      bentukKegiatan: 'Coaching & Observasi Lapangan',
      tujuan: '',
      materiPendampingan: '',
      permasalahanDitemukan: '',
      prosesPendampingan: '',
      hasilKegiatan: '',
      perubahanTerjadi: '',
      rekomendasi: '',
      rencanaTindakLanjut: '',
      fotoDokumentasi: ASSETS.schoolCampus,
      lampiranDokumen: 'Lampiran_Pendampingan_Demo.pdf',
      statusLaporan: 'Terkirim',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creating) return;
    if (!creating.tujuan.trim() || !creating.hasilKegiatan.trim() || !creating.rekomendasi.trim()) {
      onNotify('error', 'Tujuan, hasil kegiatan, dan rekomendasi wajib diisi.');
      return;
    }
    const chosenPlan = plans.find((p) => p.id === creating.mentoringPlanId);
    onSaveReport({
      ...creating,
      rencanaJudul: chosenPlan?.fokusPendampingan || creating.rencanaJudul,
      schoolId: chosenPlan?.schoolId || creating.schoolId,
      sekolahDampingan: chosenPlan?.namaSekolah || creating.sekolahDampingan,
    });
    setCreating(null);
  };

  const handleExportCsv = () => {
    const csv = buildCsvContent(
      ['Tanggal', 'Pengawas', 'Sekolah', 'Bentuk Kegiatan', 'Hasil', 'Status'],
      filtered.map((r) => [
        r.tanggalKegiatan,
        r.namaPengawas,
        r.sekolahDampingan,
        r.bentukKegiatan,
        r.hasilKegiatan,
        r.statusLaporan,
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rekap_laporan_pendampingan_demo.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'Rekap CSV laporan pendampingan berhasil diunduh (Data DEMO).');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan Pendampingan Pengawas"
        description="Pelaporan pelaksanaan pendampingan yang tertelusur langsung ke rencana pendampingan, lengkap dengan filter waktu, dokumentasi, dan rekap (Data DEMO)."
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
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
            >
              <Plus className="w-4 h-4" />
              <span>Isi Laporan Baru</span>
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari sekolah, bentuk kegiatan, atau materi..."
            aria-label="Cari laporan pendampingan"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
          />
        </div>
        {user.role === 'admin' && (
          <select
            value={supFilter}
            onChange={(e) => setSupFilter(e.target.value)}
            aria-label="Filter pengawas"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Pengawas</option>
            {supervisors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.namaLengkap}
              </option>
            ))}
          </select>
        )}
        <select
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          aria-label="Filter sekolah"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
        >
          <option value="Semua">Semua Sekolah</option>
          {schools.map((sc) => (
            <option key={sc.id} value={sc.id}>
              {sc.namaSekolah}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <select
            value={bulanFilter}
            onChange={(e) => setBulanFilter(e.target.value)}
            aria-label="Filter bulan"
            className="flex-1 px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Bulan</option>
            <option value="01">Jan</option>
            <option value="02">Feb</option>
            <option value="03">Mar</option>
            <option value="04">Apr</option>
            <option value="05">Mei</option>
          </select>
          <select
            value={tahunFilter}
            onChange={(e) => setTahunFilter(e.target.value)}
            aria-label="Filter tahun"
            className="w-24 px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="Semua">Semua</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada laporan pendampingan"
          description="Belum ada laporan yang sesuai dengan filter yang Anda pilih."
          actionLabel="Isi Laporan Pendampingan"
          onAction={openCreate}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Sekolah & Rencana Terkait</th>
                  <th className="py-3 px-4">Pengawas</th>
                  <th className="py-3 px-4">Bentuk & Hasil Kegiatan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono-tabular whitespace-nowrap text-slate-700">
                      {rep.tanggalKegiatan}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900">{rep.sekolahDampingan}</p>
                      <p className="mt-0.5 text-[11px] text-sky-700 truncate">
                        Rencana: {rep.rencanaJudul}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                      {rep.namaPengawas}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <p className="font-medium text-slate-800">{rep.bentukKegiatan}</p>
                      <p className="mt-0.5 text-slate-500 line-clamp-2">{rep.hasilKegiatan}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusText status={rep.statusLaporan} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelected(rep)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail & Cetak</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail & Print Modal */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Laporan Pendampingan · ${selected?.sekolahDampingan || ''}`}
        subtitle={
          selected
            ? `${selected.tanggalKegiatan} · Oleh ${selected.namaPengawas}`
            : undefined
        }
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-4 text-xs leading-relaxed">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-semibold text-slate-800">Rencana Pendampingan Terkait:</p>
              <p className="text-sky-800 mt-0.5">{selected.rencanaJudul}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-slate-800">Bentuk & Tujuan Kegiatan</p>
                <p className="mt-1 text-slate-600">
                  {selected.bentukKegiatan} — {selected.tujuan}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Materi Pendampingan</p>
                <p className="mt-1 text-slate-600">{selected.materiPendampingan}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Permasalahan Ditemukan</p>
                <p className="mt-1 text-slate-600">{selected.permasalahanDitemukan}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Proses Pendampingan</p>
                <p className="mt-1 text-slate-600">{selected.prosesPendampingan}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Hasil & Perubahan Terjadi</p>
                <p className="mt-1 text-slate-600">
                  {selected.hasilKegiatan} ({selected.perubahanTerjadi})
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Rekomendasi & Tindak Lanjut</p>
                <p className="mt-1 text-slate-600">
                  {selected.rekomendasi} · RTL: {selected.rencanaTindakLanjut}
                </p>
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-800 mb-2">Dokumentasi Kegiatan</p>
              <SafeImage
                src={selected.fotoDokumentasi}
                alt={`Dokumentasi ${selected.sekolahDampingan}`}
                className="w-full h-48 object-cover rounded-lg border border-slate-200"
              />
            </div>
            <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-slate-200">
              <span className="text-slate-500">Lampiran: {selected.lampiranDokumen}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onNotify('info', 'Ekspor PDF lengkap dijadwalkan pada Tahap 3. Gunakan Cetak untuk pratinjau.')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ekspor PDF (Tahap 3)</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 text-white hover:bg-sky-700 font-medium"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Laporan</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Create Report Modal */}
      <ModalDialog
        open={Boolean(creating)}
        onClose={() => setCreating(null)}
        title="Formulir Laporan Pendampingan Pengawas (DEMO)"
        maxWidth="max-w-3xl"
      >
        {creating && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Berdasarkan Rencana Pendampingan
                </label>
                <select
                  value={creating.mentoringPlanId}
                  onChange={(e) => setCreating({ ...creating, mentoringPlanId: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.namaSekolah} — {p.fokusPendampingan}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tanggal Kegiatan
                </label>
                <input
                  type="date"
                  value={creating.tanggalKegiatan}
                  onChange={(e) => setCreating({ ...creating, tanggalKegiatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bentuk Kegiatan
                </label>
                <input
                  type="text"
                  value={creating.bentukKegiatan}
                  onChange={(e) => setCreating({ ...creating, bentukKegiatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tujuan & Materi Pendampingan *
                </label>
                <textarea
                  rows={2}
                  required
                  value={creating.tujuan}
                  onChange={(e) => setCreating({ ...creating, tujuan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Permasalahan Ditemukan
                </label>
                <textarea
                  rows={2}
                  value={creating.permasalahanDitemukan}
                  onChange={(e) =>
                    setCreating({ ...creating, permasalahanDitemukan: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hasil & Perubahan Terjadi *
                </label>
                <textarea
                  rows={2}
                  required
                  value={creating.hasilKegiatan}
                  onChange={(e) => setCreating({ ...creating, hasilKegiatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rekomendasi & Rencana Tindak Lanjut *
                </label>
                <textarea
                  rows={2}
                  required
                  value={creating.rekomendasi}
                  onChange={(e) => setCreating({ ...creating, rekomendasi: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setCreating(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
              >
                Simpan Laporan (Demo)
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
