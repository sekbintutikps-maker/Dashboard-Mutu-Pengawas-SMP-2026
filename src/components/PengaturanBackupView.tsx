import React, { useState } from 'react';
import { Database, HardDrive, Lock, Save, Settings, Shield } from 'lucide-react';
import type { ActiveUserSession, AppSettings } from '../types/simMutu';
import { PageHeader, SafeImage } from './CommonUI';

export function PengaturanBackupView({
  user,
  settings,
  onSaveSettings,
  onNotify,
}: {
  user: ActiveUserSession;
  settings: AppSettings;
  onSaveSettings: (next: AppSettings) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [tab, setTab] = useState<'identitas' | 'akses' | 'backup'>('identitas');
  const [draft, setDraft] = useState<AppSettings>(settings);

  const isAdmin = user.role === 'admin';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      onNotify('error', 'Hanya Admin Kabupaten yang dapat mengubah pengaturan aplikasi.');
      return;
    }
    onSaveSettings(draft);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Aplikasi, Hak Akses & Rancangan Backup"
        description="Konfigurasi identitas resmi Dinas Pendidikan Kab. Jember, batasan berkas, matriks hak akses RBAC, serta arsitektur backup database & storage terpisah (Tahap 1 & Rancangan Tahap 2/3)."
      />

      <div className="bg-white p-2 rounded-xl border border-slate-200/90 inline-flex flex-wrap gap-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'identitas'}
          onClick={() => setTab('identitas')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg ${
            tab === 'identitas' ? 'bg-sky-50 text-sky-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Identitas & Konfigurasi</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'akses'}
          onClick={() => setTab('akses')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg ${
            tab === 'akses' ? 'bg-sky-50 text-sky-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Matriks Hak Akses (RLS)</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'backup'}
          onClick={() => setTab('backup')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg ${
            tab === 'backup' ? 'bg-sky-50 text-sky-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Arsitektur Backup & Pemulihan</span>
        </button>
      </div>

      {tab === 'identitas' && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-5"
        >
          {!isAdmin && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Mode baca: beralihlah ke peran Admin Kabupaten pada header untuk menguji penyimpanan pengaturan identitas aplikasi.
            </div>
          )}

          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <SafeImage
              src={draft.logoUrl}
              alt="Pratinjau Logo Aplikasi"
              className="w-16 h-16 rounded-xl object-cover border border-slate-200"
            />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-slate-900">Logo Pemerintah Kabupaten / Dinas</p>
              <p className="text-slate-500">
                Admin dapat mengubah nama aplikasi, identitas dinas, dan URL logo sesuai kebutuhan organisasi.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Utama Aplikasi
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={draft.namaAplikasi}
                onChange={(e) => setDraft({ ...draft, namaAplikasi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Identitas Dinas / Instansi
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={draft.identitasDinas}
                onChange={(e) => setDraft({ ...draft, identitasDinas: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Subjudul Aplikasi
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={draft.subjudulAplikasi}
                onChange={(e) => setDraft({ ...draft, subjudulAplikasi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tahun Kerja Aktif
              </label>
              <input
                type="number"
                disabled={!isAdmin}
                value={draft.tahunKerjaAktif}
                onChange={(e) =>
                  setDraft({ ...draft, tahunKerjaAktif: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Batas Ukuran Unggahan File (MB)
              </label>
              <input
                type="number"
                disabled={!isAdmin}
                value={draft.batasUkuranFileMb}
                onChange={(e) =>
                  setDraft({ ...draft, batasUkuranFileMb: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Format File Diizinkan
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={draft.formatFileDiizinkan.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    formatFileDiizinkan: e.target.value
                      .split(',')
                      .map((f) => f.trim().toUpperCase())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular disabled:bg-slate-50"
              />
            </div>
          </div>

          {isAdmin && (
            <div className="flex justify-end pt-3 border-t border-slate-200">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
              >
                <Save className="w-4 h-4" />
                <span>Terapkan Pengaturan (Demo)</span>
              </button>
            </div>
          )}
        </form>
      )}

      {tab === 'akses' && (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 text-xs text-slate-700">
            Kebijakan keamanan ini diterapkan pada lapisan antarmuka (Tahap 1) dan akan dikunci di PostgreSQL Row Level Security (Tahap 2).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-semibold text-slate-600">
                  <th className="py-3 px-4">Sumber Daya / Modul</th>
                  <th className="py-3 px-4">Admin Kabupaten</th>
                  <th className="py-3 px-4">Pengawas SMP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-semibold">Profil & Akun Pengawas</td>
                  <td className="py-3 px-4">Kelola seluruh akun pengawas</td>
                  <td className="py-3 px-4">Baca direktori, ubah profil pribadi saja</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold">Data Sekolah & Penugasan Binaan</td>
                  <td className="py-3 px-4">Kelola penuh & verifikasi NPSN</td>
                  <td className="py-3 px-4">Baca seluruh sekolah, tambah/ajukan perubahan binaan</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold">Dokumen Administrasi Sekolah (JANGAN PUBLIK)</td>
                  <td className="py-3 px-4">Baca, unduh, unggah, hapus seluruh dokumen</td>
                  <td className="py-3 px-4">Baca & unduh seluruh sekolah; ubah/hapus khusus binaan sendiri</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold">Perpustakaan Regulasi & Verifikasi</td>
                  <td className="py-3 px-4">Tetapkan status verifikasi & keberlakuan resmi</td>
                  <td className="py-3 px-4">Akses baca/unduh & usulkan regulasi baru</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-sky-800">
              <Database className="w-5 h-5" />
              <h2 className="text-sm font-bold text-slate-900">
                1. Backup Database PostgreSQL (Terjadwal)
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Backup relasional terpisah mencakup seluruh 23 tabel (profil, sekolah, RKT, rencana & laporan pendampingan, regulasi, dan audit log) dalam format dump SQL konsisten serta Point-in-Time Recovery (PITR) Supabase pada Tahap 3.
            </p>
            <button
              type="button"
              onClick={() =>
                onNotify('info', 'Eksekusi backup database PostgreSQL penuh aktif pada Tahap 3.')
              }
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Simulasi Jadwal Backup DB (Tahap 3)
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <HardDrive className="w-5 h-5" />
              <h2 className="text-sm font-bold text-slate-900">
                2. Backup Arsip Berkas Private Storage
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Berkas PDF, DOC, XLS, PPT, dan foto dokumentasi diarsipkan terpisah dari dump database dengan manifest checksum SHA-256 serta dukungan signed URL berbatas waktu.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Lock className="w-3.5 h-3.5 text-rose-600" />
              <span>Enkripsi at-rest & pemulihan terpisah (Tahap 3)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
