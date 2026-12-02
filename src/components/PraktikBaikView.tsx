import React, { useMemo, useState } from 'react';
import { Award, Eye, Plus, Search, Share2, Sparkles } from 'lucide-react';
import type {
  ActiveUserSession,
  School,
  SchoolGoodPractice,
  SupervisionGoodPractice,
} from '../types/simMutu';
import { ASSETS } from '../data/demoData';
import { EmptyState, ModalDialog, PageHeader, SafeImage, StatusText } from './CommonUI';

export function PraktikBaikView({
  mode,
  user,
  supervisionPractices,
  schoolPractices,
  schools,
  onAddSupervisionPractice,
  onAddSchoolPractice,
  onNotify,
}: {
  mode: 'pengawasan' | 'sekolah';
  user: ActiveUserSession;
  supervisionPractices: SupervisionGoodPractice[];
  schoolPractices: SchoolGoodPractice[];
  schools: School[];
  onAddSupervisionPractice: (item: SupervisionGoodPractice) => void;
  onAddSchoolPractice: (item: SchoolGoodPractice) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('Semua');
  const [selectedSup, setSelectedSup] = useState<SupervisionGoodPractice | null>(null);
  const [selectedSch, setSelectedSch] = useState<SchoolGoodPractice | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Create state for supervision practice
  const [supForm, setSupForm] = useState({
    judul: '',
    sekolahDampingan: '',
    kategori: 'Perencanaan Berbasis Data',
    latarBelakang: '',
    strategiInovasi: '',
    hasil: '',
    dampak: '',
  });

  // Create state for school practice
  const [schForm, setSchForm] = useState({
    jenis: 'Program Unggulan Sekolah' as 'Praktik Baik Sekolah' | 'Program Unggulan Sekolah',
    schoolId: schools[0]?.id || '',
    judulProgram: '',
    latarBelakang: '',
    inovasiSekolah: '',
    hasilDanDampak: '',
  });

  const filteredSup = useMemo(() => {
    const q = query.trim().toLowerCase();
    return supervisionPractices.filter((p) => {
      if (yearFilter !== 'Semua' && String(p.tahun) !== yearFilter) return false;
      if (q) {
        return (
          p.judul.toLowerCase().includes(q) ||
          p.namaPengawas.toLowerCase().includes(q) ||
          p.kategori.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [supervisionPractices, query, yearFilter]);

  const filteredSch = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schoolPractices.filter((p) => {
      if (yearFilter !== 'Semua' && String(p.tahunPelaksanaan) !== yearFilter) return false;
      if (q) {
        return (
          p.judulProgram.toLowerCase().includes(q) ||
          p.namaSekolah.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [schoolPractices, query, yearFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'pengawasan') {
      if (!supForm.judul.trim() || !supForm.strategiInovasi.trim()) {
        onNotify('error', 'Judul dan strategi inovasi pendampingan wajib diisi.');
        return;
      }
      onAddSupervisionPractice({
        id: `pbp-${Date.now()}`,
        judul: supForm.judul,
        supervisorId: user.supervisorId || 'sup-01',
        namaPengawas: user.name,
        tahun: 2026,
        sekolahDampingan: supForm.sekolahDampingan || 'Sekolah Binaan Kab. Jember [DEMO]',
        kategori: supForm.kategori,
        latarBelakang: supForm.latarBelakang || 'Kebutuhan peningkatan mutu pendampingan.',
        masalahDihadapi: 'Kesenjangan implementasi program mutu di lapangan.',
        tujuan: 'Meningkatkan efektivitas pendampingan satuan pendidikan.',
        strategiInovasi: supForm.strategiInovasi,
        tahapanPelaksanaan: ['Identifikasi', 'Pendampingan', 'Evaluasi & Refleksi'],
        hasil: supForm.hasil || 'Terimplementasi di sekolah binaan.',
        dampak: supForm.dampak || 'Peningkatan budaya mutu kolaboratif.',
        faktorKeberhasilan: 'Kolaborasi aktif kepala sekolah dan tim kurikulum.',
        pelajaranDiperoleh: 'Pendampingan berkelanjutan lebih efektif dibanding supervisi satu arah.',
        fotoUrl: ASSETS.schoolCampus,
        videoAtauTautan: 'https://drive.google.com/demo-praktik-baik',
        dokumenPendukung: 'Dokumentasi_Praktik_Baik.pdf',
        statusVerifikasi: user.role === 'admin' ? 'Terverifikasi' : 'Menunggu verifikasi',
      });
    } else {
      if (!schForm.judulProgram.trim() || !schForm.inovasiSekolah.trim()) {
        onNotify('error', 'Judul program dan deskripsi inovasi sekolah wajib diisi.');
        return;
      }
      const chosenSchool = schools.find((s) => s.id === schForm.schoolId);
      onAddSchoolPractice({
        id: `pbs-${Date.now()}`,
        jenis: schForm.jenis,
        schoolId: schForm.schoolId,
        namaSekolah: chosenSchool?.namaSekolah || '',
        judulProgram: schForm.judulProgram,
        supervisorId: chosenSchool?.supervisorId || user.supervisorId || 'sup-01',
        namaPengawasPembina: chosenSchool?.namaPengawasPembina || user.name,
        tahunPelaksanaan: 2026,
        latarBelakang: schForm.latarBelakang || 'Pengembangan potensi unggulan sekolah.',
        tujuan: 'Meningkatkan daya saing dan mutu layanan peserta didik.',
        sasaran: 'Seluruh warga sekolah',
        strategiPelaksanaan: 'Implementasi bertahap terintegrasi budaya sekolah.',
        inovasiSekolah: schForm.inovasiSekolah,
        hasilDanDampak: schForm.hasilDanDampak || 'Memberikan dampak positif bagi ekosistem belajar.',
        dokumentasiUrl: ASSETS.schoolCampus,
        statusVerifikasi: user.role === 'admin' ? 'Terverifikasi' : 'Menunggu verifikasi',
      });
    }
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          mode === 'pengawasan'
            ? 'Praktik Baik Pengawasan SMP'
            : 'Praktik Baik & Program Unggulan Sekolah'
        }
        description={
          mode === 'pengawasan'
            ? 'Pusat berbagi strategi, inovasi pendampingan, dan refleksi praktik baik seluruh pengawas SMP Kabupaten Jember (Data DEMO).'
            : 'Dokumentasi inovasi dan program unggulan sekolah binaan SMP se-Kabupaten Jember untuk saling menginspirasi antar satuan pendidikan (Data DEMO).'
        }
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-4 h-4" />
            <span>{mode === 'pengawasan' ? 'Unggah Praktik Pengawasan' : 'Unggah Program Sekolah'}</span>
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
            placeholder="Cari judul praktik baik, nama pengawas, atau sekolah..."
            aria-label="Cari praktik baik"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
          />
        </div>
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          aria-label="Filter tahun praktik baik"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
        >
          <option value="Semua">Semua Tahun</option>
          <option value="2026">2026</option>
          <option value="2025">2025</option>
        </select>
      </div>

      {mode === 'pengawasan' ? (
        filteredSup.length === 0 ? (
          <EmptyState
            title="Belum ada praktik baik pengawasan"
            description="Jadilah pengawas pertama yang membagikan praktik baik pendampingan."
            actionLabel="Unggah Praktik Baik"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredSup.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col"
              >
                <SafeImage
                  src={item.fotoUrl}
                  alt={item.judul}
                  className="w-full h-44 object-cover border-b border-slate-200"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {item.kategori} · {item.tahun}
                      </span>
                      <StatusText status={item.statusVerifikasi} />
                    </div>
                    <h2 className="mt-2 text-sm font-bold text-slate-900 leading-snug">
                      {item.judul}
                    </h2>
                    <p className="mt-1 text-xs text-sky-700 font-medium">
                      {item.namaPengawas} · {item.sekolahDampingan}
                    </p>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">
                      {item.strategiInovasi}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        onNotify('info', `Tautan berbagi praktik baik "${item.judul}" disalin (Demo).`)
                      }
                      className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Bagikan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSup(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Baca Lengkap</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : filteredSch.length === 0 ? (
        <EmptyState
          title="Belum ada praktik baik sekolah"
          description="Unggah program unggulan atau inovasi sekolah binaan Anda."
          actionLabel="Unggah Program Sekolah"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSch.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col"
            >
              <SafeImage
                src={item.dokumentasiUrl}
                alt={item.judulProgram}
                className="w-full h-44 object-cover border-b border-slate-200"
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-violet-700">
                      <Sparkles className="w-3.5 h-3.5" />
                      {item.jenis} · {item.tahunPelaksanaan}
                    </span>
                    <StatusText status={item.statusVerifikasi} />
                  </div>
                  <h2 className="mt-2 text-sm font-bold text-slate-900 leading-snug">
                    {item.judulProgram}
                  </h2>
                  <p className="mt-1 text-xs text-sky-700 font-medium">
                    {item.namaSekolah} · Pembina: {item.namaPengawasPembina}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2">
                    {item.inovasiSekolah}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedSch(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pelajari Program</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Supervision Practice Modal */}
      <ModalDialog
        open={Boolean(selectedSup)}
        onClose={() => setSelectedSup(null)}
        title={selectedSup?.judul || ''}
        subtitle={
          selectedSup
            ? `${selectedSup.namaPengawas} · ${selectedSup.sekolahDampingan}`
            : undefined
        }
        maxWidth="max-w-3xl"
      >
        {selectedSup && (
          <div className="space-y-4 text-xs leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-slate-800">Latar Belakang & Masalah</p>
                <p className="mt-1 text-slate-600">
                  {selectedSup.latarBelakang} {selectedSup.masalahDihadapi}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Strategi & Inovasi Pendampingan</p>
                <p className="mt-1 text-slate-600">{selectedSup.strategiInovasi}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Hasil & Dampak</p>
                <p className="mt-1 text-slate-600">
                  {selectedSup.hasil} — {selectedSup.dampak}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Pelajaran yang Diperoleh</p>
                <p className="mt-1 text-slate-600">{selectedSup.pelajaranDiperoleh}</p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-700">
                <Award className="w-4 h-4 text-sky-600" />
                Dokumen Pendukung: {selectedSup.dokumenPendukung}
              </span>
              <span className="text-sky-700 font-medium">{selectedSup.videoAtauTautan}</span>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Detail School Practice Modal */}
      <ModalDialog
        open={Boolean(selectedSch)}
        onClose={() => setSelectedSch(null)}
        title={selectedSch?.judulProgram || ''}
        subtitle={selectedSch ? `${selectedSch.namaSekolah} · ${selectedSch.jenis}` : undefined}
        maxWidth="max-w-3xl"
      >
        {selectedSch && (
          <div className="space-y-4 text-xs leading-relaxed">
            <p className="text-slate-600">
              <strong className="text-slate-900">Latar Belakang: </strong>
              {selectedSch.latarBelakang}
            </p>
            <p className="text-slate-600">
              <strong className="text-slate-900">Tujuan & Sasaran: </strong>
              {selectedSch.tujuan} ({selectedSch.sasaran})
            </p>
            <p className="text-slate-600">
              <strong className="text-slate-900">Inovasi Sekolah: </strong>
              {selectedSch.inovasiSekolah}
            </p>
            <p className="text-slate-600">
              <strong className="text-slate-900">Hasil & Dampak: </strong>
              {selectedSch.hasilDanDampak}
            </p>
          </div>
        )}
      </ModalDialog>

      {/* Create Modal */}
      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={
          mode === 'pengawasan'
            ? 'Unggah Praktik Baik Pengawasan (DEMO)'
            : 'Unggah Praktik Baik / Program Unggulan Sekolah (DEMO)'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'pengawasan' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Judul Praktik Baik *
                </label>
                <input
                  type="text"
                  required
                  value={supForm.judul}
                  onChange={(e) => setSupForm({ ...supForm, judul: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={supForm.kategori}
                    onChange={(e) => setSupForm({ ...supForm, kategori: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sekolah Dampingan
                  </label>
                  <input
                    type="text"
                    value={supForm.sekolahDampingan}
                    onChange={(e) => setSupForm({ ...supForm, sekolahDampingan: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Strategi atau Inovasi Pendampingan *
                </label>
                <textarea
                  rows={3}
                  required
                  value={supForm.strategiInovasi}
                  onChange={(e) => setSupForm({ ...supForm, strategiInovasi: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hasil & Dampak
                </label>
                <textarea
                  rows={2}
                  value={supForm.hasil}
                  onChange={(e) => setSupForm({ ...supForm, hasil: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Jenis</label>
                  <select
                    value={schForm.jenis}
                    onChange={(e) =>
                      setSchForm({
                        ...schForm,
                        jenis: e.target.value as 'Praktik Baik Sekolah' | 'Program Unggulan Sekolah',
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="Program Unggulan Sekolah">Program Unggulan Sekolah</option>
                    <option value="Praktik Baik Sekolah">Praktik Baik Sekolah</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sekolah Binaan
                  </label>
                  <select
                    value={schForm.schoolId}
                    onChange={(e) => setSchForm({ ...schForm, schoolId: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                  >
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.namaSekolah}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Judul Program / Praktik Baik *
                </label>
                <input
                  type="text"
                  required
                  value={schForm.judulProgram}
                  onChange={(e) => setSchForm({ ...schForm, judulProgram: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Inovasi & Strategi Sekolah *
                </label>
                <textarea
                  rows={3}
                  required
                  value={schForm.inovasiSekolah}
                  onChange={(e) => setSchForm({ ...schForm, inovasiSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
            >
              Simpan & Ajukan Kurasi (Demo)
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
