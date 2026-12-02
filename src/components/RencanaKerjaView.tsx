import React, { useMemo, useState } from 'react';
import { CalendarDays, Edit3, Plus, Printer, Table2 } from 'lucide-react';
import type { ActiveUserSession, AnnualWorkPlanItem } from '../types/simMutu';
import { ModalDialog, PageHeader, StatusText } from './CommonUI';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function RencanaKerjaView({
  user,
  workPlans,
  onSaveWorkPlan,
  onNotify,
}: {
  user: ActiveUserSession;
  workPlans: AnnualWorkPlanItem[];
  onSaveWorkPlan: (item: AnnualWorkPlanItem, isNew: boolean) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [tab, setTab] = useState<'tabel' | 'kalender'>('tabel');
  const [yearFilter, setYearFilter] = useState<string>('2026');
  const [editing, setEditing] = useState<AnnualWorkPlanItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [printPreview, setPrintPreview] = useState(false);

  const visiblePlans = useMemo(() => {
    return workPlans.filter((w) => {
      if (yearFilter !== 'Semua' && String(w.tahun) !== yearFilter) return false;
      if (user.role === 'pengawas' && user.supervisorId && w.supervisorId !== user.supervisorId) {
        return false;
      }
      return true;
    });
  }, [workPlans, yearFilter, user]);

  const openCreate = () => {
    setIsNew(true);
    setEditing({
      id: `rkt-${Date.now()}`,
      tahun: 2026,
      supervisorId: user.supervisorId || 'sup-01',
      namaPengawas: user.name,
      dasarPenyusunan: 'Perdirjen GTK No. 4831 Tahun 2023',
      tujuan: '',
      sasaran: '',
      programKerja: '',
      kegiatan: '',
      indikatorKeberhasilan: '',
      jadwalBulanan: [3, 4],
      target: '',
      hasilDiharapkan: '',
      penanggungJawab: user.name,
      keterangan: '',
      statusPelaksanaan: 'Belum Mulai',
      persentaseCapaian: 0,
    });
  };

  const toggleMonth = (monthNum: number) => {
    if (!editing) return;
    const exists = editing.jadwalBulanan.includes(monthNum);
    setEditing({
      ...editing,
      jadwalBulanan: exists
        ? editing.jadwalBulanan.filter((m) => m !== monthNum)
        : [...editing.jadwalBulanan, monthNum].sort((a, b) => a - b),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.programKerja.trim() || !editing.kegiatan.trim() || !editing.tujuan.trim()) {
      onNotify('error', 'Program kerja, kegiatan, dan tujuan wajib diisi.');
      return;
    }
    onSaveWorkPlan(editing, isNew);
    setEditing(null);
    setIsNew(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rencana Kerja Tahunan (RKT) Pengawas SMP"
        description="Penyusunan program kerja tahunan, sasaran, indikator keberhasilan, matriks jadwal 12 bulan, serta pemantauan persentase capaian (Data DEMO)."
        actions={
          <>
            <button
              type="button"
              onClick={() => setPrintPreview(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak RKT</span>
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Program RKT</span>
            </button>
          </>
        }
      />

      {/* Toolbar: Tabs & Year Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200/90">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tabel'}
            onClick={() => setTab('tabel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'tabel'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Tabel Rencana Kerja</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'kalender'}
            onClick={() => setTab('kalender')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'kalender'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Kalender Kegiatan (12 Bulan)</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="rkt-year-filter" className="text-xs font-medium text-slate-600">
            Tahun:
          </label>
          <select
            id="rkt-year-filter"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="Semua">Semua Tahun</option>
          </select>
        </div>
      </div>

      {tab === 'tabel' ? (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Program & Kegiatan</th>
                  <th className="py-3 px-4">Pengawas</th>
                  <th className="py-3 px-4">Indikator & Target</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Capaian</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visiblePlans.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900">{item.programKerja}</p>
                      <p className="mt-0.5 text-slate-600">{item.kegiatan}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Sasaran: {item.sasaran}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                      <p className="font-medium">{item.namaPengawas}</p>
                      <p className="text-[11px] text-slate-400 font-mono-tabular">
                        TA {item.tahun}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs text-slate-600">
                      <p>{item.indikatorKeberhasilan}</p>
                      <p className="mt-0.5 text-[11px] text-sky-700">Target: {item.target}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusText status={item.statusPelaksanaan} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-sky-600 rounded-full"
                            style={{ width: `${item.persentaseCapaian}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {item.persentaseCapaian}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNew(false);
                          setEditing({ ...item });
                        }}
                        aria-label={`Ubah RKT ${item.programKerja}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                  <th className="py-3 px-4 min-w-[220px]">Program Kerja</th>
                  {MONTHS.map((m) => (
                    <th key={m} className="py-3 px-2 text-center font-mono-tabular">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visiblePlans.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{item.programKerja}</p>
                      <p className="text-[11px] text-slate-500">{item.namaPengawas}</p>
                    </td>
                    {MONTHS.map((_, idx) => {
                      const active = item.jadwalBulanan.includes(idx + 1);
                      return (
                        <td key={idx} className="py-3 px-1.5 text-center">
                          <span
                            className={`inline-block w-6 h-6 rounded-md leading-6 font-mono-tabular text-[11px] ${
                              active
                                ? 'bg-sky-100 text-sky-800 font-semibold border border-sky-300'
                                : 'bg-slate-50 text-slate-300'
                            }`}
                          >
                            {active ? '✓' : '·'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit/Create Modal */}
      <ModalDialog
        open={Boolean(editing)}
        onClose={() => {
          setEditing(null);
          setIsNew(false);
        }}
        title={isNew ? 'Tambah Program Rencana Kerja Tahunan' : 'Ubah Program RKT'}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tahun Pelaksanaan
                </label>
                <input
                  type="number"
                  value={editing.tahun}
                  onChange={(e) => setEditing({ ...editing, tahun: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status & Capaian (%)
                </label>
                <div className="flex gap-2">
                  <select
                    value={editing.statusPelaksanaan}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        statusPelaksanaan: e.target.value as AnnualWorkPlanItem['statusPelaksanaan'],
                      })
                    }
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="Belum Mulai">Belum Mulai</option>
                    <option value="Berjalan">Berjalan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editing.persentaseCapaian}
                    onChange={(e) =>
                      setEditing({ ...editing, persentaseCapaian: Number(e.target.value) })
                    }
                    className="w-20 px-2 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular text-right"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Program Kerja *
                </label>
                <input
                  type="text"
                  required
                  value={editing.programKerja}
                  onChange={(e) => setEditing({ ...editing, programKerja: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kegiatan Utama *
                </label>
                <input
                  type="text"
                  required
                  value={editing.kegiatan}
                  onChange={(e) => setEditing({ ...editing, kegiatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Dasar Penyusunan
                </label>
                <input
                  type="text"
                  value={editing.dasarPenyusunan}
                  onChange={(e) => setEditing({ ...editing, dasarPenyusunan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sasaran
                </label>
                <input
                  type="text"
                  value={editing.sasaran}
                  onChange={(e) => setEditing({ ...editing, sasaran: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tujuan *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editing.tujuan}
                  onChange={(e) => setEditing({ ...editing, tujuan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Indikator Keberhasilan
                </label>
                <input
                  type="text"
                  value={editing.indikatorKeberhasilan}
                  onChange={(e) =>
                    setEditing({ ...editing, indikatorKeberhasilan: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Target & Hasil Diharapkan
                </label>
                <input
                  type="text"
                  value={editing.target}
                  onChange={(e) => setEditing({ ...editing, target: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Jadwal Pelaksanaan Bulanan
                </span>
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                  {MONTHS.map((label, idx) => {
                    const mNum = idx + 1;
                    const active = editing.jadwalBulanan.includes(mNum);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleMonth(mNum)}
                        className={`py-1.5 rounded-md text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
              >
                Simpan RKT (Demo)
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Print Preview Modal */}
      <ModalDialog
        open={printPreview}
        onClose={() => setPrintPreview(false)}
        title="Pratinjau Cetak Rencana Kerja Tahunan (DEMO)"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4 text-xs">
          <div className="text-center border-b border-slate-200 pb-3">
            <p className="font-bold text-sm text-slate-900">
              DINAS PENDIDIKAN KABUPATEN JEMBER
            </p>
            <p className="text-slate-600">
              RENCANA KERJA TAHUNAN PENGAWAS SMP · TAHUN {yearFilter} (DOKUMEN DEMO)
            </p>
          </div>
          {visiblePlans.map((item, idx) => (
            <div key={item.id} className="p-3 rounded-lg border border-slate-200 space-y-1">
              <p className="font-semibold text-slate-900">
                {idx + 1}. {item.programKerja}
              </p>
              <p className="text-slate-600">Pengawas: {item.namaPengawas}</p>
              <p className="text-slate-600">Tujuan: {item.tujuan}</p>
              <p className="text-slate-600">
                Indikator: {item.indikatorKeberhasilan} · Capaian: {item.persentaseCapaian}%
              </p>
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                window.print();
                onNotify('info', 'Dialog cetak peramban dibuka. Ekspor PDF/Excel lengkap tersedia pada Tahap 3.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Sekarang</span>
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
