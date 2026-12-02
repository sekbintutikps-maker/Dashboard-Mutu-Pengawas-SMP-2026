import React, { useState } from 'react';
import { CheckCircle2, History, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import type {
  ActiveUserSession,
  AuditLogEntry,
  RegulationDocument,
  RegulationValidityStatus,
  SchoolGoodPractice,
  SupervisionGoodPractice,
  TrainingMaterial,
  VerificationStatus,
} from '../types/simMutu';
import { ModalDialog, PageHeader, StatusText } from './CommonUI';

export function VerifikasiAuditView({
  user,
  regulations,
  materials,
  supervisionPractices,
  schoolPractices,
  auditLogs,
  onVerifyRegulation,
  onVerifySimpleItem,
}: {
  user: ActiveUserSession;
  regulations: RegulationDocument[];
  materials: TrainingMaterial[];
  supervisionPractices: SupervisionGoodPractice[];
  schoolPractices: SchoolGoodPractice[];
  auditLogs: AuditLogEntry[];
  onVerifyRegulation: (
    regId: string,
    verifikasi: VerificationStatus,
    keberlakuan: RegulationValidityStatus,
    catatan: string
  ) => void;
  onVerifySimpleItem: (
    type: 'materi' | 'praktik_pengawasan' | 'praktik_sekolah',
    id: string,
    status: VerificationStatus
  ) => void;
}) {
  const [tab, setTab] = useState<'verifikasi' | 'audit'>('verifikasi');
  const [inspectReg, setInspectReg] = useState<RegulationDocument | null>(null);
  const [regVerifStatus, setRegVerifStatus] = useState<VerificationStatus>('Terverifikasi');
  const [regValidity, setRegValidity] = useState<RegulationValidityStatus>('Berlaku');
  const [regNote, setRegNote] = useState('');

  const isAdmin = user.role === 'admin';

  const openRegInspector = (reg: RegulationDocument) => {
    setInspectReg(reg);
    setRegVerifStatus(reg.statusVerifikasi);
    setRegValidity(reg.statusKeberlakuan);
    setRegNote(reg.catatanPerubahan);
  };

  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectReg) return;
    onVerifyRegulation(inspectReg.id, regVerifStatus, regValidity, regNote);
    setInspectReg(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verifikasi Dokumen & Audit Log"
        description="Pusat pemeriksaan keabsahan regulasi, kurasi materi pelatihan & praktik baik oleh Admin Kabupaten, serta catatan jejak audit aktivitas sistem (Data DEMO)."
      />

      <div className="bg-white p-2 rounded-xl border border-slate-200/90 inline-flex gap-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'verifikasi'}
          onClick={() => setTab('verifikasi')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors ${
            tab === 'verifikasi' ? 'bg-sky-50 text-sky-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Antrean Verifikasi Dokumen</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'audit'}
          onClick={() => setTab('audit')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors ${
            tab === 'audit' ? 'bg-sky-50 text-sky-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Log Aktivitas & Audit ({auditLogs.length})</span>
        </button>
      </div>

      {!isAdmin && tab === 'verifikasi' && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Anda sedang melihat sebagai <strong>Pengawas SMP</strong> (Mode Baca). Pengubahan status verifikasi dan keberlakuan hanya dapat dilakukan oleh <strong>Admin Kabupaten</strong>.
        </div>
      )}

      {tab === 'verifikasi' ? (
        <div className="space-y-6">
          {/* Regulations Verification Queue */}
          <section className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-semibold text-slate-900">
                1. Verifikasi Regulasi Pendidikan & Status Keberlakuan
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Nomor & Judul Peraturan</th>
                    <th className="py-3 px-4">Sumber Resmi</th>
                    <th className="py-3 px-4">Verifikasi</th>
                    <th className="py-3 px-4">Keberlakuan</th>
                    <th className="py-3 px-4 text-right">Tindakan Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {regulations.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 max-w-sm">
                        <p className="font-mono-tabular font-semibold text-sky-800">
                          {r.nomorPeraturan}
                        </p>
                        <p className="text-slate-800 font-medium">{r.judulPeraturan}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{r.sumberResmi}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusText status={r.statusVerifikasi} />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusText status={r.statusKeberlakuan} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={() => openRegInspector(r)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-45 font-medium"
                        >
                          Periksa & Tetapkan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Materials & Good Practices Queue */}
          <section className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-semibold text-slate-900">
                2. Kurasi Materi Pelatihan & Praktik Baik
              </h2>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {materials.map((m) => (
                <div
                  key={m.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      [Materi] {m.judulMateri}
                    </p>
                    <p className="text-slate-500">
                      Pengunggah: {m.namaPengunggah} · {m.namaPelatihan}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusText status={m.statusVerifikasi} />
                    {isAdmin && (
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          type="button"
                          onClick={() => onVerifySimpleItem('materi', m.id, 'Terverifikasi')}
                          aria-label={`Setujui materi ${m.judulMateri}`}
                          className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onVerifySimpleItem('materi', m.id, 'Perlu perbaikan')}
                          aria-label={`Minta perbaikan materi ${m.judulMateri}`}
                          className="p-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onVerifySimpleItem('materi', m.id, 'Ditolak')}
                          aria-label={`Tolak materi ${m.judulMateri}`}
                          className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {supervisionPractices.map((p) => (
                <div
                  key={p.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      [Praktik Pengawasan] {p.judul}
                    </p>
                    <p className="text-slate-500">
                      Oleh {p.namaPengawas} · {p.sekolahDampingan}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusText status={p.statusVerifikasi} />
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          onVerifySimpleItem('praktik_pengawasan', p.id, 'Terverifikasi')
                        }
                        className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium"
                      >
                        Setujui
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {schoolPractices.map((sp) => (
                <div
                  key={sp.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      [{sp.jenis}] {sp.judulProgram}
                    </p>
                    <p className="text-slate-500">
                      {sp.namaSekolah} · Pembina: {sp.namaPengawasPembina}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusText status={sp.statusVerifikasi} />
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          onVerifySimpleItem('praktik_sekolah', sp.id, 'Terverifikasi')
                        }
                        className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium"
                      >
                        Setujui
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">Pengguna & Peran</th>
                  <th className="py-3 px-4">Aktivitas & Modul</th>
                  <th className="py-3 px-4">Data yang Diubah</th>
                  <th className="py-3 px-4">Sebelum → Sesudah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono-tabular whitespace-nowrap text-slate-600">
                      {log.waktu}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{log.pengguna}</p>
                      <p className="text-[11px] text-slate-500">{log.peran}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-sky-800">{log.jenisAktivitas}</span> ·{' '}
                      <span className="text-slate-700">{log.modul}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-800">{log.dataDiubah}</td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="text-slate-400">{log.nilaiSebelum}</span> →{' '}
                      <strong className="text-slate-900">{log.nilaiSesudah}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspector Modal for Regulation */}
      <ModalDialog
        open={Boolean(inspectReg)}
        onClose={() => setInspectReg(null)}
        title="Pemeriksaan & Penetapan Status Regulasi"
        subtitle={inspectReg?.nomorPeraturan}
      >
        {inspectReg && (
          <form onSubmit={handleRegSubmit} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <p className="font-semibold text-slate-900">{inspectReg.judulPeraturan}</p>
              <p className="mt-1 text-slate-600">Sumber Resmi: {inspectReg.sumberResmi}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status Verifikasi
                </label>
                <select
                  value={regVerifStatus}
                  onChange={(e) => setRegVerifStatus(e.target.value as VerificationStatus)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Menunggu verifikasi">Menunggu verifikasi</option>
                  <option value="Terverifikasi">Terverifikasi</option>
                  <option value="Perlu perbaikan">Perlu perbaikan</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status Keberlakuan
                </label>
                <select
                  value={regValidity}
                  onChange={(e) =>
                    setRegValidity(e.target.value as RegulationValidityStatus)
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Berlaku">Berlaku</option>
                  <option value="Diubah">Diubah</option>
                  <option value="Dicabut">Dicabut</option>
                  <option value="Tidak berlaku">Tidak berlaku</option>
                  <option value="Belum dikonfirmasi">Belum dikonfirmasi</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Catatan Pemeriksaan / Perubahan
              </label>
              <textarea
                rows={3}
                value={regNote}
                onChange={(e) => setRegNote(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setInspectReg(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
              >
                Simpan Keputusan Verifikasi
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
