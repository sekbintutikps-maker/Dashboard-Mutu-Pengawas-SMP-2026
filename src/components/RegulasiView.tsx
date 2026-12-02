import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type {
  ActiveUserSession,
  RegulationCategory,
  RegulationDocument,
  RegulationValidityStatus,
  VerificationStatus,
} from '../types/simMutu';
import { filterRegulations, validateRegulationInput } from '../utils/simMutuLogic';
import { EmptyState, ModalDialog, PageHeader, StatusText } from './CommonUI';

const REGULATION_CATEGORIES: RegulationCategory[] = [
  'Undang-Undang',
  'Peraturan Pemerintah',
  'Peraturan Presiden',
  'Peraturan Menteri Pendidikan',
  'Peraturan Menteri lainnya',
  'Keputusan Menteri',
  'Surat Edaran',
  'Peraturan Daerah',
  'Peraturan Bupati',
  'Pedoman dan Petunjuk Teknis',
  'Regulasi lainnya',
];

export function RegulasiView({
  user,
  regulations,
  onAddRegulation,
  onNotify,
}: {
  user: ActiveUserSession;
  regulations: RegulationDocument[];
  onAddRegulation: (reg: RegulationDocument) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [jenis, setJenis] = useState('Semua');
  const [tahun, setTahun] = useState('Semua');
  const [instansi, setInstansi] = useState('Semua');
  const [keberlakuan, setKeberlakuan] = useState<RegulationValidityStatus | 'Semua'>('Semua');
  const [verifikasi, setVerifikasi] = useState<VerificationStatus | 'Semua'>('Semua');

  const [selected, setSelected] = useState<RegulationDocument | null>(null);
  const [previewPdf, setPreviewPdf] = useState<RegulationDocument | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [form, setForm] = useState({
    judulPeraturan: '',
    nomorPeraturan: '',
    tahun: 2026,
    jenisPeraturan: 'Peraturan Menteri Pendidikan' as RegulationCategory,
    instansiPenerbit: 'Kemendikdasmen',
    tanggalPenetapan: '2026-03-01',
    sumberResmi: 'JDIH Kemendikdasmen / Portal Resmi',
    urlSumberResmi: 'https://jdih.kemdikbud.go.id',
    namaFile: '',
    ringkasanIsi: '',
    topikTerkait: 'Kurikulum, Pengawasan',
  });

  const instansiOptions = useMemo(
    () => Array.from(new Set(regulations.map((r) => r.instansiPenerbit))),
    [regulations]
  );

  const yearOptions = useMemo(
    () => Array.from(new Set(regulations.map((r) => String(r.tahun)))).sort((a, b) => Number(b) - Number(a)),
    [regulations]
  );

  const filtered = useMemo(
    () =>
      filterRegulations(regulations, {
        query,
        jenis,
        tahun,
        instansi,
        keberlakuan,
        verifikasi,
      }),
    [regulations, query, jenis, tahun, instansi, keberlakuan, verifikasi]
  );

  const alertItems = useMemo(
    () =>
      regulations.filter(
        (r) => r.statusKeberlakuan === 'Diubah' || r.statusKeberlakuan === 'Dicabut'
      ),
    [regulations]
  );

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateRegulationInput({
      judulPeraturan: form.judulPeraturan,
      nomorPeraturan: form.nomorPeraturan,
      tahun: form.tahun,
      instansiPenerbit: form.instansiPenerbit,
      sumberResmi: form.sumberResmi,
    });
    if (!check.valid) {
      onNotify('error', Object.values(check.errors)[0]);
      return;
    }

    onAddRegulation({
      id: `reg-${Date.now()}`,
      judulPeraturan: form.judulPeraturan,
      nomorPeraturan: form.nomorPeraturan,
      tahun: form.tahun,
      jenisPeraturan: form.jenisPeraturan,
      instansiPenerbit: form.instansiPenerbit,
      tanggalPenetapan: form.tanggalPenetapan,
      tanggalPengundangan: form.tanggalPenetapan,
      sumberResmi: form.sumberResmi,
      urlSumberResmi: form.urlSumberResmi,
      namaFile: form.namaFile || 'Dokumen_Regulasi_Demo.pdf',
      ringkasanIsi: form.ringkasanIsi || 'Ringkasan isi peraturan pendidikan.',
      topikTerkait: form.topikTerkait
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      statusVerifikasi: 'Menunggu verifikasi',
      statusKeberlakuan: 'Belum dikonfirmasi',
      catatanPerubahan: 'Menunggu pemeriksaan sumber resmi dan status keberlakuan oleh Admin Kabupaten.',
      namaPemeriksa: '-',
      tanggalPemeriksaanTerakhir: '-',
      pengunggah: user.name,
      riwayatPembaruan: [
        {
          tanggal: '2026-04-04',
          catatan: 'Diunggah untuk diverifikasi Admin Kabupaten.',
          oleh: user.name,
        },
      ],
    });
    setUploadOpen(false);
    setForm({
      ...form,
      judulPeraturan: '',
      nomorPeraturan: '',
      namaFile: '',
      ringkasanIsi: '',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perpustakaan Digital Regulasi Pendidikan"
        description="Koleksi terkurasi regulasi nasional dan daerah bagi Pengawas SMP Kabupaten Jember. Status keberlakuan diverifikasi secara resmi oleh Admin berdasarkan JDIH dan sumber otentik (Data DEMO)."
        actions={
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-4 h-4" />
            <span>Usulkan / Unggah Regulasi</span>
          </button>
        }
      />

      {/* Alert Banner for Changed/Revoked Regulations */}
      {alertItems.length > 0 && (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950 space-y-1">
            <p className="font-bold">
              Pemberitahuan Regulasi Diubah / Dicabut ({alertItems.length} Dokumen)
            </p>
            <p className="text-amber-900">
              {alertItems.map((a) => `${a.nomorPeraturan} (${a.statusKeberlakuan})`).join(' · ')}. Pastikan memeriksa catatan perubahan sebelum dijadikan dasar pendampingan.
            </p>
          </div>
        </div>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul peraturan, nomor peraturan (mis. 4831, 12 Tahun 2024), atau topik..."
            aria-label="Cari peraturan pendidikan"
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            aria-label="Filter jenis peraturan"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Jenis Peraturan</option>
            {REGULATION_CATEGORIES.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <select
            value={tahun}
            onChange={(e) => setTahun(e.target.value)}
            aria-label="Filter tahun peraturan"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Tahun</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                Tahun {y}
              </option>
            ))}
          </select>
          <select
            value={instansi}
            onChange={(e) => setInstansi(e.target.value)}
            aria-label="Filter instansi penerbit"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Instansi</option>
            {instansiOptions.map((ins) => (
              <option key={ins} value={ins}>
                {ins}
              </option>
            ))}
          </select>
          <select
            value={keberlakuan}
            onChange={(e) =>
              setKeberlakuan(e.target.value as RegulationValidityStatus | 'Semua')
            }
            aria-label="Filter status keberlakuan"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Keberlakuan</option>
            <option value="Berlaku">Berlaku</option>
            <option value="Diubah">Diubah</option>
            <option value="Dicabut">Dicabut</option>
            <option value="Tidak berlaku">Tidak berlaku</option>
            <option value="Belum dikonfirmasi">Belum dikonfirmasi</option>
          </select>
          <select
            value={verifikasi}
            onChange={(e) =>
              setVerifikasi(e.target.value as VerificationStatus | 'Semua')
            }
            aria-label="Filter status verifikasi"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="Semua">Semua Status Verifikasi</option>
            <option value="Terverifikasi">Terverifikasi</option>
            <option value="Menunggu verifikasi">Menunggu verifikasi</option>
            <option value="Perlu perbaikan">Perlu perbaikan</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Digital Library Catalog */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Regulasi tidak ditemukan"
          description="Tidak ada peraturan yang cocok dengan kriteria pencarian dan filter Anda."
          actionLabel="Reset Pencarian"
          onAction={() => {
            setQuery('');
            setJenis('Semua');
            setTahun('Semua');
            setInstansi('Semua');
            setKeberlakuan('Semua');
            setVerifikasi('Semua');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((reg) => (
            <article
              key={reg.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">
                    {reg.jenisPeraturan} · {reg.tahun}
                  </span>
                  <div className="flex items-center gap-3">
                    <StatusText status={reg.statusKeberlakuan} />
                    <StatusText status={reg.statusVerifikasi} />
                  </div>
                </div>

                <p className="mt-2 text-xs font-mono-tabular font-semibold text-sky-800">
                  {reg.nomorPeraturan}
                </p>
                <h2 className="mt-1 text-sm font-bold text-slate-900 leading-snug">
                  {reg.judulPeraturan}
                </h2>
                <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {reg.ringkasanIsi}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                  <span>Penerbit: {reg.instansiPenerbit}</span>
                  <span aria-hidden="true">·</span>
                  <span>Topik: {reg.topikTerkait.join(', ')}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[11px] text-slate-500">
                  Pemeriksa: {reg.namaPemeriksa}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewPdf(reg)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Pratinjau PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected(reg)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 font-medium"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Detail Regulasi</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Regulation Modal */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.nomorPeraturan || 'Detail Regulasi'}
        subtitle={selected?.judulPeraturan}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-4 text-xs leading-relaxed">
            <div className="flex flex-wrap items-center gap-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="text-slate-500">Status Keberlakuan: </span>
                <StatusText status={selected.statusKeberlakuan} />
              </div>
              <div>
                <span className="text-slate-500">Status Verifikasi: </span>
                <StatusText status={selected.statusVerifikasi} />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200/80 text-amber-950">
              <p className="font-semibold">Catatan Pemeriksaan & Keberlakuan:</p>
              <p className="mt-1">{selected.catatanPerubahan}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <p>
                <span className="text-slate-500">Instansi Penerbit:</span>{' '}
                <strong className="text-slate-900">{selected.instansiPenerbit}</strong>
              </p>
              <p className="font-mono-tabular">
                <span className="text-slate-500">Tgl Penetapan / Pengundangan:</span>{' '}
                {selected.tanggalPenetapan} / {selected.tanggalPengundangan}
              </p>
              <p>
                <span className="text-slate-500">Sumber Resmi:</span> {selected.sumberResmi}
              </p>
              <p>
                <span className="text-slate-500">Pemeriksa & Tgl Periksa:</span>{' '}
                {selected.namaPemeriksa} ({selected.tanggalPemeriksaanTerakhir})
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-900 mb-1">Ringkasan Isi</p>
              <p className="text-slate-700">{selected.ringkasanIsi}</p>
            </div>

            {selected.riwayatPembaruan.length > 0 && (
              <div>
                <p className="font-semibold text-slate-900 mb-1.5">Riwayat Pembaruan</p>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {selected.riwayatPembaruan.map((r, idx) => (
                    <div key={idx} className="px-3 py-2">
                      <span className="font-mono-tabular font-medium text-slate-800">
                        {r.tanggal}
                      </span>{' '}
                      · {r.oleh} — <span className="text-slate-600">{r.catatan}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <a
                href={selected.urlSumberResmi}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sky-700 hover:underline font-medium"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Tautan Sumber Resmi</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  onNotify('success', `Mengunduh salinan PDF "${selected.namaFile}" (Demo).`)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Dokumen</span>
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* PDF Reader Preview Modal */}
      <ModalDialog
        open={Boolean(previewPdf)}
        onClose={() => setPreviewPdf(null)}
        title={`Pratinjau Dokumen · ${previewPdf?.namaFile || ''}`}
        subtitle={previewPdf?.nomorPeraturan}
        maxWidth="max-w-3xl"
      >
        {previewPdf && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-sky-600" />
                  <span className="font-semibold text-slate-900">
                    Pembaca PDF Terintegrasi (Pratinjau Tahap 1)
                  </span>
                </div>
                <StatusText status={previewPdf.statusKeberlakuan} />
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-6 min-h-[240px] space-y-3 text-slate-700">
                <p className="text-center font-bold text-slate-900">
                  {previewPdf.instansiPenerbit.toUpperCase()}
                </p>
                <p className="text-center font-semibold text-sky-900">
                  {previewPdf.nomorPeraturan}
                </p>
                <p className="text-center font-medium text-slate-800">
                  TENTANG {previewPdf.judulPeraturan.toUpperCase()}
                </p>
                <hr className="border-slate-200 my-3" />
                <p className="leading-relaxed">{previewPdf.ringkasanIsi}</p>
                <p className="text-slate-500 italic">
                  [Pada Tahap 2, penampil PDF asli dari Supabase Storage akan ditampilkan langsung di area ini.]
                </p>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Upload Regulation Modal */}
      <ModalDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Usulkan / Unggah Dokumen Regulasi (DEMO)"
        subtitle="Status awal ditetapkan Belum Dikonfirmasi hingga diperiksa sumber resminya oleh Admin Kabupaten."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Judul Peraturan *
              </label>
              <input
                type="text"
                required
                value={form.judulPeraturan}
                onChange={(e) => setForm({ ...form, judulPeraturan: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor Peraturan *
              </label>
              <input
                type="text"
                required
                value={form.nomorPeraturan}
                onChange={(e) => setForm({ ...form, nomorPeraturan: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tahun *</label>
              <input
                type="number"
                required
                value={form.tahun}
                onChange={(e) => setForm({ ...form, tahun: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jenis Peraturan
              </label>
              <select
                value={form.jenisPeraturan}
                onChange={(e) =>
                  setForm({ ...form, jenisPeraturan: e.target.value as RegulationCategory })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
              >
                {REGULATION_CATEGORIES.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Instansi Penerbit *
              </label>
              <input
                type="text"
                required
                value={form.instansiPenerbit}
                onChange={(e) => setForm({ ...form, instansiPenerbit: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sumber Resmi *
              </label>
              <input
                type="text"
                required
                value={form.sumberResmi}
                onChange={(e) => setForm({ ...form, sumberResmi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                URL Sumber Resmi
              </label>
              <input
                type="url"
                value={form.urlSumberResmi}
                onChange={(e) => setForm({ ...form, urlSumberResmi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Ringkasan Isi
              </label>
              <textarea
                rows={2}
                value={form.ringkasanIsi}
                onChange={(e) => setForm({ ...form, ringkasanIsi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200"
              />
            </div>
          </div>
          <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0" />
            <span>
              Status keberlakuan tidak ditentukan otomatis; Admin akan memverifikasi keabsahan dan status berlaku/diubah/dicabut.
            </span>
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
              Kirim ke Antrean Verifikasi (Demo)
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
