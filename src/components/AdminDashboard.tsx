import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Scale,
  Wallet,
  Sliders,
  RotateCcw,
  LogIn,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { useGigKampus } from '../context/GigKampusContext';
import { formatRupiah, getPayoutStatusMeta, getVerificationMeta } from '../utils/formatters';
import { KtmCardPreview } from './KtmCardPreview';
import { ActiveRoute } from './Navbar';

interface AdminDashboardProps {
  onOpenAuth: () => void;
  onNavigate: (route: ActiveRoute) => void;
}

const ADMIN_SECTION_LABELS: Record<'ktm' | 'sengketa' | 'pencairan' | 'parameter', string> = {
  ktm: 'Daftar Admin & Status KTM',
  sengketa: 'Mediasi Sengketa Escrow',
  pencairan: 'Antrean Pencairan Dana',
  parameter: 'Parameter Bisnis & Log',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onOpenAuth, onNavigate }) => {
  const {
    session,
    admins,
    jobs,
    payouts,
    config,
    adminLogs,
    adminVerifyAdminKtm,
    adminResolveDispute,
    adminUpdatePayout,
    adminUpdateConfig,
    resetDemoData,
    logout,
  } = useGigKampus();

  const [tab, setTab] = useState<'ktm' | 'sengketa' | 'pencairan' | 'parameter'>('ktm');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});

  const [disputeOutcome, setDisputeOutcome] = useState<
    Record<string, 'ke_freelancer' | 'ke_klien' | 'dibagi'>
  >({});
  const [splitPercent, setSplitPercent] = useState<Record<string, number>>({});
  const [decisionNote, setDecisionNote] = useState<Record<string, string>>({});

  const [formConfig, setFormConfig] = useState(config);

  useEffect(() => {
    setFormConfig(config);
  }, [config]);

  const isAdminSession = session?.role === 'admin';
  const activeAdmin = isAdminSession
    ? admins.find((a) => a.id === session.userId) || admins[0]
    : null;

  // Non-Admin Access Gate: never show Admin Console unless logged in with an Admin account
  if (!isAdminSession || !activeAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[#111827] border border-slate-800 rounded-2xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">Console Khusus Admin</h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Tampilan ini khusus untuk Admin terdaftar (Farel & Tino). Masuk menggunakan akun Admin melalui tombol
              Masuk untuk membuka panel verifikasi KTM, mediasi sengketa, dan pencairan dana.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              Masuk Akun Admin
            </button>
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="px-4 py-2.5 text-sm font-medium text-slate-300 bg-[#0B1120] border border-slate-700 rounded-lg hover:text-white hover:border-slate-600 transition-colors whitespace-nowrap"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingKtm = admins.filter((a) => a.statusVerifikasi === 'menunggu');
  const openDisputes = jobs.filter((j) => j.status === 'sengketa' && j.sengketa);
  const resolvedDisputes = jobs.filter((j) => j.sengketa?.status === 'diputuskan');
  const pendingPayouts = payouts.filter((p) => p.status !== 'berhasil');
  const activeAdminMeta = getVerificationMeta(activeAdmin.statusVerifikasi);

  const sidebarItems: {
    id: 'ktm' | 'sengketa' | 'pencairan' | 'parameter';
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'ktm', label: 'Admin & KTM', count: admins.length, icon: ShieldCheck },
    { id: 'sengketa', label: 'Mediasi Sengketa', count: openDisputes.length, icon: Scale },
    { id: 'pencairan', label: 'Pencairan Dana', count: pendingPayouts.length, icon: Wallet },
    { id: 'parameter', label: 'Parameter & Log', icon: Sliders },
  ];

  const handleSelectTab = (nextTab: typeof tab) => {
    setTab(nextTab);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#070B14] text-slate-100">
      {/* Mobile Console Top Bar */}
      <div className="lg:hidden h-14 px-4 bg-[#0B1120] border-b border-slate-800 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            aria-label={mobileSidebarOpen ? 'Tutup menu admin' : 'Buka menu admin'}
            className="p-2 text-slate-300 hover:bg-slate-800 rounded-lg"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
            Gig<span className="text-blue-400">Kampus</span>
          </span>
          <span className="text-xs text-slate-400 truncate">· Console Admin</span>
        </div>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 whitespace-nowrap shrink-0"
        >
          {activeAdmin.nama}
        </button>
      </div>

      {/* Dedicated Admin Left Sidebar (260px–280px) */}
      <aside
        className={`${
          mobileSidebarOpen ? 'flex' : 'hidden'
        } lg:flex lg:w-72 shrink-0 bg-[#0B1120] border-b lg:border-b-0 lg:border-r border-slate-800 flex-col justify-between lg:sticky lg:top-0 lg:h-screen`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Brand Header */}
          <div className="hidden lg:flex items-center justify-between">
            <div>
              <span className="text-xl font-bold tracking-tight text-white">
                Gig<span className="text-blue-400">Kampus</span>
              </span>
              <p className="text-xs text-slate-400 mt-0.5">Console Administrasi</p>
            </div>
          </div>

          {/* Active Admin Identity Card */}
          <div className="p-3.5 bg-[#111827] border border-slate-800 rounded-xl space-y-1.5">
            <p className="text-[11px] font-semibold text-blue-400">Admin Masuk</p>
            <p className="text-sm font-bold text-white truncate">{activeAdmin.nama}</p>
            <p className="text-xs font-mono tabular-nums text-slate-400 truncate">
              NIM {activeAdmin.nim} · {activeAdmin.programStudi}
            </p>
            <p className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
              Status KTM: <span className="font-semibold text-white">{activeAdminMeta.label}</span>
            </p>
          </div>

          {/* Primary Admin Operations Navigation */}
          <div className="space-y-1.5">
            <p className="px-2 text-[11px] font-semibold text-slate-500">Operasional Admin</p>
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-[#111827] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`font-mono tabular-nums text-[11px] ${
                          active ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Secondary Preview Links (Does Not Alter Admin Session) */}
          <div className="space-y-1.5 pt-3 border-t border-slate-800/80">
            <p className="px-2 text-[11px] font-semibold text-slate-500">Tinjau Halaman Mitra</p>
            <div className="space-y-1">
              {[
                { route: 'freelancer' as ActiveRoute, label: 'Workspace Freelancer' },
                { route: 'klien' as ActiveRoute, label: 'Workspace Klien UMKM' },
                { route: 'beranda' as ActiveRoute, label: 'Halaman Beranda' },
                { route: 'prd' as ActiveRoute, label: 'Kerangka PRD' },
              ].map((link) => (
                <button
                  key={link.route}
                  type="button"
                  onClick={() => {
                    setMobileSidebarOpen(false);
                    onNavigate(link.route);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-[#111827] flex items-center justify-between transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E] transition-colors whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5" />
            Ganti Akun lewat Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('beranda');
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Sesi Admin
          </button>
        </div>
      </aside>

      {/* Main Console Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Operational Bar */}
        <header className="h-16 px-4 sm:px-8 border-b border-slate-800 bg-[#0B1120]/90 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="min-w-0">
            <p className="text-xs text-slate-400 truncate">
              Console Admin <span aria-hidden="true">/</span>{' '}
              <span className="text-white font-semibold">{ADMIN_SECTION_LABELS[tab]}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#111827] border border-slate-700 rounded-lg hover:bg-[#1A243B] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Simulasi
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              Akun: {activeAdmin.nama}
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full mx-auto space-y-6">
          {/* Operational KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Admin Terdaftar (Antrean KTM: {pendingKtm.length})</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{admins.length}</p>
            </div>
            <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Sengketa Aktif</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-red-400 mt-1">
                {openDisputes.length}
              </p>
            </div>
            <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Antrean Pencairan</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">
                {pendingPayouts.length}
              </p>
            </div>
            <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Komisi & Escrow Aktif</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-blue-400 mt-1">
                {config.komisiPersen}% · {formatRupiah(config.biayaLayananEscrow)}
              </p>
            </div>
          </div>

          {/* TAB 1: Data Admin & Verifikasi KTM (Farel & Tino Secara Terpisah) */}
          {tab === 'ktm' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-400" />
                  <h2 className="text-lg font-bold text-white">Daftar Admin & Status KTM ({admins.length})</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {admins.map((admin) => {
                  const meta = getVerificationMeta(admin.statusVerifikasi);
                  return (
                    <div
                      key={admin.id}
                      className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-white">{admin.nama}</h3>
                          <p className="text-xs text-slate-400">
                            NIM {admin.nim} · {admin.programStudi}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${meta.colorClass}`}>
                          {meta.label}
                        </span>
                      </div>

                      <KtmCardPreview
                        nama={admin.nama}
                        nim={admin.nim}
                        universitas="Sistem Informasi"
                        programStudi={admin.programStudi}
                      />

                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={rejectReason[admin.id] || ''}
                          onChange={(e) => setRejectReason({ ...rejectReason, [admin.id]: e.target.value })}
                          placeholder="Alasan penolakan (wajib jika menolak KTM)..."
                          className="w-full px-3 py-2 text-xs bg-[#111827] text-white border border-slate-700 rounded-lg"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => adminVerifyAdminKtm(admin.id, true)}
                            className="flex-1 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                          >
                            Setujui Verifikasi
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              adminVerifyAdminKtm(
                                admin.id,
                                false,
                                rejectReason[admin.id] || 'Foto KTM kurang jelas atau tahun berlaku tidak terlihat.'
                              )
                            }
                            className="flex-1 py-2 text-xs font-semibold text-red-300 bg-red-500/15 border border-red-500/30 rounded-lg hover:bg-red-500/25"
                          >
                            Tolak KTM
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Penanganan Sengketa */}
          {tab === 'sengketa' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-red-400" />
                <h2 className="text-lg font-bold text-white">Mediasi Sengketa Escrow (Target Maks. 3×24 Jam)</h2>
              </div>

              {openDisputes.length === 0 ? (
                <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-400">
                  Tidak ada sengketa terbuka saat ini.
                </div>
              ) : (
                <div className="space-y-4">
                  {openDisputes.map((job) => {
                    const outcome = disputeOutcome[job.id] || 'dibagi';
                    const pct = splitPercent[job.id] ?? 50;
                    const note = decisionNote[job.id] || '';
                    return (
                      <div
                        key={job.id}
                        className="bg-[#0B1120] border border-slate-800 rounded-2xl p-6 space-y-5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                          <div>
                            <p className="text-xs text-red-400 font-semibold">
                              Dilaporkan oleh {job.sengketa?.pelaporNama} ({job.sengketa?.pelaporPeran}) ·{' '}
                              {job.sengketa?.waktuLapor}
                            </p>
                            <h3 className="text-lg font-bold text-white mt-0.5">{job.brief.judulRingkas}</h3>
                            <p className="text-xs text-slate-400">
                              Klien: {job.klienNama} ({job.klienUsaha}) · Freelancer: {job.freelancerNama}
                            </p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-xs text-slate-400">Dana Ditahan di Escrow</p>
                            <p className="text-lg font-bold font-mono tabular-nums text-white">
                              {formatRupiah(job.danaDitahan)}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-1.5">
                            <p className="font-bold text-red-300">Alasan & Bukti Pelapor</p>
                            <p className="text-red-200">
                              <strong>Alasan:</strong> {job.sengketa?.alasan}
                            </p>
                            <p className="text-red-200/80">
                              <strong>Bukti:</strong> {job.sengketa?.buktiTeks}
                            </p>
                          </div>

                          <div className="p-4 bg-[#111827] border border-slate-800 rounded-xl space-y-1.5">
                            <p className="font-bold text-white">Riwayat Komentar & Brief Terkunci</p>
                            <p className="text-slate-400">{job.brief.hasilAkhir}</p>
                            <div className="pt-1 space-y-1 max-h-28 overflow-y-auto">
                              {job.komentar.map((c) => (
                                <p key={c.id} className="text-slate-300">
                                  <strong className="text-white">{c.pengirimNama}:</strong> {c.isi}
                                </p>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-[#111827] border border-slate-800 rounded-xl space-y-3">
                          <p className="text-xs font-bold text-white">Putusan Pembagian Dana Escrow</p>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                { id: 'ke_freelancer', label: '100% ke Freelancer' },
                                { id: 'dibagi', label: 'Bagi Dana (Proporsional)' },
                                { id: 'ke_klien', label: '100% Kembalikan ke Klien' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setDisputeOutcome({ ...disputeOutcome, [job.id]: opt.id })}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                                  outcome === opt.id
                                    ? 'bg-blue-600 text-white border-blue-500'
                                    : 'bg-[#0B1120] text-slate-300 border-slate-700'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          {outcome === 'dibagi' && (
                            <div className="flex items-center gap-4 text-xs">
                              <label className="font-semibold text-slate-300">Porsi Freelancer (%):</label>
                              <input
                                type="range"
                                min={10}
                                max={90}
                                step={10}
                                value={pct}
                                onChange={(e) => setSplitPercent({ ...splitPercent, [job.id]: Number(e.target.value) })}
                              />
                              <span className="font-mono font-bold tabular-nums text-white">
                                {pct}% Freelancer / {100 - pct}% Klien
                              </span>
                            </div>
                          )}

                          <textarea
                            rows={2}
                            value={note}
                            onChange={(e) => setDecisionNote({ ...decisionNote, [job.id]: e.target.value })}
                            placeholder="Tuliskan alasan keputusan yang dikirim ke kedua pihak..."
                            className="w-full p-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                          />

                          <button
                            type="button"
                            disabled={!note.trim()}
                            onClick={() => adminResolveDispute(job.id, outcome, pct, note)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                          >
                            Tetapkan Keputusan & Cairkan Dana
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {resolvedDisputes.length > 0 && (
                <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-white">Sengketa yang Sudah Diputuskan</h3>
                  {resolvedDisputes.map((j) => (
                    <div
                      key={j.id}
                      className="text-xs p-3 bg-[#111827] border border-slate-800 rounded-lg text-slate-300"
                    >
                      <span className="font-bold text-white">{j.brief.judulRingkas}</span> · Putusan:{' '}
                      {j.sengketa?.keputusanAdmin?.persenFreelancer}% Freelancer —{' '}
                      {j.sengketa?.keputusanAdmin?.alasanKeputusan}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Antrean Pencairan Dana */}
          {tab === 'pencairan' && (
            <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">Antrean Pencairan Saldo Freelancer</h2>
              </div>

              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-[#111827] border-b border-slate-800 text-xs font-semibold text-slate-300">
                    <tr>
                      <th className="py-3 px-4">Freelancer</th>
                      <th className="py-3 px-4">Tujuan Transfer</th>
                      <th className="py-3 px-4 text-right">Nominal</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Aksi Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {payouts.map((p) => {
                      const meta = getPayoutStatusMeta(p.status);
                      return (
                        <tr key={p.id}>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-white">{p.freelancerNama}</p>
                            <p className="text-xs text-slate-400">{p.waktuAjukan}</p>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <p className="font-semibold text-white">{p.metode}</p>
                            <p className="font-mono tabular-nums text-slate-400">
                              {p.tujuanNomor} ({p.atasNama})
                            </p>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-white">
                            {formatRupiah(p.nominal)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${meta.colorClass}`}>
                              {meta.label}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            {p.status === 'diajukan' && (
                              <button
                                type="button"
                                onClick={() => adminUpdatePayout(p.id, 'diproses')}
                                className="px-3 py-1.5 text-xs font-semibold text-blue-300 bg-blue-500/15 border border-blue-500/30 rounded-lg"
                              >
                                Tandai Diproses
                              </button>
                            )}
                            {p.status !== 'berhasil' && (
                              <button
                                type="button"
                                onClick={() => adminUpdatePayout(p.id, 'berhasil')}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                              >
                                Konfirmasi Transfer Berhasil
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: Parameter Platform & Log Tindakan */}
          {tab === 'parameter' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-[#0B1120] border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-blue-400" />
                  <h2 className="text-lg font-bold text-white">Parameter Bisnis Platform</h2>
                </div>
                <p className="text-xs text-slate-400">
                  Persentase komisi dan tarif layanan dapat diubah langsung tanpa membangun ulang aplikasi.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Komisi Transaksi (%)</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={formConfig.komisiPersen}
                      onChange={(e) => setFormConfig({ ...formConfig, komisiPersen: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#111827] text-white border border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Biaya Layanan Escrow (Rp)
                    </label>
                    <input
                      type="number"
                      step={1000}
                      value={formConfig.biayaLayananEscrow}
                      onChange={(e) => setFormConfig({ ...formConfig, biayaLayananEscrow: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#111827] text-white border border-slate-700 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Budget Minimum (Rp)</label>
                      <input
                        type="number"
                        step={5000}
                        value={formConfig.budgetMin}
                        onChange={(e) => setFormConfig({ ...formConfig, budgetMin: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#111827] text-white border border-slate-700 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Budget Maksimum (Rp)</label>
                      <input
                        type="number"
                        step={50000}
                        value={formConfig.budgetMax}
                        onChange={(e) => setFormConfig({ ...formConfig, budgetMax: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#111827] text-white border border-slate-700 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum Penarikan (Rp)</label>
                    <input
                      type="number"
                      step={10000}
                      value={formConfig.minPenarikan}
                      onChange={(e) => setFormConfig({ ...formConfig, minPenarikan: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#111827] text-white border border-slate-700 rounded-lg"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => adminUpdateConfig(formConfig)}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                  >
                    Simpan Parameter Platform
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#0B1120] border border-slate-800 rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">Log Tindakan Admin ({adminLogs.length})</h2>
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
                  {adminLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 bg-[#111827] border border-slate-800 rounded-xl text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-semibold text-blue-400">{log.kategori.toUpperCase()}</span>
                        <span className="font-mono tabular-nums">{log.waktu}</span>
                      </div>
                      <p className="font-bold text-white text-sm">{log.ringkasan}</p>
                      <p className="text-slate-400">{log.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
