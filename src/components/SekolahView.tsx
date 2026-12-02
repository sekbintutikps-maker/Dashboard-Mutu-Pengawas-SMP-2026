import React, { useMemo, useState } from 'react';
import { Building2, Edit3, Eye, Plus, Search } from 'lucide-react';
import type { ActiveUserSession, School, SupervisorProfile } from '../types/simMutu';
import { ASSETS, KECAMATAN_JEMBER } from '../data/demoData';
import {
  canManageSchool,
  filterSchools,
  paginateItems,
  validateSchoolInput,
} from '../utils/simMutuLogic';
import {
  DataTablePagination,
  EmptyState,
  ModalDialog,
  PageHeader,
  SafeImage,
  StatusText,
} from './CommonUI';

export function SekolahView({
  user,
  schools,
  supervisors,
  onSaveSchool,
  onNotify,
}: {
  user: ActiveUserSession;
  schools: School[];
  supervisors: SupervisorProfile[];
  onSaveSchool: (school: School, isNew: boolean) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Negeri' | 'Swasta'>('Semua');
  const [kecFilter, setKecFilter] = useState('Semua');
  const [onlyMyBinaan, setOnlyMyBinaan] = useState(false);
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<School | null>(null);
  const [editing, setEditing] = useState<School | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(
    () =>
      filterSchools(schools, {
        query,
        status: statusFilter,
        kecamatan: kecFilter,
        onlyMyBinaan,
        supervisorId: user.supervisorId,
      }),
    [schools, query, statusFilter, kecFilter, onlyMyBinaan, user.supervisorId]
  );

  const paged = useMemo(() => paginateItems(filtered, page, 5), [filtered, page]);

  const openCreate = () => {
    setIsNew(true);
    setFormErrors({});
    const mySup =
      supervisors.find((s) => s.id === user.supervisorId) || supervisors[0];
    setEditing({
      id: `sch-${Date.now()}`,
      npsn: '',
      namaSekolah: '',
      status: 'Negeri',
      kecamatan: 'Sumbersari',
      desaKelurahan: '',
      alamat: '',
      namaKepalaSekolah: '',
      jumlahGuru: 25,
      jumlahTendik: 8,
      jumlahPesertaDidik: 400,
      akreditasi: 'A',
      emailSekolah: '',
      nomorTelepon: '',
      fotoSekolah: ASSETS.schoolCampus,
      supervisorId: mySup?.id || 'sup-01',
      namaPengawasPembina: mySup?.namaLengkap || user.name,
      tahunPenetapanBinaan: 2026,
      statusVerifikasi: user.role === 'admin' ? 'Terverifikasi' : 'Menunggu verifikasi',
      riwayatPerubahan: [
        {
          tanggal: '2026-04-04',
          penginput: user.name,
          keterangan: 'Penambahan data sekolah baru (DEMO)',
        },
      ],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const validation = validateSchoolInput(
      {
        npsn: editing.npsn,
        namaSekolah: editing.namaSekolah,
        kecamatan: editing.kecamatan,
        namaKepalaSekolah: editing.namaKepalaSekolah,
        status: editing.status,
      },
      schools,
      isNew ? undefined : editing.id
    );
    if (!validation.valid) {
      setFormErrors(validation.errors);
      onNotify('error', Object.values(validation.errors)[0]);
      return;
    }

    const assignedSup = supervisors.find((s) => s.id === editing.supervisorId);
    const finalized: School = {
      ...editing,
      namaPengawasPembina: assignedSup?.namaLengkap || editing.namaPengawasPembina,
      riwayatPerubahan: isNew
        ? editing.riwayatPerubahan
        : [
            {
              tanggal: '2026-04-04',
              penginput: user.name,
              keterangan:
                user.role === 'admin'
                  ? 'Pembaruan & verifikasi data sekolah oleh Admin'
                  : 'Pengajuan pembaruan data sekolah oleh Pengawas Pembina',
            },
            ...editing.riwayatPerubahan,
          ],
    };
    onSaveSchool(finalized, isNew);
    setEditing(null);
    setIsNew(false);
    setFormErrors({});
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Database Sekolah SMP Kabupaten Jember"
        description="Basis data terpadu sekolah SMP Negeri dan Swasta berbasis NPSN unik, dilengkapi riwayat perubahan, pencatat data, dan pembagian pengawas pembina (Data DEMO)."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Sekolah</span>
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari NPSN, nama sekolah, kecamatan, atau pengawas pembina..."
            aria-label="Cari sekolah SMP"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'Semua' | 'Negeri' | 'Swasta');
              setPage(1);
            }}
            aria-label="Filter status sekolah"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Negeri & Swasta</option>
            <option value="Negeri">Negeri</option>
            <option value="Swasta">Swasta</option>
          </select>
          <select
            value={kecFilter}
            onChange={(e) => {
              setKecFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter kecamatan"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Kecamatan</option>
            {KECAMATAN_JEMBER.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          {user.role === 'pengawas' && (
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyMyBinaan}
                onChange={(e) => {
                  setOnlyMyBinaan(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-slate-300 text-sky-600"
              />
              <span>Hanya Binaan Saya</span>
            </label>
          )}
        </div>
      </div>

      {/* Table */}
      {paged.items.length === 0 ? (
        <EmptyState
          title="Sekolah tidak ditemukan"
          description="Belum ada sekolah yang sesuai filter pencarian Anda."
          actionLabel="Reset Filter"
          onAction={() => {
            setQuery('');
            setStatusFilter('Semua');
            setKecFilter('Semua');
            setOnlyMyBinaan(false);
          }}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                  <th className="py-3 px-3">NPSN</th>
                  <th className="py-3 px-3">Nama Sekolah & Lokasi</th>
                  <th className="py-3 px-3">Kepala Sekolah</th>
                  <th className="py-3 px-3 text-right">Siswa / Guru</th>
                  <th className="py-3 px-3">Pengawas Pembina</th>
                  <th className="py-3 px-3">Verifikasi</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paged.items.map((sch) => {
                  const canEdit = canManageSchool(user, sch.supervisorId);
                  return (
                    <tr key={sch.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 font-mono-tabular font-semibold text-slate-800 whitespace-nowrap">
                        {sch.npsn}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-900">{sch.namaSekolah}</p>
                        <p className="text-[11px] text-slate-500">
                          {sch.status} · Kec. {sch.kecamatan} · Akreditasi {sch.akreditasi}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                        {sch.namaKepalaSekolah}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-tabular whitespace-nowrap text-slate-700">
                        {sch.jumlahPesertaDidik} / {sch.jumlahGuru}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        <p className="font-medium">{sch.namaPengawasPembina}</p>
                        <p className="text-[11px] text-slate-400">
                          Binaan sejak {sch.tahunPenetapanBinaan}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusText status={sch.statusVerifikasi} />
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(sch)}
                            aria-label={`Lihat detail ${sch.namaSekolah}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                setIsNew(false);
                                setFormErrors({});
                                setEditing({ ...sch });
                              }}
                              aria-label={`Ubah data ${sch.namaSekolah}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Ubah</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <DataTablePagination
            currentPage={paged.currentPage}
            totalPages={paged.totalPages}
            totalItems={paged.totalItems}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Detail Modal */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.namaSekolah || 'Detail Sekolah'}
        subtitle={
          selected ? `NPSN ${selected.npsn} · Kecamatan ${selected.kecamatan}` : undefined
        }
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <SafeImage
              src={selected.fotoSekolah}
              alt={selected.namaSekolah}
              className="w-full h-48 object-cover rounded-xl border border-slate-200"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-1.5">
                <p>
                  <span className="text-slate-500">Status / Akreditasi:</span>{' '}
                  <strong className="text-slate-900">
                    {selected.status} · Akreditasi {selected.akreditasi}
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">Alamat:</span> {selected.alamat}
                </p>
                <p>
                  <span className="text-slate-500">Desa/Kelurahan:</span> {selected.desaKelurahan}
                </p>
                <p>
                  <span className="text-slate-500">Kontak:</span> {selected.nomorTelepon} ·{' '}
                  {selected.emailSekolah}
                </p>
              </div>
              <div className="space-y-1.5">
                <p>
                  <span className="text-slate-500">Kepala Sekolah:</span>{' '}
                  <strong className="text-slate-900">{selected.namaKepalaSekolah}</strong>
                </p>
                <p>
                  <span className="text-slate-500">Pengawas Pembina:</span>{' '}
                  <strong className="text-sky-800">{selected.namaPengawasPembina}</strong>
                </p>
                <p className="font-mono-tabular">
                  <span className="text-slate-500">SDM & Murid:</span> {selected.jumlahGuru} Guru ·{' '}
                  {selected.jumlahTendik} Tendik · {selected.jumlahPesertaDidik} Peserta Didik
                </p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Riwayat Perubahan & Pencatatan</h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {selected.riwayatPerubahan.map((r, idx) => (
                  <div key={idx} className="px-3 py-2 flex items-start gap-2">
                    <Building2 className="w-3.5 h-3.5 text-sky-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-mono-tabular font-medium text-slate-800">
                        {r.tanggal}
                      </span>{' '}
                      · <span className="font-medium text-slate-700">{r.penginput}</span>
                      <p className="text-slate-600">{r.keterangan}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Add / Edit Modal */}
      <ModalDialog
        open={Boolean(editing)}
        onClose={() => {
          setEditing(null);
          setFormErrors({});
        }}
        title={isNew ? 'Tambah Data Sekolah SMP (Validasi NPSN Unik)' : 'Perbarui Data Sekolah'}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  NPSN (8 Digit Unik) *
                </label>
                <input
                  type="text"
                  value={editing.npsn}
                  onChange={(e) => setEditing({ ...editing, npsn: e.target.value })}
                  placeholder="Contoh: 20523999"
                  className={`w-full px-3 py-2 text-sm rounded-lg border font-mono-tabular ${
                    formErrors.npsn ? 'border-rose-500 bg-rose-50/40' : 'border-slate-200'
                  }`}
                />
                {formErrors.npsn && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{formErrors.npsn}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Sekolah *
                </label>
                <input
                  type="text"
                  value={editing.namaSekolah}
                  onChange={(e) => setEditing({ ...editing, namaSekolah: e.target.value })}
                  placeholder="Contoh: SMP Negeri 5 Jember [DEMO]"
                  className={`w-full px-3 py-2 text-sm rounded-lg border ${
                    formErrors.namaSekolah ? 'border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'Negeri' | 'Swasta' })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Negeri">Negeri</option>
                  <option value="Swasta">Swasta</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kecamatan *</label>
                <select
                  value={editing.kecamatan}
                  onChange={(e) => setEditing({ ...editing, kecamatan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  {KECAMATAN_JEMBER.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kepala Sekolah *
                </label>
                <input
                  type="text"
                  value={editing.namaKepalaSekolah}
                  onChange={(e) => setEditing({ ...editing, namaKepalaSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Pengawas Pembina
                </label>
                <select
                  value={editing.supervisorId}
                  onChange={(e) => setEditing({ ...editing, supervisorId: e.target.value })}
                  disabled={user.role !== 'admin'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white disabled:bg-slate-100"
                >
                  {supervisors.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.namaLengkap}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  value={editing.alamat}
                  onChange={(e) => setEditing({ ...editing, alamat: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Akreditasi</label>
                <select
                  value={editing.akreditasi}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      akreditasi: e.target.value as School['akreditasi'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="Belum Terakreditasi">Belum Terakreditasi</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Guru</label>
                  <input
                    type="number"
                    value={editing.jumlahGuru}
                    onChange={(e) =>
                      setEditing({ ...editing, jumlahGuru: Number(e.target.value) })
                    }
                    className="w-full px-2 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Tendik</label>
                  <input
                    type="number"
                    value={editing.jumlahTendik}
                    onChange={(e) =>
                      setEditing({ ...editing, jumlahTendik: Number(e.target.value) })
                    }
                    className="w-full px-2 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Siswa</label>
                  <input
                    type="number"
                    value={editing.jumlahPesertaDidik}
                    onChange={(e) =>
                      setEditing({ ...editing, jumlahPesertaDidik: Number(e.target.value) })
                    }
                    className="w-full px-2 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
                  />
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
                Simpan Data Sekolah (Demo)
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
