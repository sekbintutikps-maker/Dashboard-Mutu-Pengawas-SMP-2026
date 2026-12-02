import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpenCheck,
  Building2,
  CalendarCheck2,
  CheckCheck,
  ClipboardCheck,
  ClipboardList,
  FolderLock,
  GraduationCap,
  Info,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  ActiveUserSession,
  AgendaItem,
  AppNotification,
  AppSettings,
  NavSectionId,
  UserRole,
} from '../types/simMutu';
import { SafeImage } from './CommonUI';
import { HeaderClockCalendar } from './ClockCalendarWidget';

interface NavGroup {
  label: string;
  items: {
    id: NavSectionId;
    label: string;
    icon: React.ReactNode;
    adminOnly?: boolean;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Utama',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard Beranda',
        icon: <LayoutDashboard className="w-4 h-4" />,
      },
      {
        id: 'pengawas',
        label: 'Data Pengawas SMP',
        icon: <Users className="w-4 h-4" />,
      },
      {
        id: 'sekolah',
        label: 'Data Sekolah SMP',
        icon: <Building2 className="w-4 h-4" />,
      },
    ],
  },
  {
    label: 'Perencanaan & Pendampingan',
    items: [
      {
        id: 'rencana-kerja',
        label: 'Rencana Kerja Tahunan',
        icon: <CalendarCheck2 className="w-4 h-4" />,
      },
      {
        id: 'rencana-pendampingan',
        label: 'Rencana Pendampingan',
        icon: <ClipboardList className="w-4 h-4" />,
      },
      {
        id: 'laporan-pendampingan',
        label: 'Laporan Pendampingan',
        icon: <ClipboardCheck className="w-4 h-4" />,
      },
    ],
  },
  {
    label: 'Repositori & Pengembangan',
    items: [
      {
        id: 'dokumen-sekolah',
        label: 'Dokumen Sekolah',
        icon: <FolderLock className="w-4 h-4" />,
      },
      {
        id: 'praktik-pengawasan',
        label: 'Praktik Baik Pengawasan',
        icon: <Award className="w-4 h-4" />,
      },
      {
        id: 'praktik-sekolah',
        label: 'Praktik Baik & Unggulan',
        icon: <Sparkles className="w-4 h-4" />,
      },
      {
        id: 'regulasi',
        label: 'Perpustakaan Regulasi',
        icon: <BookOpenCheck className="w-4 h-4" />,
      },
      {
        id: 'materi-pelatihan',
        label: 'Pusat Materi Pelatihan',
        icon: <GraduationCap className="w-4 h-4" />,
      },
    ],
  },
  {
    label: 'Tata Kelola & Sistem',
    items: [
      {
        id: 'laporan-analisis',
        label: 'Laporan & Analisis',
        icon: <BarChart3 className="w-4 h-4" />,
      },
      {
        id: 'verifikasi-audit',
        label: 'Verifikasi & Audit Log',
        icon: <ShieldCheck className="w-4 h-4" />,
      },
      {
        id: 'pengaturan',
        label: 'Pengaturan & Backup',
        icon: <Settings className="w-4 h-4" />,
      },
    ],
  },
];

export function AppShell({
  activeMenu,
  onSelectMenu,
  user,
  onSwitchRole,
  settings,
  notifications,
  agenda = [],
  onMarkAllRead,
  onOpenNotification,
  children,
}: {
  activeMenu: NavSectionId;
  onSelectMenu: (menu: NavSectionId) => void;
  user: ActiveUserSession;
  onSwitchRole: (role: UserRole) => void;
  settings: AppSettings;
  notifications: AppNotification[];
  agenda?: AgendaItem[];
  onMarkAllRead: () => void;
  onOpenNotification: (n: AppNotification) => void;
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [devInfoOpen, setDevInfoOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.dibaca).length;

  const renderNavContent = (isMobile: boolean) => (
    <nav aria-label="Menu utama aplikasi" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          {(!sidebarCollapsed || isMobile) && (
            <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
              {group.label}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectMenu(item.id);
                    if (isMobile) setMobileMenuOpen(false);
                  }}
                  title={sidebarCollapsed && !isMobile ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-50 text-sky-800 border border-sky-200/80'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 border border-transparent'
                  } ${sidebarCollapsed && !isMobile ? 'justify-center px-2' : ''}`}
                >
                  <span className={isActive ? 'text-sky-600 shrink-0' : 'text-slate-400 shrink-0'}>
                    {item.icon}
                  </span>
                  {(!sidebarCollapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200/90 transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[276px]'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <SafeImage
                src={settings.logoUrl}
                alt="Logo Pemerintah Kabupaten Jember"
                className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-tight text-slate-900 truncate font-display">
                  {settings.namaAplikasi}
                </p>
                <p className="text-[11px] text-slate-500 leading-tight truncate">
                  Disdik Kab. Jember
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 mx-auto lg:mx-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderNavContent(false)}

        {!sidebarCollapsed && (
          <div className="p-3 m-3 rounded-xl bg-sky-50/80 border border-sky-200/70">
            <p className="text-xs font-semibold text-sky-900">
              Tahap 1 · Mode DEMO
            </p>
            <p className="mt-0.5 text-[11px] text-sky-800/80 leading-relaxed">
              Struktur & tampilan interaktif. Perubahan data bersifat sementara di memori peramban.
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 shadow-xl z-10">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <SafeImage
                  src={settings.logoUrl}
                  alt="Logo Pemerintah Kabupaten Jember"
                  className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <span className="text-sm font-bold text-slate-900 truncate">
                  {settings.namaAplikasi}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu navigasi"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={settings.logoUrl}
                alt="Logo Resmi Dinas Pendidikan Kabupaten Jember"
                className="lg:hidden w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-bold tracking-tight text-slate-900 truncate font-display">
                  {settings.namaAplikasi}
                </p>
                <p className="hidden sm:block text-xs text-slate-500 truncate">
                  {settings.identitasDinas} · Tahun Kerja {settings.tahunKerjaAktif}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Role Switcher for Tahap 1 Testing */}
            <div
              className="hidden md:flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70"
              role="group"
              aria-label="Ganti peran pengguna demo"
            >
              <button
                type="button"
                onClick={() => onSwitchRole('admin')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  user.role === 'admin'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin Kab.
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('pengawas')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  user.role === 'pengawas'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pengawas SMP
              </button>
            </div>

            {/* Header Clock & Calendar */}
            <HeaderClockCalendar
              isOpen={calendarOpen}
              onToggle={() => {
                setCalendarOpen((v) => !v);
                setNotifOpen(false);
                setAccountOpen(false);
                setDevInfoOpen(false);
              }}
              onClose={() => setCalendarOpen(false)}
              agenda={agenda}
            />

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setCalendarOpen(false);
                  setAccountOpen(false);
                  setDevInfoOpen(false);
                }}
                aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                aria-expanded={notifOpen}
                className="relative p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-lg z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <span className="text-xs font-semibold text-slate-900">
                      Notifikasi Sistem
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Tandai dibaca</span>
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onOpenNotification(n);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                          n.dibaca ? 'bg-white' : 'bg-sky-50/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {n.judul}
                          </span>
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            {n.waktu}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {n.pesan}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Account Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((v) => !v);
                  setCalendarOpen(false);
                  setNotifOpen(false);
                  setDevInfoOpen(false);
                }}
                aria-label="Menu akun pengguna"
                aria-expanded={accountOpen}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
              >
                <SafeImage
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-7 h-7 rounded-md object-cover border border-slate-200 shrink-0"
                />
                <div className="hidden sm:block text-left min-w-0 max-w-[160px]">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {user.role === 'admin' ? 'Admin Kabupaten' : 'Pengawas SMP'}
                  </p>
                </div>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-lg z-40 p-3 space-y-3">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <SafeImage
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono-tabular">
                        NIP. {user.nip}
                      </p>
                      <p className="text-[11px] text-sky-700 truncate">
                        {user.wilayahKerja}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="px-2 text-[11px] font-medium text-slate-400">
                      Ganti Akun Demonstrasi
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchRole('admin');
                        setAccountOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium ${
                        user.role === 'admin'
                          ? 'bg-sky-50 text-sky-800'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>Admin Kabupaten Jember</span>
                      {user.role === 'admin' && <UserCheck className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchRole('pengawas');
                        setAccountOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium ${
                        user.role === 'pengawas'
                          ? 'bg-sky-50 text-sky-800'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>Pengawas SMP (Sumbersari & Patrang)</span>
                      {user.role === 'pengawas' && <UserCheck className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMenu('pengawas');
                        setAccountOpen(false);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Profil Pengawas
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMenu('pengaturan');
                        setAccountOpen(false);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Pengaturan
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Developer Info Icon ('i') at Top-Right Corner */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setDevInfoOpen((v) => !v);
                  setCalendarOpen(false);
                  setNotifOpen(false);
                  setAccountOpen(false);
                }}
                title="Info Pengembang: Tutik Sri Rejeki"
                aria-label="Info pengembang"
                aria-expanded={devInfoOpen}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-sky-700 hover:border-sky-200 hover:bg-sky-50/60 transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>

              {devInfoOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-slate-200 shadow-lg z-40 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <span className="font-semibold text-slate-900">Info Pengembang</span>
                    <button
                      type="button"
                      onClick={() => setDevInfoOpen(false)}
                      aria-label="Tutup info pengembang"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="pt-2.5 space-y-1">
                    <p className="text-slate-500">Dikembangkan oleh:</p>
                    <p className="text-sm font-bold text-sky-800">Tutik Sri Rejeki</p>
                    <p className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                      {settings.namaAplikasi} · {settings.identitasDinas}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Honest Stage 1 DEMO Banner */}
        <div className="bg-sky-50/75 border-b border-sky-200/70 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-900 no-print">
          <p className="leading-relaxed">
            <strong className="font-semibold">DEMO TAHAP 1 (Tampilan & Struktur):</strong>{' '}
            <span className="text-sky-800">
              Seluruh data yang ditampilkan adalah data demonstrasi. Penyimpanan permanen Supabase & ekspor penuh akan diaktifkan pada Tahap 2 & 3.
            </span>
          </p>
          <span className="text-[11px] font-medium text-sky-700 shrink-0">
            Peran aktif: {user.role === 'admin' ? 'Admin Kabupaten' : `Pengawas SMP (${user.wilayahKerja})`}
          </span>
        </div>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
