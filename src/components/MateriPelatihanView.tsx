import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, GraduationCap, Plus, Search } from 'lucide-react';
import type { ActiveUserSession, TrainingMaterial } from '../types/simMutu';
import { EmptyState, ModalDialog, PageHeader, StatusText } from './CommonUI';

export function MateriPelatihanView({
  user,
  materials,
  onAddMaterial,
  onNotify,
}: {
  user: ActiveUserSession;
  materials: TrainingMaterial[];
  onAddMaterial: (item: TrainingMaterial) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [temaFilter, setTemaFilter] = useState('Semua');
  const [uploadOpen, setUploadOpen] = useState(false);

  const [form, setForm] = useState({
    judulMateri: '',
    namaPelatihan: '',
    penyelenggara: '',
    tahunPelatihan: 2026,
    tanggalKegiatan: '2026-03-10',
    kategoriTema: 'Coaching & Pendampingan',
    formatBerkas: 'PDF' as TrainingMaterial['formatBerkas'],
    tautanAtauFile: '',
    deskripsi: '',
    kataKunci: 'Pelatihan, Pengawas',
  });

  const themes = useMemo(
    () => Array.from(new Set(materials.map((m) => m.kategoriTema))),
    [materials]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return materials.filter((m) => {
      if (temaFilter !== 'Semua' && m.kategoriTema !== temaFilter) return false;
      if (q) {
        return (
          m.judulMateri.toLowerCase().includes(q) ||
          m.namaPelatihan.toLowerCase().includes(q) ||
          m.penyelenggara.toLowerCase().includes(q) ||
          m.kataKunci.some((k) => k.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [materials, query, temaFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.judulMateri.trim() || !form.namaPelatihan.trim() || !form.tautanAtauFile.trim()) {
      onNotify('error', 'Judul materi, nama pelatihan, dan berkas/tautan wajib diisi.');
      return;
    }
    onAddMaterial({
      id: `mat-${Date.now()}`,
      judulMateri: form.judulMateri,
      namaPelatihan: form.namaPelatihan,
      penyelenggara: form.penyelenggara || 'Dinas Pendidikan / BBGP',
      tahunPelatihan: form.tahunPelatihan,
      tanggalKegiatan: form.tanggalKegiatan,
      supervisorId: user.supervisorId || 'sup-01',
      namaPengunggah: user.name,
      deskripsi: form.deskripsi || 'Materi hasil pelatihan pengawas SMP.',
      kategoriTema: form.kategoriTema,
      formatBerkas: form.formatBerkas,
      tautanAtauFile: form.tautanAtauFile,
      kataKunci: form.kataKunci
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      statusVerifikasi: user.role === 'admin' ? 'Terverifikasi' : 'Menunggu verifikasi',
    });
    setUploadOpen(false);
    setForm({ ...form, judulMateri: '', namaPelatihan: '', tautanAtauFile: '', deskripsi: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pusat Materi Pelatihan Pengawas"
        description="Ruang berbagi modul webinar, bimtek, workshop, dan sumber pengembangan kompetensi antar pengawas SMP Kabupaten Jember (Data DEMO)."
        actions={
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-4 h-4" />
            <span>Bagikan Materi Pelatihan</span>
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
            placeholder="Cari judul materi, nama pelatihan, penyelenggara, atau kata kunci..."
            aria-label="Cari materi pelatihan"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
          />
        </div>
        <select
          value={temaFilter}
          onChange={(e) => setTemaFilter(e.target.value)}
          aria-label="Filter tema materi"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
        >
          <option value="Semua">Semua Tema Pelatihan</option>
          {themes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Materi tidak ditemukan"
          description="Belum ada materi pelatihan yang cocok dengan pencarian Anda."
          actionLabel="Bagikan Materi"
          onAction={() => setUploadOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((mat) => (
            <article
              key={mat.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                    <GraduationCap className="w-4 h-4" />
                    {mat.kategoriTema} · {mat.formatBerkas}
                  </span>
                  <StatusText status={mat.statusVerifikasi} />
                </div>
                <h2 className="mt-2 text-sm font-bold text-slate-900 leading-snug">
                  {mat.judulMateri}
                </h2>
                <p className="mt-1 text-xs font-medium text-sky-800">
                  {mat.namaPelatihan} ({mat.penyelenggara})
                </p>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {mat.deskripsi}
                </p>
                <p className="mt-2 text-[11px] text-slate-500">
                  Kata kunci: {mat.kataKunci.join(', ')}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 truncate">
                  Oleh {mat.namaPengunggah} · {mat.tanggalKegiatan}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onNotify(
                      'success',
                      `Mengakses materi "${mat.tautanAtauFile}" (${mat.formatBerkas} - Demo).`
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 font-medium shrink-0"
                >
                  {mat.formatBerkas === 'Google Drive' || mat.formatBerkas === 'Tautan' ? (
                    <ExternalLink className="w-3.5 h-3.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Buka / Unduh</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Upload Material Modal */}
      <ModalDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Bagikan Materi Pelatihan Pengawas (DEMO)"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Judul Materi *
              </label>
              <input
                type="text"
                required
                value={form.judulMateri}
                onChange={(e) => setForm({ ...form, judulMateri: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Pelatihan / Webinar *
              </label>
              <input
                type="text"
                required
                value={form.namaPelatihan}
                onChange={(e) => setForm({ ...form, namaPelatihan: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Penyelenggara
              </label>
              <input
                type="text"
                value={form.penyelenggara}
                onChange={(e) => setForm({ ...form, penyelenggara: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kategori Tema
              </label>
              <input
                type="text"
                value={form.kategoriTema}
                onChange={(e) => setForm({ ...form, kategoriTema: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Format Berkas / Tautan
              </label>
              <select
                value={form.formatBerkas}
                onChange={(e) =>
                  setForm({
                    ...form,
                    formatBerkas: e.target.value as TrainingMaterial['formatBerkas'],
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
              >
                <option value="PDF">PDF</option>
                <option value="Word">Word (DOC/DOCX)</option>
                <option value="PowerPoint">PowerPoint (PPT/PPTX)</option>
                <option value="Excel">Excel (XLS/XLSX)</option>
                <option value="Video">Video</option>
                <option value="Google Drive">Tautan Google Drive</option>
                <option value="Tautan">Tautan Sumber Pembelajaran</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama File atau Tautan *
              </label>
              <input
                type="text"
                required
                value={form.tautanAtauFile}
                onChange={(e) => setForm({ ...form, tautanAtauFile: e.target.value })}
                placeholder="materi_bimtek.pptx atau https://drive.google.com/..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Deskripsi</label>
              <textarea
                rows={2}
                value={form.deskripsi}
                onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
            >
              Bagikan Materi (Demo)
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
