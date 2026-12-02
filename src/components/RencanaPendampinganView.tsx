import React, { useMemo, useState } from 'react';
import { Eye, Link2, Plus, Search } from 'lucide-react';
import type {
  ActiveUserSession,
  AnnualWorkPlanItem,
  MentoringPlan,
  School,
} from '../types/simMutu';
import { EmptyState, ModalDialog, PageHeader, StatusText } from './CommonUI';

export function RencanaPendampinganView({
  user,
  plans,
  workPlans,
  schools,
  onSavePlan,
  onNotify,
}: {
  user: ActiveUserSession;
  plans: MentoringPlan[];
  workPlans: AnnualWorkPlanItem[];
  schools: School[];
  onSavePlan: (plan: MentoringPlan, isNew: boolean) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<'Semua' | 'Ganjil' | 'Genap'>('Semua');
  const [selected, setSelected] = useState<MentoringPlan | null>(null);
  const [editing, setEditing] = useState<MentoringPlan | null>(null);

  const visiblePlans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plans.filter((p) => {
      if (user.role === 'pengawas' && user.supervisorId && p.supervisorId !== user.supervisorId) {
        return false;
      }
      if (semesterFilter !== 'Semua' && p.semester !== semesterFilter) return false;
      if (q) {
        return (
          p.namaSekolah.toLowerCase().includes(q) ||
          p.fokusPendampingan.toLowerCase().includes(q) ||
          p.npsn.includes(q)
        );
      }
      return true;
    });
  }, [plans, user, semesterFilter, query]);

  const mySchools = useMemo(() => {
    if (user.role === 'admin') return schools;
    return schools.filter((s) => s.supervisorId === user.supervisorId);
  }, [schools, user]);

  const openCreate = () => {
    const defaultSchool = mySchools[0] || schools[0];
    const defaultRkt = workPlans[0];
    setEditing({
      id: `rp-${Date.now()}`,
      workPlanId: defaultRkt?.id || '',
      workPlanTitle: defaultRkt?.programKerja || 'Program RKT Tahunan',
      supervisorId: user.supervisorId || 'sup-01',
      namaPengawas: user.name,
      schoolId: defaultSchool?.id || '',
      namaSekolah: defaultSchool?.namaSekolah || '',
      npsn: defaultSchool?.npsn || '',
      tahunPelajaran: '2025/2026',
      semester: 'Genap',
      fokusPendampingan: '',
      kondisiAwalSekolah: '',
      identifikasiMasalah: '',
      tujuanPendampingan: '',
      strategiPendampingan: '',
      langkahKegiatan: ['Pertemuan awal kepala sekolah & tim mutu'],
      jadwal: '',
      indikatorKeberhasilan: '',
      targetPerubahan: '',
      buktiDiperlukan: '',
      status: 'Aktif',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.fokusPendampingan.trim() || !editing.schoolId || !editing.tujuanPendampingan.trim()) {
      onNotify('error', 'Sekolah, fokus pendampingan, dan tujuan pendampingan wajib diisi.');
      return;
    }
    const chosenSchool = schools.find((s) => s.id === editing.schoolId);
    const chosenRkt = workPlans.find((w) => w.id === editing.workPlanId);
    onSavePlan(
      {
        ...editing,
        namaSekolah: chosenSchool?.namaSekolah || editing.namaSekolah,
        npsn: chosenSchool?.npsn || editing.npsn,
        workPlanTitle: chosenRkt?.programKerja || editing.workPlanTitle,
      },
      true
    );
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rencana Pendampingan Sekolah"
        description="Perencanaan pendampingan spesifik per sekolah binaan yang terhubung langsung ke Rencana Kerja Tahunan pengawas (Data DEMO)."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Rencana Pendampingan</span>
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama sekolah, NPSN, atau fokus pendampingan..."
            aria-label="Cari rencana pendampingan"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
          />
        </div>
        <select
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value as 'Semua' | 'Ganjil' | 'Genap')}
          aria-label="Filter semester"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
        >
          <option value="Semua">Semua Semester</option>
          <option value="Ganjil">Semester Ganjil</option>
          <option value="Genap">Semester Genap</option>
        </select>
      </div>

      {visiblePlans.length === 0 ? (
        <EmptyState
          title="Belum ada rencana pendampingan"
          description="Buat rencana pendampingan untuk sekolah binaan agar dapat ditautkan ke laporan pelaksanaan pendampingan."
          actionLabel="Buat Rencana Pertama"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visiblePlans.map((p) => (
            <article
              key={p.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 font-mono-tabular">
                      NPSN {p.npsn} · TA {p.tahunPelajaran} ({p.semester})
                    </p>
                    <h2 className="mt-1 text-sm font-bold text-slate-900">
                      {p.namaSekolah}
                    </h2>
                  </div>
                  <StatusText status={p.status} />
                </div>

                <p className="mt-2.5 text-xs font-semibold text-sky-800">
                  Fokus: {p.fokusPendampingan}
                </p>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {p.tujuanPendampingan}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Link2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="truncate">Terkait RKT: {p.workPlanTitle}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-slate-500">Pengawas: {p.namaPengawas}</span>
                <button
                  type="button"
                  onClick={() => setSelected(p)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Rincian</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.namaSekolah || 'Rincian Rencana Pendampingan'}
        subtitle={
          selected
            ? `NPSN ${selected.npsn} · TA ${selected.tahunPelajaran} Semester ${selected.semester}`
            : undefined
        }
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-4 text-xs leading-relaxed">
            <div className="p-3 rounded-lg bg-sky-50 border border-sky-200/70 text-sky-900">
              <span className="font-semibold">Program RKT Induk: </span>
              {selected.workPlanTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-slate-800">Kondisi Awal Sekolah</p>
                <p className="mt-1 text-slate-600">{selected.kondisiAwalSekolah}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Identifikasi Masalah</p>
                <p className="mt-1 text-slate-600">{selected.identifikasiMasalah}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Tujuan Pendampingan</p>
                <p className="mt-1 text-slate-600">{selected.tujuanPendampingan}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Strategi Pendampingan</p>
                <p className="mt-1 text-slate-600">{selected.strategiPendampingan}</p>
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Langkah Kegiatan</p>
              <ol className="mt-1 list-decimal pl-5 space-y-1 text-slate-600">
                {selected.langkahKegiatan.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ol>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="font-semibold text-slate-800">Indikator & Target Perubahan</p>
                <p className="mt-1 text-slate-600">
                  {selected.indikatorKeberhasilan} — {selected.targetPerubahan}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Jadwal & Bukti Diperlukan</p>
                <p className="mt-1 text-slate-600">
                  {selected.jadwal} · Bukti: {selected.buktiDiperlukan}
                </p>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Create Modal */}
      <ModalDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Buat Rencana Pendampingan Sekolah (DEMO)"
        maxWidth="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sekolah Binaan *
                </label>
                <select
                  value={editing.schoolId}
                  onChange={(e) => setEditing({ ...editing, schoolId: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  {mySchools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.namaSekolah} ({s.npsn})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tautkan ke Program RKT
                </label>
                <select
                  value={editing.workPlanId}
                  onChange={(e) => setEditing({ ...editing, workPlanId: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  {workPlans.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.programKerja}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tahun Pelajaran
                </label>
                <input
                  type="text"
                  value={editing.tahunPelajaran}
                  onChange={(e) => setEditing({ ...editing, tahunPelajaran: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Semester
                </label>
                <select
                  value={editing.semester}
                  onChange={(e) =>
                    setEditing({ ...editing, semester: e.target.value as 'Ganjil' | 'Genap' })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Fokus Pendampingan *
                </label>
                <input
                  type="text"
                  required
                  value={editing.fokusPendampingan}
                  onChange={(e) => setEditing({ ...editing, fokusPendampingan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kondisi Awal Sekolah
                </label>
                <textarea
                  rows={2}
                  value={editing.kondisiAwalSekolah}
                  onChange={(e) => setEditing({ ...editing, kondisiAwalSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Identifikasi Masalah
                </label>
                <textarea
                  rows={2}
                  value={editing.identifikasiMasalah}
                  onChange={(e) => setEditing({ ...editing, identifikasiMasalah: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tujuan Pendampingan *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editing.tujuanPendampingan}
                  onChange={(e) => setEditing({ ...editing, tujuanPendampingan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Strategi Pendampingan
                </label>
                <input
                  type="text"
                  value={editing.strategiPendampingan}
                  onChange={(e) => setEditing({ ...editing, strategiPendampingan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jadwal & Bukti Diperlukan
                </label>
                <input
                  type="text"
                  value={editing.jadwal}
                  onChange={(e) => setEditing({ ...editing, jadwal: e.target.value })}
                  placeholder="Contoh: April - Juni 2026"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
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
                Simpan Rencana (Demo)
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
