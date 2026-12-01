import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  Wallet,
  Send,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  Briefcase,
  ChevronDown,
  Check,
  Clock,
  Lock,
  AlertTriangle,
  Star,
  FileText,
} from 'lucide-react';
import { useGigKampus } from '../context/GigKampusContext';
import { GIG_CATEGORIES } from '../data/seedData';
import { GigCategory, Job, JobStatus } from '../types/gigkampus';
import {
  formatRupiah,
  getJobStatusMeta,
  getPayoutStatusMeta,
  getVerificationMeta,
  isSafeHttpUrl,
} from '../utils/formatters';
import { KtmCardPreview } from './KtmCardPreview';

const getFreelancerStageIndex = (status: JobStatus): number => {
  switch (status) {
    case 'menunggu_konfirmasi':
      return 1;
    case 'menunggu_pembayaran':
      return 2;
    case 'dikerjakan':
    case 'revisi':
      return 3;
    case 'menunggu_review':
    case 'sengketa':
      return 4;
    case 'selesai':
      return 5;
    default:
      return 1;
  }
};

const SAMPLE_PORTFOLIO_COVERS: { label: string; url: string }[] = [
  { label: 'Tanpa Foto (Gradien)', url: '' },
  { label: 'Feed Kopi Susu Aren', url: '/src/assets/images/umkm_kopi_pagi_1796112152579.jpg' },
  { label: 'Foto Menu Bakso', url: '/src/assets/images/umkm_bakso_malang_1796112153494.jpg' },
  { label: 'Poster Promo & Menu', url: '/src/assets/images/portfolio_poster_promo_1796112153895.jpg' },
];

export const FreelancerWorkspace: React.FC<{ onOpenAuth: () => void }> = ({ onOpenAuth }) => {
  const {
    session,
    freelancers,
    jobs,
    payouts,
    config,
    submitKtmVerification,
    updateFreelancerProfile,
    addPortfolioItem,
    removePortfolioItem,
    respondToOffer,
    applyToOpenJob,
    submitDeliverable,
    addJobComment,
    reportDispute,
    requestPayout,
    showToast,
  } = useGigKampus();

  const [viewedFreelancerId, setViewedFreelancerId] = useState<string>(() =>
    session?.role === 'freelancer' ? session.userId : freelancers[0]?.id || 'free-farel'
  );

  useEffect(() => {
    if (session?.role === 'freelancer') {
      setViewedFreelancerId(session.userId);
    }
  }, [session?.role, session?.userId]);

  const activeFreelancer =
    freelancers.find((f) => f.id === viewedFreelancerId) || freelancers[0];

  const verMeta = getVerificationMeta(activeFreelancer.statusVerifikasi);

  const [tab, setTab] = useState<'pekerjaan' | 'terbuka' | 'profil' | 'saldo'>('pekerjaan');
  const [jobFilter, setJobFilter] = useState<'semua' | 'tawaran' | 'berjalan' | 'selesai'>('semua');
  const [openJobFilter, setOpenJobFilter] = useState<'cocok' | 'semua'>('cocok');

  // Compact Switcher Dropdown State
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const myJobs = useMemo(
    () => jobs.filter((j) => j.freelancerId === activeFreelancer.id),
    [jobs, activeFreelancer.id]
  );

  const filteredMyJobs = useMemo(() => {
    if (jobFilter === 'semua') return myJobs;
    if (jobFilter === 'tawaran') {
      return myJobs.filter((j) => j.status === 'menunggu_konfirmasi' || j.status === 'menunggu_pembayaran');
    }
    if (jobFilter === 'berjalan') {
      return myJobs.filter((j) => ['dikerjakan', 'revisi', 'menunggu_review', 'sengketa'].includes(j.status));
    }
    return myJobs.filter((j) => j.status === 'selesai' || j.status === 'dibatalkan');
  }, [myJobs, jobFilter]);

  const openJobs = useMemo(
    () => jobs.filter((j) => j.status === 'terbuka' && j.briefDisetujui),
    [jobs]
  );

  const displayedOpenJobs = useMemo(() => {
    if (openJobFilter === 'semua') return openJobs;
    const matched = openJobs.filter((j) => activeFreelancer.keahlian.includes(j.kategori));
    return matched.length > 0 ? matched : openJobs;
  }, [openJobs, openJobFilter, activeFreelancer.keahlian]);

  const [selectedJobId, setSelectedJobId] = useState<string>(myJobs[0]?.id || '');
  const selectedJob: Job | undefined =
    filteredMyJobs.find((j) => j.id === selectedJobId) || filteredMyJobs[0] || myJobs[0];

  const [proposeDays, setProposeDays] = useState(5);
  const [proposeReason, setProposeReason] = useState('Ada jadwal praktikum dan UTS minggu ini');
  const [showProposeBox, setShowProposeBox] = useState(false);

  const [delivLink, setDelivLink] = useState('https://drive.google.com/drive/folders/hasil-karya-mahasiswa');
  const [delivFileName, setDelivFileName] = useState('');
  const [delivFileSize, setDelivFileSize] = useState('');
  const [delivNotes, setDelivNotes] = useState('');
  const [delivLate, setDelivLate] = useState(false);

  const [commentInput, setCommentInput] = useState('');
  const [showDispute, setShowDispute] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeEvidence, setDisputeEvidence] = useState('');
  const [disputeImage, setDisputeImage] = useState<string | undefined>(undefined);

  const [ktmNimInput, setKtmNimInput] = useState(activeFreelancer.ktmNim || '24083000103');
  const [ktmImageInput, setKtmImageInput] = useState(activeFreelancer.ktmImageUrl || 'sample-ktm');

  const [portTitle, setPortTitle] = useState('');
  const [portCategory, setPortCategory] = useState<GigCategory>('Konten Media Sosial');
  const [portDesc, setPortDesc] = useState('');
  const [portUrl, setPortUrl] = useState('https://www.canva.com');
  const [portCover, setPortCover] = useState('');

  const [withdrawAmount, setWithdrawAmount] = useState<number>(config.minPenarikan);
  const [withdrawMethod, setWithdrawMethod] = useState('GoPay');
  const [withdrawAccount, setWithdrawAccount] = useState(activeFreelancer.hp);
  const [withdrawName, setWithdrawName] = useState(activeFreelancer.nama);

  const [profileForm, setProfileForm] = useState({
    nama: activeFreelancer.nama,
    universitas: activeFreelancer.universitas,
    programStudi: activeFreelancer.programStudi,
    semester: activeFreelancer.semester,
    lokasi: activeFreelancer.lokasi,
    tarifMinimum: activeFreelancer.tarifMinimum,
    bio: activeFreelancer.bio,
  });

  useEffect(() => {
    setKtmNimInput(activeFreelancer.ktmNim || '');
    setKtmImageInput(activeFreelancer.ktmImageUrl || 'sample-ktm');
    setWithdrawAccount(activeFreelancer.hp);
    setWithdrawName(activeFreelancer.nama);
    setWithdrawAmount(
      activeFreelancer.saldoTersedia >= config.minPenarikan
        ? Math.min(activeFreelancer.saldoTersedia, config.minPenarikan)
        : config.minPenarikan
    );
    setShowProposeBox(false);
    setShowDispute(false);
    setProfileForm({
      nama: activeFreelancer.nama,
      universitas: activeFreelancer.universitas,
      programStudi: activeFreelancer.programStudi,
      semester: activeFreelancer.semester,
      lokasi: activeFreelancer.lokasi,
      tarifMinimum: activeFreelancer.tarifMinimum,
      bio: activeFreelancer.bio,
    });
  }, [activeFreelancer.id, config.minPenarikan]);

  const myPayouts = useMemo(
    () => payouts.filter((p) => p.freelancerId === activeFreelancer.id),
    [payouts, activeFreelancer.id]
  );

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Format foto profil harus PNG, JPG, atau WEBP.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto profil maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateFreelancerProfile(activeFreelancer.id, { avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleKtmFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Format foto KTM harus PNG, JPG, atau WEBP.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto KTM maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setKtmImageInput(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeliverableFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDelivFileName(file.name);
    const sizeKb = file.size / 1024;
    setDelivFileSize(sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(sizeKb))} KB`);
  };

  const handleDisputeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Format bukti gambar harus PNG, JPG, atau WEBP.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran bukti gambar maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDisputeImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleSkill = (skill: GigCategory) => {
    const exists = activeFreelancer.keahlian.includes(skill);
    if (exists && activeFreelancer.keahlian.length === 1) {
      showToast('Minimal pilih satu kategori keahlian.', 'error');
      return;
    }
    const nextSkills = exists
      ? activeFreelancer.keahlian.filter((s) => s !== skill)
      : [...activeFreelancer.keahlian, skill];
    updateFreelancerProfile(activeFreelancer.id, { keahlian: nextSkills });
  };

  const pendingOfferCount = myJobs.filter((j) => j.status === 'menunggu_konfirmasi').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Unified Workspace Header + Compact Freelancer Account Switcher */}
      <div className="bg-gradient-to-r from-[#131D35] to-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Active Freelancer Identity */}
          <div className="flex items-center gap-4 min-w-0">
            {activeFreelancer.avatarUrl ? (
              <img
                src={activeFreelancer.avatarUrl}
                alt={activeFreelancer.nama}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-sm font-bold text-emerald-300 shrink-0">
                {activeFreelancer.nama.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-semibold text-emerald-400">Workspace Mahasiswa</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${verMeta.colorClass}`}>
                  {verMeta.label}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white truncate">{activeFreelancer.nama}</h1>
              <p className="text-xs text-slate-400 truncate">
                NIM {activeFreelancer.ktmNim || '-'} · {activeFreelancer.programStudi} (Sem {activeFreelancer.semester}) ·{' '}
                {activeFreelancer.lokasi}
              </p>
            </div>
          </div>

          {/* Compact Controls: Availability Toggle + Clean Dropdown Switcher (Local View Only) */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Availability Status Toggle (Backlog #15) */}
            <button
              type="button"
              onClick={() =>
                updateFreelancerProfile(activeFreelancer.id, {
                  ketersediaan: activeFreelancer.ketersediaan === 'tersedia' ? 'sibuk' : 'tersedia',
                })
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                activeFreelancer.ketersediaan === 'tersedia'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                  : 'bg-[#0B1120] text-slate-300 border-slate-700 hover:border-slate-600'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {activeFreelancer.ketersediaan === 'tersedia' ? 'Status: Siap Terima Order' : 'Status: Sedang Sibuk'}
            </button>

            {/* Rebuilt Compact Account Switcher Popover */}
            <div ref={switcherRef} className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((prev) => !prev)}
                aria-expanded={switcherOpen}
                className="inline-flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1120] border border-slate-700 rounded-lg hover:border-blue-500/60 transition-colors whitespace-nowrap shrink-0"
              >
                {activeFreelancer.avatarUrl ? (
                  <img
                    src={activeFreelancer.avatarUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover border border-slate-600"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-emerald-600/30 text-emerald-300 flex items-center justify-center text-[10px] font-bold">
                    {activeFreelancer.nama.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span>Ganti Freelancer</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
              </button>

              {switcherOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-[#111827] border border-slate-700 rounded-xl shadow-2xl z-30 overflow-hidden">
                  <div className="px-3.5 py-2.5 border-b border-slate-800 bg-[#0B1120]">
                    <p className="text-xs font-semibold text-slate-200">Pilih Freelancer Ditampilkan</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Tidak mengubah akun login maupun Admin aktif.
                    </p>
                  </div>

                  <div className="p-1.5 space-y-1">
                    {freelancers.map((f) => {
                      const isSelected = f.id === activeFreelancer.id;
                      const fJobs = jobs.filter((j) => j.freelancerId === f.id).length;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setViewedFreelancerId(f.id);
                            setSelectedJobId('');
                            setSwitcherOpen(false);
                            showToast(`Menampilkan profil freelancer ${f.nama}.`, 'info');
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors ${
                            isSelected
                              ? 'bg-blue-600/20 border border-blue-500/40 text-white'
                              : 'hover:bg-[#1A243B] border border-transparent text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {f.avatarUrl ? (
                              <img
                                src={f.avatarUrl}
                                alt={f.nama}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
                                {f.nama.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{f.nama}</p>
                              <p className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                                NIM {f.ktmNim || '-'} · {fJobs} proyek
                              </p>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-blue-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-2 border-t border-slate-800 bg-[#0B1120]">
                    <button
                      type="button"
                      onClick={() => {
                        setSwitcherOpen(false);
                        onOpenAuth();
                      }}
                      className="w-full py-2 px-3 text-xs font-semibold text-blue-400 hover:text-blue-300 hover:bg-[#111827] rounded-lg text-center transition-colors"
                    >
                      Ganti Akun lewat Masuk
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs Strip */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#0B1120] border border-slate-800 rounded-xl overflow-x-auto">
            {[
              { id: 'pekerjaan', label: `Tawaran & Proyek (${myJobs.length})` },
              { id: 'terbuka', label: `Pekerjaan Terbuka (${openJobs.length})` },
              { id: 'profil', label: 'KTM, Profil & Portofolio' },
              { id: 'saldo', label: 'Saldo & Pencairan' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            {pendingOfferCount > 0 && (
              <span className="text-amber-300 font-semibold">
                {pendingOfferCount} tawaran menunggu konfirmasi jadwal
              </span>
            )}
            <span className="hidden md:inline">
              Komisi platform {config.komisiPersen}%
            </span>
          </div>
        </div>
      </div>

      {/* 4-Column Quick Student Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Saldo Siap Cair</p>
          <p className="text-xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {formatRupiah(activeFreelancer.saldoTersedia)}
          </p>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Total Penghasilan Bersih</p>
          <p className="text-xl font-bold font-mono tabular-nums text-white mt-1">
            {formatRupiah(activeFreelancer.totalPenghasilan)}
          </p>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Reputasi & Proyek</p>
          <p className="text-xl font-bold font-mono tabular-nums text-white mt-1">
            ★ {activeFreelancer.pekerjaanSelesai > 0 ? activeFreelancer.ratingRataRata.toFixed(1) : 'Baru'} ·{' '}
            {activeFreelancer.pekerjaanSelesai} selesai
          </p>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Tarif Minimum</p>
          <p className="text-xl font-bold font-mono tabular-nums text-blue-400 mt-1">
            {formatRupiah(activeFreelancer.tarifMinimum)}
          </p>
        </div>
      </div>

      {/* Verification Warning Banner (US #2) */}
      {activeFreelancer.statusVerifikasi !== 'terverifikasi' && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 text-xs text-amber-200">
            <p className="font-bold text-sm text-amber-300">
              {activeFreelancer.statusVerifikasi === 'menunggu'
                ? 'KTM Anda sedang dalam antrean pemeriksaan Admin (maks. 1×24 jam).'
                : activeFreelancer.statusVerifikasi === 'ditolak'
                ? `Verifikasi KTM ditolak: ${activeFreelancer.alasanPenolakanKtm}`
                : 'Unggah foto KTM aktif untuk mendapatkan lencana Mahasiswa Terverifikasi.'}
            </p>
            <p>Hanya mahasiswa terverifikasi yang muncul di rekomendasi UMKM dan dapat menerima tawaran atau mengambil pekerjaan terbuka.</p>
          </div>
          <button
            type="button"
            onClick={() => setTab('profil')}
            className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 whitespace-nowrap shrink-0"
          >
            Buka Verifikasi KTM
          </button>
        </div>
      )}

      {/* TAB 1: Tawaran & Pekerjaan Aktif (US #7, #8, #9, #10, #13) */}
      {tab === 'pekerjaan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Job Queue + Filter */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-xl">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'tawaran', label: 'Tawaran' },
                { id: 'berjalan', label: 'Berjalan' },
                { id: 'selesai', label: 'Selesai' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setJobFilter(f.id as typeof jobFilter)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    jobFilter === f.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredMyJobs.length === 0 ? (
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-white">
                  {myJobs.length === 0 ? 'Belum ada tawaran pekerjaan' : 'Tidak ada proyek pada filter ini'}
                </p>
                <p className="text-xs text-slate-400">
                  Jelajahi pekerjaan terbuka dari UMKM yang sesuai dengan keahlian Anda.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('terbuka')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                >
                  Jelajah Pekerjaan Terbuka
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredMyJobs.map((job) => {
                  const meta = getJobStatusMeta(job.status);
                  const netEst = Math.round(job.budget * (1 - job.persentaseKomisi / 100));
                  return (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => setSelectedJobId(job.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        selectedJob?.id === job.id
                          ? 'bg-[#17223B] border-blue-500'
                          : 'bg-[#111827] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400 truncate">{job.klienUsaha}</span>
                        <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold shrink-0 ${meta.colorClass}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-white mt-1.5 line-clamp-1">
                        {job.brief.judulRingkas}
                      </p>
                      <div className="flex items-center justify-between text-xs mt-2 tabular-nums">
                        <span className="font-mono font-semibold text-emerald-300">
                          Net {formatRupiah(netEst)}
                        </span>
                        <span className="text-slate-400">Tenggat {job.tenggatTanggal}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Job Workspace */}
          <div className="lg:col-span-8">
            {selectedJob ? (
              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
                {/* Job Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">
                      Klien: {selectedJob.klienNama} ({selectedJob.klienUsaha}) · {selectedJob.kategori} · {selectedJob.lokasi}
                    </p>
                    <h2 className="text-xl font-bold text-white">{selectedJob.brief.judulRingkas}</h2>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded border text-xs font-semibold shrink-0 ${
                      getJobStatusMeta(selectedJob.status).colorClass
                    }`}
                  >
                    {getJobStatusMeta(selectedJob.status).label}
                  </span>
                </div>

                {/* 5-Stage Visual Workflow Progress */}
                <div className="grid grid-cols-5 gap-2">
                  {['01. Tawaran', '02. Escrow', '03. Kerjakan', '04. Review', '05. Selesai'].map((stepName, idx) => {
                    const currentStage = getFreelancerStageIndex(selectedJob.status);
                    const done = idx + 1 <= currentStage;
                    return (
                      <div
                        key={stepName}
                        className={`p-2 rounded-lg border text-center text-[11px] font-semibold ${
                          done
                            ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                            : 'bg-[#0B1120] border-slate-800 text-slate-500'
                        }`}
                      >
                        {stepName}
                      </div>
                    );
                  })}
                </div>

                {/* Financial Transparency Summary (Gross vs Net after Commission) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#0B1120] border border-slate-800 rounded-xl text-xs">
                  <div>
                    <p className="text-slate-400">Nilai Proyek (Klien)</p>
                    <p className="text-sm font-bold font-mono tabular-nums text-white mt-0.5">
                      {formatRupiah(selectedJob.budget)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Komisi Platform ({selectedJob.persentaseKomisi}%)</p>
                    <p className="text-sm font-bold font-mono tabular-nums text-slate-300 mt-0.5">
                      - {formatRupiah(Math.round((selectedJob.budget * selectedJob.persentaseKomisi) / 100))}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Estimasi Penghasilan Bersih</p>
                    <p className="text-sm font-bold font-mono tabular-nums text-emerald-400 mt-0.5">
                      {formatRupiah(selectedJob.budget - Math.round((selectedJob.budget * selectedJob.persentaseKomisi) / 100))}
                    </p>
                  </div>
                </div>

                {/* Approved Brief & Materials */}
                <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-2.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-200">Brief Pekerjaan Terstruktur</span>
                    <span className="text-slate-400 tabular-nums">
                      Tenggat {selectedJob.tenggatTanggal} ({selectedJob.brief.tenggatHari} hari) · Revisi{' '}
                      {selectedJob.revisiTerpakai}/{selectedJob.brief.jumlahRevisi}×
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{selectedJob.brief.hasilAkhir}</p>
                  {selectedJob.brief.bahanDariKlien.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                      <strong className="text-slate-200">Bahan dari UMKM:</strong>{' '}
                      {selectedJob.brief.bahanDariKlien.join(' · ')}
                    </div>
                  )}
                </div>

                {/* US #7: Offer Confirmation & 1x Kuliah Schedule Deadline Proposal */}
                {selectedJob.status === 'menunggu_konfirmasi' && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl space-y-4">
                    <div>
                      <p className="text-sm font-bold text-white">Tawaran Baru dari {selectedJob.klienUsaha}</p>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Nilai proyek {formatRupiah(selectedJob.budget)} · Tenggat {selectedJob.brief.tenggatHari} hari.
                        Konfirmasi atau ajukan 1× perubahan tenggat agar tidak bentrok jadwal kuliah Anda.
                      </p>
                    </div>

                    {selectedJob.sudahAjukanUbahTenggat ? (
                      <div className="p-3 bg-[#0B1120] border border-amber-500/30 rounded-lg text-xs text-amber-300">
                        Usulan tenggat baru (<strong>{selectedJob.tenggatUsulanHari} hari</strong>) telah dikirim.
                        Menunggu persetujuan klien.
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => respondToOffer(selectedJob.id, 'terima')}
                            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                          >
                            Terima Tawaran
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowProposeBox((v) => !v)}
                            className="px-4 py-2 text-xs font-semibold text-blue-300 bg-[#0B1120] border border-blue-500/40 rounded-lg hover:bg-blue-500/15"
                          >
                            Usulkan Ubah Tenggat (1×)
                          </button>
                          <button
                            type="button"
                            onClick={() => respondToOffer(selectedJob.id, 'tolak')}
                            className="px-4 py-2 text-xs font-semibold text-red-300 bg-[#0B1120] border border-red-500/30 rounded-lg hover:bg-red-500/15"
                          >
                            Tolak Tawaran
                          </button>
                        </div>

                        {showProposeBox && (
                          <div className="p-3.5 bg-[#0B1120] border border-slate-700 rounded-xl space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                  Usulan Tenggat (Hari)
                                </label>
                                <input
                                  type="number"
                                  min={2}
                                  max={14}
                                  value={proposeDays}
                                  onChange={(e) => setProposeDays(Number(e.target.value) || 4)}
                                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-[#111827] text-white border border-slate-700 rounded-lg"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                  Alasan Jadwal Kuliah
                                </label>
                                <input
                                  type="text"
                                  value={proposeReason}
                                  onChange={(e) => setProposeReason(e.target.value)}
                                  className="w-full px-2.5 py-1.5 text-sm bg-[#111827] text-white border border-slate-700 rounded-lg"
                                />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                respondToOffer(selectedJob.id, 'usul_tenggat', proposeDays, proposeReason);
                                setShowProposeBox(false);
                              }}
                              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                            >
                              Kirim Usulan Tenggat ke Klien
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* US #8: Waiting Escrow Payment Safety Rule */}
                {selectedJob.status === 'menunggu_pembayaran' && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-3 text-xs text-amber-200">
                    <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-amber-300">Jangan mulai mengerjakan sebelum dana masuk Escrow.</p>
                      <p>
                        Saat ini UMKM sedang menyelesaikan pembayaran ke rekening Escrow GigKampus. Pengerjaan baru aman
                        dimulai setelah status berubah menjadi <strong>Sedang Dikerjakan</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {/* US #9: Active Work & Deliverable Submission */}
                {(selectedJob.status === 'dikerjakan' || selectedJob.status === 'revisi') && (
                  <div className="p-5 bg-[#0B1120] border border-slate-800 rounded-xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {selectedJob.status === 'revisi'
                            ? `Kirim Hasil Perbaikan Revisi (${selectedJob.revisiTerpakai}/${selectedJob.brief.jumlahRevisi})`
                            : 'Kirim Hasil Pekerjaan'}
                        </h3>
                        <p className="text-xs text-emerald-400 mt-0.5 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          Dana {formatRupiah(selectedJob.danaDitahan)} ditahan aman di Escrow GigKampus
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowDispute((v) => !v)}
                        className="text-xs font-semibold text-red-300 hover:underline"
                      >
                        Laporkan Masalah
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Tautan Hasil (Google Drive / Canva / Figma)
                        </label>
                        <input
                          type="url"
                          value={delivLink}
                          onChange={(e) => setDelivLink(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="w-full px-3 py-2 text-sm bg-[#111827] text-white border border-slate-700 rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Lampiran File (Opsional)
                          </label>
                          <input
                            type="file"
                            onChange={handleDeliverableFilePick}
                            className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1A243B] file:text-slate-200 hover:file:bg-[#23304E]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Nama File Lampiran
                          </label>
                          <input
                            type="text"
                            value={delivFileName}
                            onChange={(e) => setDelivFileName(e.target.value)}
                            placeholder="Contoh: Desain-Menu-Final.zip"
                            className="w-full px-3 py-2 text-sm bg-[#111827] text-white border border-slate-700 rounded-lg"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Catatan Pengiriman untuk Klien
                        </label>
                        <textarea
                          rows={2}
                          value={delivNotes}
                          onChange={(e) => setDelivNotes(e.target.value)}
                          placeholder="Jelaskan isi file dan cara mengakses hasil..."
                          className="w-full p-2.5 text-sm bg-[#111827] text-white border border-slate-700 rounded-lg"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={delivLate}
                            onChange={(e) => setDelivLate(e.target.checked)}
                            className="rounded border-slate-600 bg-[#111827]"
                          />
                          Tandai sebagai pengiriman terlambat (simulasi lewat tenggat)
                        </label>

                        <button
                          type="button"
                          disabled={!delivNotes.trim() || (!isSafeHttpUrl(delivLink) && !delivFileName.trim())}
                          onClick={() => {
                            submitDeliverable(selectedJob.id, {
                              tautan: delivLink,
                              namaFile: delivFileName || undefined,
                              ukuranFile: delivFileName ? delivFileSize || '4.6 MB' : undefined,
                              catatan: delivNotes,
                              terlambat: delivLate,
                            });
                            setDelivNotes('');
                            setDelivFileName('');
                            setDelivFileSize('');
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Kirim Hasil ke Klien
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* US #10: Auto-Approve 3x24 Hours Guarantee Notice */}
                {selectedJob.status === 'menunggu_review' && (
                  <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-xs text-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span>
                      Hasil telah dikirim. Jika klien tidak merespons dalam <strong>3×24 jam setelah pengingat</strong>,
                      sistem akan menyetujui hasil otomatis dan meneruskan dana ke saldo Anda.
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDispute((v) => !v)}
                      className="text-red-300 font-semibold hover:underline shrink-0 self-start sm:self-auto"
                    >
                      Laporkan Masalah
                    </button>
                  </div>
                )}

                {/* US #13: Dispute Submission Form */}
                {showDispute && selectedJob.status !== 'sengketa' && selectedJob.status !== 'selesai' && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-300">
                      <AlertTriangle className="w-4 h-4" />
                      Laporkan Masalah ke Admin (Mediasi Escrow)
                    </div>
                    <input
                      type="text"
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Alasan laporan (mis. klien meminta pekerjaan di luar brief yang disepakati)"
                      className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-red-500/40 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={disputeEvidence}
                      onChange={(e) => setDisputeEvidence(e.target.value)}
                      placeholder="Kronologi & bukti pendukung..."
                      className="w-full p-2.5 text-sm bg-[#0B1120] text-white border border-red-500/40 rounded-lg"
                    />
                    <div>
                      <label className="block text-[11px] font-semibold text-red-200 mb-1">
                        Bukti Gambar / Tangkapan Layar (Opsional, maks. 2 MB)
                      </label>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleDisputeImageUpload}
                        className="block w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1A243B] file:text-slate-200"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!disputeReason.trim()}
                        onClick={() => {
                          reportDispute(selectedJob.id, disputeReason, disputeEvidence, disputeImage, {
                            id: activeFreelancer.id,
                            nama: activeFreelancer.nama,
                            peran: 'freelancer',
                          });
                          setShowDispute(false);
                          setDisputeReason('');
                          setDisputeEvidence('');
                          setDisputeImage(undefined);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-500 disabled:opacity-50"
                      >
                        Kirim Laporan Masalah
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDispute(false)}
                        className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                {/* Active Dispute Status / Resolution Card */}
                {selectedJob.sengketa && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-red-300">
                        Status Sengketa: {selectedJob.sengketa.status === 'terbuka' ? 'Dalam Mediasi Admin' : 'Sudah Diputuskan'}
                      </span>
                      <span className="text-slate-400">{selectedJob.sengketa.waktuLapor}</span>
                    </div>
                    <p className="text-slate-200">
                      <strong>Pelapor ({selectedJob.sengketa.pelaporNama}):</strong> {selectedJob.sengketa.alasan}
                    </p>
                    {selectedJob.sengketa.buktiTeks && (
                      <p className="text-slate-300">{selectedJob.sengketa.buktiTeks}</p>
                    )}
                    {selectedJob.sengketa.keputusanAdmin && (
                      <div className="pt-2 border-t border-red-500/30 text-emerald-300">
                        <strong>Putusan Admin:</strong> {selectedJob.sengketa.keputusanAdmin.persenFreelancer}% ke
                        Freelancer · {selectedJob.sengketa.keputusanAdmin.alasanKeputusan}
                      </div>
                    )}
                  </div>
                )}

                {/* Submitted Deliverables History (US #9) */}
                {selectedJob.hasilKarya.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-blue-400" />
                      Riwayat Pengiriman Hasil ({selectedJob.hasilKarya.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedJob.hasilKarya.map((item, idx) => (
                        <div key={idx} className="p-3.5 bg-[#0B1120] border border-slate-800 rounded-xl text-xs space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-white">
                              Versi #{selectedJob.hasilKarya.length - idx} · {item.waktuKirim}
                            </span>
                            <span
                              className={`font-semibold ${
                                item.terlambat ? 'text-amber-400' : 'text-emerald-400'
                              }`}
                            >
                              {item.terlambat ? 'Terlambat dari tenggat' : 'Tepat Waktu'}
                            </span>
                          </div>
                          {item.namaFile && (
                            <p className="text-slate-300 font-mono">
                              Lampiran: {item.namaFile} {item.ukuranFile ? `(${item.ukuranFile})` : ''}
                            </p>
                          )}
                          <p className="text-slate-300">{item.catatan}</p>
                          {isSafeHttpUrl(item.tautan) && (
                            <a
                              href={item.tautan}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-400 font-semibold hover:underline"
                            >
                              Buka Tautan Hasil <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Completed Summary & Review Earned */}
                {selectedJob.status === 'selesai' && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-1.5 text-xs">
                    <p className="font-bold text-emerald-300">
                      Proyek Selesai · Saldo bersih telah masuk ke dompet GigKampus Anda
                    </p>
                    {selectedJob.ratingDiberikan ? (
                      <p className="text-slate-200">
                        Rating klien: <strong className="text-amber-400">★ {selectedJob.ratingDiberikan}/5</strong> — "
                        {selectedJob.ulasanDiberikan}"
                      </p>
                    ) : (
                      <p className="text-slate-400">Menunggu klien memberikan ulasan portofolio.</p>
                    )}
                  </div>
                )}

                {/* Job Comments (Replaces Real-Time Chat per PRD) */}
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white">
                    Komentar Pekerjaan ({selectedJob.komentar.length})
                  </h3>
                  {selectedJob.komentar.length === 0 ? (
                    <p className="text-xs text-slate-400">Belum ada komentar. Mulai sapa klien atau tanyakan detail bahan.</p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {selectedJob.komentar.map((c) => (
                        <div key={c.id} className="p-3 bg-[#0B1120] border border-slate-800 rounded-lg text-xs">
                          <div className="flex justify-between text-slate-400 mb-1">
                            <span className="font-semibold text-white">
                              {c.pengirimNama}{' '}
                              <span className="font-normal text-slate-400">
                                ({c.pengirimPeran === 'klien' ? 'UMKM' : c.pengirimPeran === 'admin' ? 'Admin' : 'Mahasiswa'})
                              </span>
                            </span>
                            <span>{c.waktu}</span>
                          </div>
                          <p className="text-sm text-slate-300">{c.isi}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!commentInput.trim()) return;
                      addJobComment(selectedJob.id, commentInput, {
                        id: activeFreelancer.id,
                        nama: activeFreelancer.nama,
                        peran: 'freelancer',
                      });
                      setCommentInput('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Tulis kabar progres atau tanya bahan ke klien..."
                      className="flex-1 px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                    <button
                      type="submit"
                      disabled={!commentInput.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-400">
                Pilih proyek di sebelah kiri atau ambil pekerjaan baru di tab Pekerjaan Terbuka.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Jelajah Pekerjaan Terbuka (Backlog #16) */}
      {tab === 'terbuka' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Pekerjaan Terbuka dari UMKM</h2>
              <p className="text-xs text-slate-400">
                Mahasiswa terverifikasi KTM dapat mengambil pekerjaan terbuka langsung tanpa menunggu undangan.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setOpenJobFilter('cocok')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  openJobFilter === 'cocok' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sesuai Keahlian ({openJobs.filter((j) => activeFreelancer.keahlian.includes(j.kategori)).length})
              </button>
              <button
                type="button"
                onClick={() => setOpenJobFilter('semua')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  openJobFilter === 'semua' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Semua ({openJobs.length})
              </button>
            </div>
          </div>

          {displayedOpenJobs.length === 0 ? (
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
              Saat ini belum ada pekerjaan terbuka baru dari UMKM.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedOpenJobs.map((job) => {
                const isSkillMatch = activeFreelancer.keahlian.includes(job.kategori);
                const netEst = Math.round(job.budget * (1 - job.persentaseKomisi / 100));
                return (
                  <div
                    key={job.id}
                    className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <span>
                          {job.kategori} · {job.lokasi}
                          {isSkillMatch && <span className="text-emerald-400 font-semibold"> · Cocok Keahlian</span>}
                        </span>
                        <span className="font-mono font-bold text-blue-400 tabular-nums shrink-0">
                          {formatRupiah(job.budget)}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white">{job.brief.judulRingkas}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{job.brief.hasilAkhir}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 pt-1">
                        <span>Klien: {job.klienUsaha}</span>
                        <span aria-hidden="true">·</span>
                        <span>Tenggat {job.brief.tenggatHari} hari</span>
                        <span aria-hidden="true">·</span>
                        <span>Maks {job.brief.jumlahRevisi}× revisi</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-emerald-300 tabular-nums">
                          Net {formatRupiah(netEst)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={activeFreelancer.statusVerifikasi !== 'terverifikasi'}
                      onClick={() => {
                        applyToOpenJob(job.id, activeFreelancer.id);
                        setSelectedJobId(job.id);
                        setTab('pekerjaan');
                      }}
                      className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {activeFreelancer.statusVerifikasi === 'terverifikasi'
                        ? 'Ambil Pekerjaan Ini'
                        : 'Harus Verifikasi KTM Terlebih Dahulu'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Verifikasi KTM, Profil Publik, Portofolio & Ulasan Klien (US #2, #3, #12) */}
      {tab === 'profil' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Private KTM Verification (#2) */}
          <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Verifikasi KTM Aktif</h2>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Foto KTM bersifat privat—hanya dapat dilihat oleh Admin untuk pemeriksaan (maks. 1×24 jam) dan tidak
              pernah ditampilkan di profil publik UMKM.
            </p>

            <KtmCardPreview
              nama={activeFreelancer.nama}
              nim={ktmNimInput}
              universitas={activeFreelancer.universitas}
              programStudi={activeFreelancer.programStudi}
              ktmImageUrl={ktmImageInput}
            />

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">NIM Mahasiswa</label>
                <input
                  type="text"
                  value={ktmNimInput}
                  onChange={(e) => setKtmNimInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Unggah Foto KTM (PNG / JPG maks. 2 MB)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleKtmFileUpload}
                  className="block w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1A243B] file:text-slate-200 hover:file:bg-[#23304E]"
                />
              </div>
              <button
                type="button"
                disabled={!ktmNimInput.trim()}
                onClick={() => submitKtmVerification(activeFreelancer.id, ktmNimInput.trim(), ktmImageInput)}
                className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
              >
                Kirim KTM untuk Verifikasi Admin
              </button>
            </div>
          </div>

          {/* Right Column: Public Profile, Portfolio (1-10) & Client Reviews (#12) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-white">Profil & Keahlian Publik</h2>
                <p className="text-xs text-slate-400">
                  Ditampilkan ke UMKM saat memilih rekomendasi mahasiswa (minimal 1 kategori keahlian).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 p-3.5 bg-[#0B1120] border border-slate-800 rounded-xl">
                {activeFreelancer.avatarUrl ? (
                  <img
                    src={activeFreelancer.avatarUrl}
                    alt={activeFreelancer.nama}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-sm font-bold text-emerald-300 shrink-0">
                    {activeFreelancer.nama.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-[200px] space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    Ganti Foto Profil (PNG / JPG maks. 2 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarFileUpload}
                    className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1A243B] file:text-slate-200 hover:file:bg-[#23304E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Tampilan</label>
                  <input
                    type="text"
                    value={profileForm.nama}
                    onChange={(e) => setProfileForm({ ...profileForm, nama: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Program Studi</label>
                  <input
                    type="text"
                    value={profileForm.programStudi}
                    onChange={(e) => setProfileForm({ ...profileForm, programStudi: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={profileForm.semester}
                    onChange={(e) => setProfileForm({ ...profileForm, semester: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Lokasi</label>
                  <input
                    type="text"
                    value={profileForm.lokasi}
                    onChange={(e) => setProfileForm({ ...profileForm, lokasi: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Tarif Minimum (Rp)</label>
                  <input
                    type="number"
                    step={5000}
                    min={config.budgetMin}
                    value={profileForm.tarifMinimum}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        tarifMinimum: Number(e.target.value) || 50000,
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Bio Singkat</label>
                <textarea
                  rows={2}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full p-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!profileForm.nama.trim()}
                  onClick={() =>
                    updateFreelancerProfile(activeFreelancer.id, {
                      nama: profileForm.nama.trim(),
                      programStudi: profileForm.programStudi.trim() || activeFreelancer.programStudi,
                      semester: profileForm.semester,
                      lokasi: profileForm.lokasi.trim() || activeFreelancer.lokasi,
                      tarifMinimum: profileForm.tarifMinimum,
                      bio: profileForm.bio.trim(),
                    })
                  }
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 disabled:opacity-50"
                >
                  Simpan Perubahan Profil
                </button>
              </div>

              <div className="pt-3 border-t border-slate-800">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Kategori Keahlian (minimal 1)
                </label>
                <div className="flex flex-wrap gap-2">
                  {GIG_CATEGORIES.map((cat) => {
                    const active = activeFreelancer.keahlian.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleToggleSkill(cat)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-[#0B1120] text-slate-300 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Portfolio Gallery (1-10 Items) */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Portofolio Karya ({activeFreelancer.portofolio.length}/10)
                </h2>
                <Briefcase className="w-4 h-4 text-slate-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeFreelancer.portofolio.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#0B1120] border border-slate-800 rounded-xl overflow-hidden flex flex-col"
                  >
                    {item.gambarUrl ? (
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={item.gambarUrl}
                          alt={item.judul}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3 flex items-end justify-between gap-2">
                          <p className="text-xs text-blue-300 font-medium">{item.kategori}</p>
                          <button
                            type="button"
                            onClick={() => removePortfolioItem(activeFreelancer.id, item.id)}
                            className="p-1.5 text-slate-200 hover:text-red-400 bg-black/40 rounded-lg"
                            aria-label="Hapus karya"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="h-24 p-3 flex items-start justify-between text-white"
                        style={{
                          background: `linear-gradient(135deg, ${item.warnaAksen}, #090E1A)`,
                        }}
                      >
                        <p className="text-xs font-medium opacity-90">{item.kategori}</p>
                        <button
                          type="button"
                          onClick={() => removePortfolioItem(activeFreelancer.id, item.id)}
                          className="p-1 text-white/70 hover:text-red-300"
                          aria-label="Hapus karya"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-white">{item.judul}</p>
                        <p className="text-xs text-slate-400">{item.deskripsi}</p>
                      </div>
                      {isSafeHttpUrl(item.tautan) && (
                        <a
                          href={item.tautan}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline pt-1"
                        >
                          Lihat Tautan <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {activeFreelancer.portofolio.length < 10 && (
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <p className="text-xs font-bold text-slate-200">Tambah Contoh Karya (Maksimal 10)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={portTitle}
                      onChange={(e) => setPortTitle(e.target.value)}
                      placeholder="Judul karya (mis. Desain Banner Bakso)"
                      className="px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                    <select
                      value={portCategory}
                      onChange={(e) => setPortCategory(e.target.value as GigCategory)}
                      className="px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    >
                      {GIG_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={portDesc}
                    onChange={(e) => setPortDesc(e.target.value)}
                    placeholder="Deskripsi singkat hasil atau alat (mis. Canva, 1080x1080px)"
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={portCover}
                      onChange={(e) => setPortCover(e.target.value)}
                      className="px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    >
                      {SAMPLE_PORTFOLIO_COVERS.map((cov) => (
                        <option key={cov.label} value={cov.url}>
                          Sampul: {cov.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="url"
                      value={portUrl}
                      onChange={(e) => setPortUrl(e.target.value)}
                      placeholder="https://..."
                      className="px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!portTitle.trim() || !portDesc.trim()}
                      onClick={() => {
                        addPortfolioItem(activeFreelancer.id, {
                          judul: portTitle.trim(),
                          kategori: portCategory,
                          deskripsi: portDesc.trim(),
                          tautan: portUrl,
                          gambarUrl: portCover || undefined,
                          warnaAksen: '#1D4ED8',
                        });
                        setPortTitle('');
                        setPortDesc('');
                        setPortCover('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Karya
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Client Ratings & Reviews (US #12) */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-white">Rating & Ulasan Klien</h2>
                  <p className="text-xs text-slate-400">
                    Ulasan otomatis masuk ke portofolio publik setelah proyek disetujui UMKM.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-sm font-bold text-amber-400 font-mono tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {activeFreelancer.pekerjaanSelesai > 0 ? activeFreelancer.ratingRataRata.toFixed(1) : 'Baru'}
                </div>
              </div>

              {activeFreelancer.ulasan.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada ulasan dari klien UMKM.</p>
              ) : (
                <div className="space-y-3">
                  {activeFreelancer.ulasan.map((rev) => (
                    <div key={rev.id} className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-white">
                          {rev.klienNama} · <span className="font-normal text-slate-400">{rev.klienUsaha}</span>
                        </span>
                        <span className="text-amber-400 font-mono font-semibold tabular-nums">
                          ★ {rev.rating.toFixed(1)} · <span className="text-slate-400 font-sans font-normal">{rev.tanggal}</span>
                        </span>
                      </div>
                      <p className="text-xs text-blue-400">{rev.jobJudul}</p>
                      <p className="text-sm text-slate-300 leading-relaxed">"{rev.ulasan}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Saldo & Pencairan Dana (US #11) */}
      {tab === 'saldo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-gradient-to-br from-[#16233E] to-[#111827] border border-slate-700 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-300">Saldo Siap Cair (Setelah Komisi {config.komisiPersen}%)</p>
                <Wallet className="w-5 h-5 text-emerald-400" />
              </div>
              <p className="text-3xl font-bold font-mono tabular-nums text-white">
                {formatRupiah(activeFreelancer.saldoTersedia)}
              </p>
              <div className="pt-3 border-t border-slate-700 flex justify-between text-xs text-slate-300">
                <span>Total Penghasilan Bersih</span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  {formatRupiah(activeFreelancer.totalPenghasilan)}
                </span>
              </div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Ajukan Pencairan Dana</h2>
              <p className="text-xs text-slate-400">
                Minimum penarikan:{' '}
                <strong className="font-mono text-slate-200">{formatRupiah(config.minPenarikan)}</strong>. Pada tahap MVP,
                Admin memproses transfer ke e-wallet atau rekening Anda secara manual.
              </p>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300">Nominal Penarikan (Rp)</label>
                    <div className="flex gap-1.5">
                      {[
                        { label: 'Min', val: config.minPenarikan },
                        { label: '50%', val: Math.floor(activeFreelancer.saldoTersedia / 2) },
                        { label: 'Semua', val: activeFreelancer.saldoTersedia },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          disabled={preset.val < config.minPenarikan}
                          onClick={() => setWithdrawAmount(preset.val)}
                          className="px-2 py-0.5 text-[11px] font-semibold bg-[#0B1120] text-slate-300 border border-slate-700 rounded hover:border-blue-500 disabled:opacity-40"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="number"
                    step={10000}
                    min={config.minPenarikan}
                    max={activeFreelancer.saldoTersedia}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Tujuan</label>
                    <select
                      value={withdrawMethod}
                      onChange={(e) => setWithdrawMethod(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    >
                      {['GoPay', 'OVO', 'Dana', 'ShopeePay', 'BCA', 'BRI', 'Mandiri'].map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Nomor HP / Rekening</label>
                    <input
                      type="text"
                      value={withdrawAccount}
                      onChange={(e) => setWithdrawAccount(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Pemilik Akun</label>
                  <input
                    type="text"
                    value={withdrawName}
                    onChange={(e) => setWithdrawName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  disabled={activeFreelancer.saldoTersedia < config.minPenarikan || !withdrawAccount.trim() || !withdrawName.trim()}
                  onClick={() =>
                    requestPayout(activeFreelancer.id, {
                      nominal: withdrawAmount,
                      metode: withdrawMethod,
                      tujuanNomor: withdrawAccount.trim(),
                      atasNama: withdrawName.trim(),
                    })
                  }
                  className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 disabled:opacity-50"
                >
                  Ajukan Pencairan
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Riwayat Pencairan Dana</h2>
            {myPayouts.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada riwayat penarikan dana.</p>
            ) : (
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold text-slate-300">
                    <tr>
                      <th className="py-3 px-3">Tanggal</th>
                      <th className="py-3 px-3">Tujuan</th>
                      <th className="py-3 px-3 text-right">Nominal</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {myPayouts.map((p) => {
                      const meta = getPayoutStatusMeta(p.status);
                      return (
                        <tr key={p.id}>
                          <td className="py-3 px-3 text-xs text-slate-400">{p.waktuAjukan}</td>
                          <td className="py-3 px-3 text-xs">
                            <span className="font-semibold text-white">{p.metode}</span> ·{' '}
                            <span className="font-mono tabular-nums text-slate-300">{p.tujuanNomor}</span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-white">
                            {formatRupiah(p.nominal)}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${meta.colorClass}`}>
                              {meta.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
