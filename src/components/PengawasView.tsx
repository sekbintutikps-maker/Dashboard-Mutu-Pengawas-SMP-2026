import React, { useMemo, useState } from 'react';
import { Edit3, Eye, FileText, Plus, Search, UserCheck } from 'lucide-react';
import type { ActiveUserSession, SupervisorProfile } from '../types/simMutu';
import { ASSETS } from '../data/demoData';
import {
  EmptyState,
  ModalDialog,
  PageHeader,
  SafeImage,
  StatusText,
} from './CommonUI';

export function PengawasView({
  user,
  supervisors,
  onSaveSupervisor,
  onNotify,
}: {
  user: ActiveUserSession;
  supervisors: SupervisorProfile[];
  onSaveSupervisor: (sup: SupervisorProfile, isNew: boolean) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [wilayahFilter, setWilayahFilter] = useState('Semua');
  const [selected, setSelected] = useState<SupervisorProfile | null>(null);
  const [editing, setEditing] = useState<SupervisorProfile | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return supervisors.filter((s) => {
      if (q) {
        const match =
          s.namaLengkap.toLowerCase().includes(q) ||
          s.nip.includes(q) ||
          s.wilayahKerja.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (wilayahFilter !== 'Semua' && s.wilayahKerja !== wilayahFilter) {
        return false;
      }
      return true;
    });
  }, [supervisors, query, wilayahFilter]);

  const wilayahList = useMemo(
    () => Array.from(new Set(supervisors.map((s) => s.wilayahKerja))),
    [supervisors]
  );

  const canEditProfile = (sup: SupervisorProfile) =>
    user.role === 'admin' || user.supervisorId === sup.id;

  const openNewForm = () => {
    setIsCreating(true);
    setEditing({
      id: `sup-${Date.now()}`,
      namaLengkap: '',
      nip: '',
      nuptk: '',
      nomorHp: '',
      email: '',
      fotoProfil: ASSETS.avatarFemale,
      pangkatGolongan: 'Pembina / IV/a',
      jabatan: 'Pengawas Sekolah Ahli Muda',
      jenjangBinaan: 'SMP',
      wilayahKerja: '',
      pendidikanTerakhir: 'S2 Manajemen Pendidikan',
      riwayatPelatihan: ['Bimtek Implementasi Kurikulum Merdeka'],
      riwayatJabatan: ['Pengawas Sekolah SMP Kab. Jember'],
      dokumenAdministrasi: [{ nama: 'SK Penugasan Pengawas', jenis: 'PDF', tahun: '2026' }],
      riwayatPerubahan: [
        {
          tanggal: '2026-04-04',
          pengubah: user.name,
          catatan: 'Pembuatan profil pengawas baru (DEMO)',
        },
      ],
      status: 'Aktif',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.namaLengkap.trim() || !editing.nip.trim() || !editing.wilayahKerja.trim()) {
      onNotify('error', 'Nama lengkap, NIP, dan wilayah kerja wajib diisi.');
      return;
    }
    const updated: SupervisorProfile = {
      ...editing,
      riwayatPerubahan: isCreating
        ? editing.riwayatPerubahan
        : [
            {
              tanggal: '2026-04-04',
              pengubah: user.name,
              catatan: 'Pembaruan data profil pengawas (DEMO)',
            },
            ...editing.riwayatPerubahan,
          ],
    };
    onSaveSupervisor(updated, isCreating);
    setEditing(null);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Data Pengawas SMP"
        description="Direktori resmi dan profil lengkap pengawas SMP Kabupaten Jember beserta wilayah binaan, riwayat pelatihan, jabatan, dan riwayat perubahan data (Data DEMO)."
        actions={
          user.role === 'admin' ? (
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pengawas</span>
            </button>
          ) : undefined
        }
      />

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama pengawas, NIP, atau wilayah kerja..."
            aria-label="Cari pengawas SMP"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          />
        </div>
        <select
          value={wilayahFilter}
          onChange={(e) => setWilayahFilter(e.target.value)}
          aria-label="Filter wilayah kerja pengawas"
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
        >
          <option value="Semua">Semua Wilayah Kerja</option>
          {wilayahList.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Pengawas tidak ditemukan"
          description="Tidak ada data pengawas SMP yang cocok dengan kata kunci atau filter wilayah yang dipilih."
          actionLabel="Reset Pencarian"
          onAction={() => {
            setQuery('');
            setWilayahFilter('Semua');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((sup) => {
            const isMine = user.supervisorId === sup.id;
            return (
              <article
                key={sup.id}
                className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <SafeImage
                    src={sup.fotoProfil}
                    alt={sup.namaLengkap}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-slate-900 truncate">
                        {sup.namaLengkap}
                      </h2>
                      <StatusText status={sup.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 font-mono-tabular">
                      NIP. {sup.nip} · NUPTK {sup.nuptk || '-'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <span>{sup.jabatan}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sup.pangkatGolongan}</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-sky-700">
                      Wilayah Kerja: {sup.wilayahKerja}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 truncate">
                    {sup.pendidikanTerakhir} · {sup.nomorHp}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelected(sup)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </button>
                    {canEditProfile(sup) && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false);
                          setEditing({ ...sup });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 font-medium"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isMine ? 'Perbarui Profil' : 'Kelola'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.namaLengkap || 'Detail Pengawas'}
        subtitle={selected ? `NIP. ${selected.nip} · ${selected.wilayahKerja}` : undefined}
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center gap-4">
              <SafeImage
                src={selected.fotoProfil}
                alt={selected.namaLengkap}
                className="w-20 h-20 rounded-xl object-cover border border-slate-200"
              />
              <div className="space-y-1 text-xs text-slate-600">
                <p className="text-sm font-bold text-slate-900">{selected.namaLengkap}</p>
                <p>Pangkat / Golongan: {selected.pangkatGolongan}</p>
                <p>Jabatan: {selected.jabatan} ({selected.jenjangBinaan})</p>
                <p>Kontak: {selected.nomorHp} · {selected.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <h3 className="text-xs font-semibold text-slate-900 mb-2">Riwayat Pelatihan</h3>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {selected.riwayatPelatihan.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <h3 className="text-xs font-semibold text-slate-900 mb-2">Riwayat Jabatan</h3>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {selected.riwayatJabatan.map((j, idx) => (
                    <li key={idx}>{j}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">Dokumen Administrasi Pengawas</h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {selected.dokumenAdministrasi.map((d, i) => (
                  <div key={i} className="px-3 py-2 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-700">
                      <FileText className="w-3.5 h-3.5 text-sky-600" />
                      {d.nama}
                    </span>
                    <span className="text-slate-500 font-mono-tabular">
                      {d.jenis} · {d.tahun}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 mb-2">Riwayat Perubahan Data</h3>
              <div className="space-y-2">
                {selected.riwayatPerubahan.map((r, i) => (
                  <div key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>
                      <span className="font-mono-tabular font-medium text-slate-800">{r.tanggal}</span> —{' '}
                      {r.catatan} (oleh {r.pengubah})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Edit / Create Form Modal */}
      <ModalDialog
        open={Boolean(editing)}
        onClose={() => {
          setEditing(null);
          setIsCreating(false);
        }}
        title={isCreating ? 'Tambah Profil Pengawas SMP (DEMO)' : 'Perbarui Profil Pengawas SMP'}
        subtitle="Pastikan NIP, wilayah kerja, dan kontak terisi lengkap."
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Lengkap & Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={editing.namaLengkap}
                  onChange={(e) => setEditing({ ...editing, namaLengkap: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  NIP *
                </label>
                <input
                  type="text"
                  required
                  value={editing.nip}
                  onChange={(e) => setEditing({ ...editing, nip: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  NUPTK
                </label>
                <input
                  type="text"
                  value={editing.nuptk}
                  onChange={(e) => setEditing({ ...editing, nuptk: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Wilayah Kerja / Kecamatan *
                </label>
                <input
                  type="text"
                  required
                  value={editing.wilayahKerja}
                  onChange={(e) => setEditing({ ...editing, wilayahKerja: e.target.value })}
                  placeholder="Contoh: Sumbersari & Patrang"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Pangkat & Golongan
                </label>
                <input
                  type="text"
                  value={editing.pangkatGolongan}
                  onChange={(e) => setEditing({ ...editing, pangkatGolongan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  value={editing.jabatan}
                  onChange={(e) => setEditing({ ...editing, jabatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nomor HP
                </label>
                <input
                  type="text"
                  value={editing.nomorHp}
                  onChange={(e) => setEditing({ ...editing, nomorHp: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Kedinasan
                </label>
                <input
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Pendidikan Terakhir
                </label>
                <input
                  type="text"
                  value={editing.pendidikanTerakhir}
                  onChange={(e) => setEditing({ ...editing, pendidikanTerakhir: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Riwayat Pelatihan (pisahkan per baris)
                </label>
                <textarea
                  rows={3}
                  value={editing.riwayatPelatihan.join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      riwayatPelatihan: e.target.value.split('\n').filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsCreating(false);
                }}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
              >
                Simpan Profil (Demo)
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
