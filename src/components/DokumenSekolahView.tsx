import React, { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  FolderLock,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type {
  ActiveUserSession,
  School,
  SchoolDocCategory,
  SchoolDocument,
} from '../types/simMutu';
import { SCHOOL_DOC_CATEGORIES } from '../data/demoData';
import { canEditSchoolDocument } from '../utils/simMutuLogic';
import { EmptyState, ModalDialog, PageHeader, StatusText } from './CommonUI';

export function DokumenSekolahView({
  user,
  documents,
  schools,
  onAddDocument,
  onDeleteDocument,
  onNotify,
}: {
  user: ActiveUserSession;
  documents: SchoolDocument[];
  schools: School[];
  onAddDocument: (doc: SchoolDocument) => void;
  onDeleteDocument: (docId: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [schoolFilter, setSchoolFilter] = useState<string>('Semua');
  const [previewDoc, setPreviewDoc] = useState<SchoolDocument | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const myBinaanSchools = useMemo(() => {
    if (user.role === 'admin') return schools;
    return schools.filter((s) => s.supervisorId === user.supervisorId);
  }, [schools, user]);

  const [newDoc, setNewDoc] = useState<{
    namaDokumen: string;
    kategori: SchoolDocCategory;
    tahunDokumen: number;
    schoolId: string;
    deskripsi: string;
    versiDokumen: string;
    tipeSumber: 'Berkas Unggahan' | 'Tautan Google Drive';
    namaFileAtauTautan: string;
  }>({
    namaDokumen: '',
    kategori: 'Kurikulum satuan pendidikan',
    tahunDokumen: 2026,
    schoolId: myBinaanSchools[0]?.id || schools[0]?.id || '',
    deskripsi: '',
    versiDokumen: 'v1.0',
    tipeSumber: 'Berkas Unggahan',
    namaFileAtauTautan: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (categoryFilter !== 'Semua' && d.kategori !== categoryFilter) return false;
      if (schoolFilter !== 'Semua' && d.schoolId !== schoolFilter) return false;
      if (q) {
        return (
          d.namaDokumen.toLowerCase().includes(q) ||
          d.namaSekolah.toLowerCase().includes(q) ||
          d.namaPengunggah.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [documents, categoryFilter, schoolFilter, query]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.namaDokumen.trim() || !newDoc.namaFileAtauTautan.trim() || !newDoc.schoolId) {
      onNotify('error', 'Nama dokumen, sekolah binaan, dan nama berkas/tautan wajib diisi.');
      return;
    }
    const targetSchool = schools.find((s) => s.id === newDoc.schoolId);
    onAddDocument({
      id: `doc-${Date.now()}`,
      namaDokumen: newDoc.namaDokumen,
      kategori: newDoc.kategori,
      tahunDokumen: newDoc.tahunDokumen,
      schoolId: newDoc.schoolId,
      namaSekolah: targetSchool?.namaSekolah || '',
      supervisorId: targetSchool?.supervisorId || user.supervisorId || 'sup-01',
      namaPengunggah: user.name,
      tanggalUnggah: '2026-04-04',
      deskripsi: newDoc.deskripsi || 'Dokumen internal sekolah binaan.',
      versiDokumen: newDoc.versiDokumen,
      tipeSumber: newDoc.tipeSumber,
      namaFileAtauTautan: newDoc.namaFileAtauTautan,
      ukuranFile: newDoc.tipeSumber === 'Berkas Unggahan' ? '2.4 MB (Demo)' : undefined,
      klasifikasiKeamanan: 'JANGAN PUBLIK',
    });
    setUploadOpen(false);
    setNewDoc({ ...newDoc, namaDokumen: '', deskripsi: '', namaFileAtauTautan: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dokumen Administrasi Sekolah"
        description="Repositori internal sekolah SMP se-Kabupaten Jember. Seluruh pengawas terdaftar dapat membaca dan mengunduh dokumen untuk belajar lintas binaan, namun perubahan hanya diizinkan bagi pengawas pembina terkait atau Admin."
        actions={
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-4 h-4" />
            <span>Unggah Dokumen Sekolah</span>
          </button>
        }
      />

      {/* Security Classification Notice */}
      <div className="rounded-xl bg-rose-50/75 border border-rose-200 px-4 py-3 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
        <div className="text-xs text-rose-900 leading-relaxed">
          <p className="font-bold">
            KEBIJAKAN KEAMANAN: JANGAN PUBLIK (Akses Terbatas Pengawas & Admin Terdaftar)
          </p>
          <p className="mt-0.5 text-rose-800">
            Seluruh berkas internal sekolah disimpan pada private storage dengan signed URL berbatas waktu (diimplementasikan penuh melalui Supabase Storage pada Tahap 2).
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul dokumen, sekolah, atau pengunggah..."
            aria-label="Cari dokumen administrasi sekolah"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter kategori dokumen"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
        >
          <option value="Semua">Semua Kategori Dokumen</option>
          {SCHOOL_DOC_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          aria-label="Filter sekolah"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
        >
          <option value="Semua">Semua Sekolah</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.namaSekolah}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Dokumen tidak ditemukan"
          description="Tidak ada dokumen administrasi sekolah yang cocok dengan filter saat ini."
          actionLabel="Unggah Dokumen"
          onAction={() => setUploadOpen(true)}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                  <th className="py-3 px-4">Dokumen & Klasifikasi</th>
                  <th className="py-3 px-4">Kategori & Tahun</th>
                  <th className="py-3 px-4">Sekolah & Pengunggah</th>
                  <th className="py-3 px-4">Versi</th>
                  <th className="py-3 px-4 text-right">Akses & Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((doc) => {
                  const canEdit = canEditSchoolDocument(user, doc, schools);
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 max-w-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <StatusText status={doc.klasifikasiKeamanan} />
                        </div>
                        <p className="font-semibold text-slate-900">{doc.namaDokumen}</p>
                        <p className="mt-0.5 text-slate-500 line-clamp-1">{doc.deskripsi}</p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                        <p className="font-medium">{doc.kategori}</p>
                        <p className="text-[11px] text-slate-500 font-mono-tabular">
                          Tahun {doc.tahunDokumen} · {doc.tipeSumber}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900">{doc.namaSekolah}</p>
                        <p className="text-[11px] text-slate-500">
                          {doc.namaPengunggah} · {doc.tanggalUnggah}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular whitespace-nowrap text-slate-700">
                        {doc.versiDokumen}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Akses / Unduh</span>
                          </button>
                          {canEdit ? (
                            <button
                              type="button"
                              onClick={() => onDeleteDocument(doc.id)}
                              aria-label={`Hapus dokumen ${doc.namaDokumen}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          ) : (
                            <span
                              title="Hanya pengawas pembina sekolah ini atau Admin yang dapat mengubah/menghapus"
                              className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] text-slate-400"
                            >
                              <Lock className="w-3 h-3" />
                              <span>Baca Saja</span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Signed URL Access Preview Modal */}
      <ModalDialog
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title="Akses Dokumen Internal (Signed URL Demo)"
        subtitle={previewDoc?.namaSekolah}
      >
        {previewDoc && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <StatusText status={previewDoc.klasifikasiKeamanan} />
                <span className="font-mono-tabular text-slate-500">
                  Versi {previewDoc.versiDokumen}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 pt-1">{previewDoc.namaDokumen}</p>
              <p className="text-slate-600">{previewDoc.deskripsi}</p>
              <p className="font-mono-tabular text-slate-500 pt-1">
                Sumber: {previewDoc.namaFileAtauTautan}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-sky-50 border border-sky-200/80 text-sky-900 flex items-start gap-2.5">
              <FolderLock className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Simulasi Signed URL Terbatas (Berlaku 15 Menit)</p>
                <p className="mt-0.5 text-sky-800">
                  Pada Tahap 2, sistem akan membuat tautan sementara terenkripsi dari bucket privat Supabase Storage tanpa mengekspos tautan publik permanen.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  onNotify('success', `Simulasi unduhan dokumen "${previewDoc.namaDokumen}" dicatat ke Audit Log.`);
                  setPreviewDoc(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Unduh via Signed URL (Demo)</span>
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Upload Document Modal */}
      <ModalDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Unggah Dokumen Administrasi Sekolah (JANGAN PUBLIK)"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sekolah Binaan *
              </label>
              <select
                value={newDoc.schoolId}
                onChange={(e) => setNewDoc({ ...newDoc, schoolId: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
              >
                {myBinaanSchools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.namaSekolah}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Dokumen *
              </label>
              <input
                type="text"
                required
                value={newDoc.namaDokumen}
                onChange={(e) => setNewDoc({ ...newDoc, namaDokumen: e.target.value })}
                placeholder="Contoh: RKT SMPN 1 Jember Tahun 2026"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kategori</label>
              <select
                value={newDoc.kategori}
                onChange={(e) =>
                  setNewDoc({ ...newDoc, kategori: e.target.value as SchoolDocCategory })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
              >
                {SCHOOL_DOC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tahun & Versi
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={newDoc.tahunDokumen}
                  onChange={(e) => setNewDoc({ ...newDoc, tahunDokumen: Number(e.target.value) })}
                  className="w-24 px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                />
                <input
                  type="text"
                  value={newDoc.versiDokumen}
                  onChange={(e) => setNewDoc({ ...newDoc, versiDokumen: e.target.value })}
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tipe Sumber</label>
              <select
                value={newDoc.tipeSumber}
                onChange={(e) =>
                  setNewDoc({
                    ...newDoc,
                    tipeSumber: e.target.value as 'Berkas Unggahan' | 'Tautan Google Drive',
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
              >
                <option value="Berkas Unggahan">Berkas (PDF/DOCX/XLSX/PPTX)</option>
                <option value="Tautan Google Drive">Tautan Google Drive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Berkas / URL Google Drive *
              </label>
              <input
                type="text"
                required
                value={newDoc.namaFileAtauTautan}
                onChange={(e) => setNewDoc({ ...newDoc, namaFileAtauTautan: e.target.value })}
                placeholder="nama_file.pdf atau https://drive.google.com/..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Deskripsi</label>
              <textarea
                rows={2}
                value={newDoc.deskripsi}
                onChange={(e) => setNewDoc({ ...newDoc, deskripsi: e.target.value })}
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
              Simpan Dokumen (Demo)
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
