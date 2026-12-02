import React, { useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_AGENDA,
  INITIAL_APP_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_MENTORING_PLANS,
  INITIAL_MENTORING_REPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REGULATIONS,
  INITIAL_SCHOOLS,
  INITIAL_SCHOOL_DOCUMENTS,
  INITIAL_SCHOOL_PRACTICES,
  INITIAL_SUPERVISION_PRACTICES,
  INITIAL_SUPERVISORS,
  INITIAL_TRAINING_MATERIALS,
  INITIAL_WORK_PLANS,
} from './data/demoData';
import type {
  ActiveUserSession,
  AnnualWorkPlanItem,
  AppNotification,
  AppSettings,
  AuditLogEntry,
  MentoringPlan,
  MentoringReport,
  NavSectionId,
  RegulationDocument,
  RegulationValidityStatus,
  School,
  SchoolDocument,
  SchoolGoodPractice,
  SupervisionGoodPractice,
  SupervisorProfile,
  TrainingMaterial,
  UserRole,
  VerificationStatus,
} from './types/simMutu';
import { AppShell } from './components/AppShell';
import { ToastBanner } from './components/CommonUI';
import { DashboardView } from './components/DashboardView';
import { PengawasView } from './components/PengawasView';
import { RencanaKerjaView } from './components/RencanaKerjaView';
import { RencanaPendampinganView } from './components/RencanaPendampinganView';
import { LaporanPendampinganView } from './components/LaporanPendampinganView';
import { SekolahView } from './components/SekolahView';
import { DokumenSekolahView } from './components/DokumenSekolahView';
import { PraktikBaikView } from './components/PraktikBaikView';
import { RegulasiView } from './components/RegulasiView';
import { MateriPelatihanView } from './components/MateriPelatihanView';
import { LaporanAnalisisView } from './components/LaporanAnalisisView';
import { VerifikasiAuditView } from './components/VerifikasiAuditView';
import { PengaturanBackupView } from './components/PengaturanBackupView';

export default function App() {
  const [activeMenu, setActiveMenu] = useState<NavSectionId>('dashboard');
  const [user, setUser] = useState<ActiveUserSession>(DEMO_USERS.admin);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_APP_SETTINGS);

  const [supervisors, setSupervisors] = useState<SupervisorProfile[]>(INITIAL_SUPERVISORS);
  const [schools, setSchools] = useState<School[]>(INITIAL_SCHOOLS);
  const [workPlans, setWorkPlans] = useState<AnnualWorkPlanItem[]>(INITIAL_WORK_PLANS);
  const [mentoringPlans, setMentoringPlans] = useState<MentoringPlan[]>(INITIAL_MENTORING_PLANS);
  const [mentoringReports, setMentoringReports] = useState<MentoringReport[]>(
    INITIAL_MENTORING_REPORTS
  );
  const [schoolDocs, setSchoolDocs] = useState<SchoolDocument[]>(INITIAL_SCHOOL_DOCUMENTS);
  const [supervisionPractices, setSupervisionPractices] = useState<SupervisionGoodPractice[]>(
    INITIAL_SUPERVISION_PRACTICES
  );
  const [schoolPractices, setSchoolPractices] = useState<SchoolGoodPractice[]>(
    INITIAL_SCHOOL_PRACTICES
  );
  const [regulations, setRegulations] = useState<RegulationDocument[]>(INITIAL_REGULATIONS);
  const [materials, setMaterials] = useState<TrainingMaterial[]>(INITIAL_TRAINING_MATERIALS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const [toast, setToast] = useState<{
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const notify = (type: 'success' | 'error' | 'info', message: string) => {
    const id = String(Date.now());
    setToast({ id, type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4500);
  };

  const appendAuditLog = (
    jenisAktivitas: AuditLogEntry['jenisAktivitas'],
    modul: string,
    dataDiubah: string,
    nilaiSebelum: string,
    nilaiSesudah: string
  ) => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      pengguna: user.name,
      peran: user.role === 'admin' ? 'Admin Kabupaten' : 'Pengawas SMP',
      waktu: '2026-04-04 10:30',
      jenisAktivitas,
      modul,
      dataDiubah,
      nilaiSebelum,
      nilaiSesudah,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleSwitchRole = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
    notify(
      'info',
      role === 'admin'
        ? 'Beralih ke akun demonstrasi Admin Kabupaten Jember.'
        : 'Beralih ke akun demonstrasi Pengawas SMP (Dra. Siti Aminah, M.Pd.).'
    );
  };

  return (
    <AppShell
      activeMenu={activeMenu}
      onSelectMenu={setActiveMenu}
      user={user}
      onSwitchRole={handleSwitchRole}
      settings={settings}
      notifications={notifications}
      agenda={INITIAL_AGENDA}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, dibaca: true })))
      }
      onOpenNotification={(n) => {
        setNotifications((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, dibaca: true } : item))
        );
        if (n.targetMenu) setActiveMenu(n.targetMenu);
      }}
    >
      {activeMenu === 'dashboard' && (
        <DashboardView
          user={user}
          supervisorsCount={supervisors.length}
          schools={schools}
          workPlans={workPlans}
          mentoringPlans={mentoringPlans}
          mentoringReports={mentoringReports}
          goodPractices={supervisionPractices}
          schoolPracticesCount={schoolPractices.length}
          regulations={regulations}
          materials={materials}
          agenda={INITIAL_AGENDA}
          notifications={notifications}
          auditLogs={auditLogs}
          onNavigate={setActiveMenu}
        />
      )}

      {activeMenu === 'pengawas' && (
        <PengawasView
          user={user}
          supervisors={supervisors}
          onSaveSupervisor={(sup, isNew) => {
            setSupervisors((prev) =>
              isNew ? [sup, ...prev] : prev.map((s) => (s.id === sup.id ? sup : s))
            );
            appendAuditLog(
              isNew ? 'Tambah' : 'Ubah',
              'Data Pengawas SMP',
              sup.namaLengkap,
              isNew ? '-' : 'Profil lama',
              'Profil diperbarui (Demo)'
            );
            notify('success', `Profil ${sup.namaLengkap} berhasil diperbarui (Demo).`);
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'rencana-kerja' && (
        <RencanaKerjaView
          user={user}
          workPlans={workPlans}
          onSaveWorkPlan={(item, isNew) => {
            setWorkPlans((prev) =>
              isNew ? [item, ...prev] : prev.map((w) => (w.id === item.id ? item : w))
            );
            appendAuditLog(
              isNew ? 'Tambah' : 'Ubah',
              'Rencana Kerja Tahunan',
              item.programKerja,
              isNew ? '-' : 'Program sebelumnya',
              `Capaian ${item.persentaseCapaian}%`
            );
            notify('success', 'Program Rencana Kerja Tahunan tersimpan di sesi demo.');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'rencana-pendampingan' && (
        <RencanaPendampinganView
          user={user}
          plans={mentoringPlans}
          workPlans={workPlans}
          schools={schools}
          onSavePlan={(plan) => {
            setMentoringPlans((prev) => [plan, ...prev]);
            appendAuditLog(
              'Tambah',
              'Rencana Pendampingan',
              plan.namaSekolah,
              '-',
              plan.fokusPendampingan
            );
            notify('success', 'Rencana pendampingan sekolah berhasil ditambahkan (Demo).');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'laporan-pendampingan' && (
        <LaporanPendampinganView
          user={user}
          reports={mentoringReports}
          plans={mentoringPlans}
          schools={schools}
          supervisors={supervisors}
          onSaveReport={(rep) => {
            setMentoringReports((prev) => [rep, ...prev]);
            appendAuditLog(
              'Tambah',
              'Laporan Pendampingan',
              rep.sekolahDampingan,
              '-',
              rep.bentukKegiatan
            );
            notify('success', 'Laporan pendampingan berhasil dicatat (Demo).');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'sekolah' && (
        <SekolahView
          user={user}
          schools={schools}
          supervisors={supervisors}
          onSaveSchool={(sch, isNew) => {
            setSchools((prev) =>
              isNew ? [sch, ...prev] : prev.map((s) => (s.id === sch.id ? sch : s))
            );
            appendAuditLog(
              isNew ? 'Tambah' : 'Ubah',
              'Data Sekolah SMP',
              `${sch.namaSekolah} (${sch.npsn})`,
              isNew ? '-' : 'Data sebelumnya',
              `Verifikasi: ${sch.statusVerifikasi}`
            );
            notify(
              'success',
              isNew
                ? `Sekolah ${sch.namaSekolah} berhasil ditambahkan (Demo).`
                : `Data ${sch.namaSekolah} diperbarui (Demo).`
            );
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'dokumen-sekolah' && (
        <DokumenSekolahView
          user={user}
          documents={schoolDocs}
          schools={schools}
          onAddDocument={(doc) => {
            setSchoolDocs((prev) => [doc, ...prev]);
            appendAuditLog(
              'Tambah',
              'Dokumen Administrasi Sekolah',
              doc.namaDokumen,
              '-',
              `${doc.klasifikasiKeamanan} (${doc.versiDokumen})`
            );
            notify('success', 'Dokumen sekolah internal berhasil ditambahkan (Demo).');
          }}
          onDeleteDocument={(docId) => {
            const target = schoolDocs.find((d) => d.id === docId);
            setSchoolDocs((prev) => prev.filter((d) => d.id !== docId));
            if (target) {
              appendAuditLog(
                'Hapus',
                'Dokumen Administrasi Sekolah',
                target.namaDokumen,
                target.versiDokumen,
                'Dihapus (Demo)'
              );
            }
            notify('info', 'Dokumen sekolah dihapus dari sesi demo.');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'praktik-pengawasan' && (
        <PraktikBaikView
          mode="pengawasan"
          user={user}
          supervisionPractices={supervisionPractices}
          schoolPractices={schoolPractices}
          schools={schools}
          onAddSupervisionPractice={(item) => {
            setSupervisionPractices((prev) => [item, ...prev]);
            appendAuditLog('Tambah', 'Praktik Baik Pengawasan', item.judul, '-', item.statusVerifikasi);
            notify('success', 'Praktik baik pengawasan berhasil diunggah (Demo).');
          }}
          onAddSchoolPractice={() => {}}
          onNotify={notify}
        />
      )}

      {activeMenu === 'praktik-sekolah' && (
        <PraktikBaikView
          mode="sekolah"
          user={user}
          supervisionPractices={supervisionPractices}
          schoolPractices={schoolPractices}
          schools={schools}
          onAddSupervisionPractice={() => {}}
          onAddSchoolPractice={(item) => {
            setSchoolPractices((prev) => [item, ...prev]);
            appendAuditLog(
              'Tambah',
              'Praktik Baik & Program Unggulan Sekolah',
              item.judulProgram,
              '-',
              item.statusVerifikasi
            );
            notify('success', 'Program unggulan sekolah berhasil diunggah (Demo).');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'regulasi' && (
        <RegulasiView
          user={user}
          regulations={regulations}
          onAddRegulation={(reg) => {
            setRegulations((prev) => [reg, ...prev]);
            appendAuditLog(
              'Tambah',
              'Perpustakaan Regulasi',
              reg.nomorPeraturan,
              '-',
              'Menunggu verifikasi Admin'
            );
            notify('success', 'Regulasi dikirim ke antrean verifikasi Admin (Demo).');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'materi-pelatihan' && (
        <MateriPelatihanView
          user={user}
          materials={materials}
          onAddMaterial={(mat) => {
            setMaterials((prev) => [mat, ...prev]);
            appendAuditLog(
              'Tambah',
              'Pusat Materi Pelatihan',
              mat.judulMateri,
              '-',
              mat.statusVerifikasi
            );
            notify('success', 'Materi pelatihan berhasil dibagikan (Demo).');
          }}
          onNotify={notify}
        />
      )}

      {activeMenu === 'laporan-analisis' && (
        <LaporanAnalisisView
          user={user}
          workPlans={workPlans}
          mentoringPlans={mentoringPlans}
          mentoringReports={mentoringReports}
          schools={schools}
          documents={schoolDocs}
          supervisionPractices={supervisionPractices}
          schoolPractices={schoolPractices}
          regulations={regulations}
          materials={materials}
          onNotify={notify}
        />
      )}

      {activeMenu === 'verifikasi-audit' && (
        <VerifikasiAuditView
          user={user}
          regulations={regulations}
          materials={materials}
          supervisionPractices={supervisionPractices}
          schoolPractices={schoolPractices}
          auditLogs={auditLogs}
          onVerifyRegulation={(
            regId: string,
            verifikasi: VerificationStatus,
            keberlakuan: RegulationValidityStatus,
            catatan: string
          ) => {
            const target = regulations.find((r) => r.id === regId);
            setRegulations((prev) =>
              prev.map((r) =>
                r.id === regId
                  ? {
                      ...r,
                      statusVerifikasi: verifikasi,
                      statusKeberlakuan: keberlakuan,
                      catatanPerubahan: catatan,
                      namaPemeriksa: `${user.name} (Admin Kab.)`,
                      tanggalPemeriksaanTerakhir: '2026-04-04',
                      riwayatPembaruan: [
                        {
                          tanggal: '2026-04-04',
                          catatan: `Status ditetapkan: ${verifikasi} · Keberlakuan: ${keberlakuan}`,
                          oleh: user.name,
                        },
                        ...r.riwayatPembaruan,
                      ],
                    }
                  : r
              )
            );
            if (target) {
              appendAuditLog(
                'Verifikasi',
                'Perpustakaan Regulasi',
                target.nomorPeraturan,
                `${target.statusVerifikasi} / ${target.statusKeberlakuan}`,
                `${verifikasi} / ${keberlakuan}`
              );
            }
            notify('success', 'Status verifikasi & keberlakuan regulasi diperbarui (Demo).');
          }}
          onVerifySimpleItem={(type, id, status) => {
            if (type === 'materi') {
              setMaterials((prev) =>
                prev.map((m) => (m.id === id ? { ...m, statusVerifikasi: status } : m))
              );
            } else if (type === 'praktik_pengawasan') {
              setSupervisionPractices((prev) =>
                prev.map((p) => (p.id === id ? { ...p, statusVerifikasi: status } : p))
              );
            } else {
              setSchoolPractices((prev) =>
                prev.map((s) => (s.id === id ? { ...s, statusVerifikasi: status } : s))
              );
            }
            appendAuditLog('Verifikasi', `Kurasi ${type}`, id, 'Menunggu', status);
            notify('success', `Status item ditetapkan menjadi ${status} (Demo).`);
          }}
        />
      )}

      {activeMenu === 'pengaturan' && (
        <PengaturanBackupView
          user={user}
          settings={settings}
          onSaveSettings={(next) => {
            setSettings(next);
            appendAuditLog(
              'Ubah',
              'Pengaturan Aplikasi',
              next.namaAplikasi,
              settings.namaAplikasi,
              next.namaAplikasi
            );
            notify('success', 'Pengaturan identitas aplikasi diperbarui (Demo).');
          }}
          onNotify={notify}
        />
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  );
}
