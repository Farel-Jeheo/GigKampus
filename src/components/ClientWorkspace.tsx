import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Star,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Send,
  ExternalLink,
  Clock,
  FileEdit,
  Wallet,
} from 'lucide-react';
import { useGigKampus } from '../context/GigKampusContext';
import { GIG_CATEGORIES } from '../data/seedData';
import { FreelancerProfile, GigCategory, Job, JobStatus, StructuredBrief } from '../types/gigkampus';
import {
  formatRupiah,
  getJobStatusMeta,
  isSafeHttpUrl,
  rankRecommendedFreelancers,
} from '../utils/formatters';
import { PortfolioModal } from './PortfolioModal';

const QUICK_PROMPTS: { label: string; kategori: GigCategory; budget: number; text: string }[] = [
  {
    label: '5 Konten IG Kedai Kopi',
    kategori: 'Konten Media Sosial',
    budget: 250000,
    text: 'Saya butuh 5 konten Instagram untuk kedai kopi beserta caption promosi menu baru kopi susu gula aren.',
  },
  {
    label: 'Poster Promo Menu Pagi',
    kategori: 'Desain Poster',
    budget: 120000,
    text: 'Butuh poster promo paket sarapan pagi kopi dan roti bakar Rp22.000 untuk cetak kasir dan WhatsApp Story.',
  },
  {
    label: 'Foto 6 Menu GoFood',
    kategori: 'Foto Produk',
    budget: 300000,
    text: 'Butuh foto 6 paket menu makanan warung yang cerah dan menggugah selera untuk dipasang di GoFood dan GrabFood.',
  },
];

const getJobStageIndex = (status: JobStatus): number => {
  switch (status) {
    case 'draf':
    case 'terbuka':
      return 1;
    case 'menunggu_konfirmasi':
      return 2;
    case 'menunggu_pembayaran':
      return 3;
    case 'dikerjakan':
    case 'revisi':
      return 4;
    case 'menunggu_review':
    case 'sengketa':
      return 5;
    case 'selesai':
      return 6;
    default:
      return 1;
  }
};

export const ClientWorkspace: React.FC<{ onOpenAuth: () => void }> = ({ onOpenAuth }) => {
  const {
    session,
    clients,
    freelancers,
    jobs,
    config,
    switchDemoUser,
    createJob,
    updateJobBrief,
    sendOfferToFreelancer,
    cancelOfferAndReopen,
    respondDeadlineProposal,
    payEscrow,
    cancelExpiredEscrow,
    requestRevision,
    approveJob,
    submitReview,
    addJobComment,
    reportDispute,
    showToast,
  } = useGigKampus();

  const activeClient =
    session?.role === 'klien'
      ? clients.find((c) => c.id === session.userId) || clients[0]
      : clients[0];

  const isClientSession = session?.role === 'klien';
  const [activeTab, setActiveTab] = useState<'buat' | 'kelola'>('buat');
  const [jobFilter, setJobFilter] = useState<'semua' | 'aksi' | 'berjalan' | 'selesai'>('semua');

  // Form Posting Kebutuhan (US #4)
  const [kebutuhan, setKebutuhan] = useState(QUICK_PROMPTS[0].text);
  const [kategori, setKategori] = useState<GigCategory>('Konten Media Sosial');
  const [budget, setBudget] = useState<number>(200000);
  const [lokasi, setLokasi] = useState<string>(activeClient.lokasi);

  // Brief AI / Manual state (US #5)
  const [draftBrief, setDraftBrief] = useState<StructuredBrief | null>(null);
  const [bahanText, setBahanText] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Selected job & modals
  const clientJobs = useMemo(
    () => jobs.filter((j) => j.klienId === activeClient.id),
    [jobs, activeClient.id]
  );

  const filteredJobs = useMemo(() => {
    if (jobFilter === 'semua') return clientJobs;
    if (jobFilter === 'aksi') {
      return clientJobs.filter((j) =>
        ['draf', 'terbuka', 'menunggu_pembayaran', 'menunggu_review'].includes(j.status)
      );
    }
    if (jobFilter === 'berjalan') {
      return clientJobs.filter((j) =>
        ['menunggu_konfirmasi', 'dikerjakan', 'revisi', 'sengketa'].includes(j.status)
      );
    }
    return clientJobs.filter((j) => j.status === 'selesai' || j.status === 'dibatalkan');
  }, [clientJobs, jobFilter]);

  const [selectedJobId, setSelectedJobId] = useState<string>(clientJobs[0]?.id || '');
  const selectedJob: Job | undefined =
    filteredJobs.find((j) => j.id === selectedJobId) || filteredJobs[0] || clientJobs[0];

  const [inspectFreelancer, setInspectFreelancer] = useState<FreelancerProfile | null>(null);
  const [escrowModalJob, setEscrowModalJob] = useState<Job | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('QRIS / GoPay');

  const [commentInput, setCommentInput] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [showRevisionForm, setShowRevisionForm] = useState(false);

  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeEvidence, setDisputeEvidence] = useState('');

  const [ratingValue, setRatingValue] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const validateBudget = (): boolean => {
    if (budget < config.budgetMin || budget > config.budgetMax) {
      showToast(
        `Budget harus antara ${formatRupiah(config.budgetMin)} dan ${formatRupiah(config.budgetMax)}.`,
        'error'
      );
      return false;
    }
    return true;
  };

  const handleGenerateAiBrief = async () => {
    if (!validateBudget()) return;
    if (kebutuhan.trim().length < 10) {
      showToast('Tuliskan kebutuhan minimal 10 karakter terlebih dahulu.', 'error');
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kebutuhan, kategori, budget, lokasi }),
      });
      const data = await res.json();
      if (!res.ok || !data.brief) {
        throw new Error(data.error || 'AI tidak merespons');
      }
      setDraftBrief(data.brief);
      setBahanText(data.brief.bahanDariKlien.join('\n'));
      showToast('AI Brief berhasil disusun. Periksa dan sunting sebelum disetujui.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI gagal merespons.';
      setAiError(msg);
      openManualBrief();
    } finally {
      setAiLoading(false);
    }
  };

  const openManualBrief = () => {
    const manual: StructuredBrief = {
      judulRingkas: `Proyek ${kategori}`,
      hasilAkhir: kebutuhan.trim(),
      jumlahRevisi: 2,
      tenggatHari: 3,
      kisaranHargaMin: Math.max(config.budgetMin, Math.round(budget * 0.9)),
      kisaranHargaMax: Math.min(config.budgetMax, Math.round(budget * 1.15)),
      bahanDariKlien: ['Foto produk / menu asli', 'Informasi promo & kontak usaha'],
      dibuatOlehAI: false,
    };
    setDraftBrief(manual);
    setBahanText(manual.bahanDariKlien.join('\n'));
  };

  const handlePublishOrDraft = (asDraft: boolean) => {
    if (!validateBudget()) return;
    const finalBrief: StructuredBrief = draftBrief
      ? {
          ...draftBrief,
          bahanDariKlien: bahanText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }
      : {
          judulRingkas: `Draf ${kategori}`,
          hasilAkhir: kebutuhan.trim(),
          jumlahRevisi: 2,
          tenggatHari: 3,
          kisaranHargaMin: budget,
          kisaranHargaMax: budget,
          bahanDariKlien: [],
          dibuatOlehAI: false,
        };

    const created = createJob({
      kategori,
      kebutuhanAwal: kebutuhan,
      lokasi,
      budget,
      brief: finalBrief,
      briefDisetujui: !asDraft,
      asDraft,
    });

    setDraftBrief(null);
    setAiError(null);
    setSelectedJobId(created.id);
    setJobFilter('semua');
    setActiveTab('kelola');
  };

  const recommendations = useMemo(() => {
    if (!selectedJob) return [];
    return rankRecommendedFreelancers(
      freelancers,
      selectedJob.kategori,
      selectedJob.budget,
      selectedJob.lokasi
    );
  }, [freelancers, selectedJob]);

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !commentInput.trim()) return;
    addJobComment(selectedJob.id, commentInput);
    setCommentInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Workspace Header */}
      <div className="bg-gradient-to-r from-[#131D35] to-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {activeClient.avatarUrl ? (
            <img
              src={activeClient.avatarUrl}
              alt={activeClient.nama}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-sm font-bold text-blue-300 shrink-0">
              {activeClient.nama.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-blue-400">Workspace Klien UMKM</p>
            <h1 className="text-2xl font-bold text-white mt-0.5">
              {activeClient.nama} · {activeClient.namaUsaha}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {activeClient.lokasi} · {activeClient.jenisUsaha} · Batas budget platform{' '}
              <span className="font-mono tabular-nums text-slate-300">
                {formatRupiah(config.budgetMin)} – {formatRupiah(config.budgetMax)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isClientSession && (
            <button
              type="button"
              onClick={() => switchDemoUser('klien', 'client-ratna')}
              className="px-3.5 py-2 text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/30 rounded-lg hover:bg-amber-500/25"
            >
              Aktifkan Sesi Bu Ratna
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E]"
          >
            Ganti Akun UMKM
          </button>
          <div className="flex items-center gap-1 p-1 bg-[#0B1120] border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('buat')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'buat'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Buat Brief AI
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kelola')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'kelola'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Pekerjaan Saya ({clientJobs.length})
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: Posting Kebutuhan & AI Brief (US #4 & #5) */}
      {activeTab === 'buat' && (
        <div className="space-y-6">
          {/* Guided 4-step banner */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['01. Tulis Kebutuhan', 'Pakai bahasa sehari-hari + pilih budget'],
              ['02. Susun Brief AI', 'AI merapikan deliverables, revisi & bahan'],
              ['03. Pilih Rekomendasi', '3–5 mahasiswa terverifikasi sesuai budget'],
              ['04. Bayar Escrow & Review', 'Dana ditahan aman hingga hasil disetujui'],
            ].map(([title, sub]) => (
              <div key={title} className="bg-[#111827] border border-slate-800 rounded-xl p-3.5">
                <p className="text-xs font-bold text-blue-400">{title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-white">1. Tulis Kebutuhan Anda</h2>
                <p className="text-xs text-slate-400">
                  Pilih contoh cepat atau ketik langsung kebutuhan konten digital usaha Anda.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp.label}
                      type="button"
                      onClick={() => {
                        setKebutuhan(qp.text);
                        setKategori(qp.kategori);
                        setBudget(qp.budget);
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium text-blue-300 bg-blue-500/10 border border-blue-500/25 rounded-lg hover:bg-blue-500/20"
                    >
                      {qp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1.5">
                    Kategori Pekerjaan
                  </label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as GigCategory)}
                    className="w-full px-3 py-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {GIG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1.5">
                    Ceritakan Kebutuhan (Teks Bebas)
                  </label>
                  <textarea
                    rows={4}
                    value={kebutuhan}
                    onChange={(e) => setKebutuhan(e.target.value)}
                    placeholder="Contoh: Saya butuh 5 konten Instagram untuk kedai kopi..."
                    className="w-full p-3 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">
                      Budget Maksimal (Rupiah)
                    </label>
                    <input
                      type="number"
                      step={5000}
                      min={config.budgetMin}
                      max={config.budgetMax}
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
                      Min {formatRupiah(config.budgetMin)} · Maks {formatRupiah(config.budgetMax)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">
                      Lokasi UMKM (Opsional)
                    </label>
                    <input
                      type="text"
                      value={lokasi}
                      onChange={(e) => setLokasi(e.target.value)}
                      placeholder="Malang - Klojen"
                      className="w-full px-3 py-2.5 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGenerateAiBrief}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {aiLoading ? 'Menyusun Brief AI...' : 'Buat Brief AI'}
                </button>
                <button
                  type="button"
                  onClick={openManualBrief}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-200 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E]"
                >
                  <FileEdit className="w-4 h-4" />
                  Formulir Manual
                </button>
                <button
                  type="button"
                  onClick={() => handlePublishOrDraft(true)}
                  className="px-3.5 py-2.5 text-sm font-medium text-slate-400 hover:text-white"
                >
                  Simpan Draf
                </button>
              </div>

              {aiError && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300">
                  {aiError} Formulir brief manual telah dibuka di sebelah kanan agar Anda tetap bisa melanjutkan.
                </div>
              )}
            </div>

            {/* Step 2: Review & Edit AI Brief */}
            <div className="lg:col-span-6 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">2. Tinjau & Setujui Brief</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Setiap bagian dapat disunting. Brief terkunci setelah disetujui agar tidak ada revisi liar.
                  </p>
                </div>
                {draftBrief && (
                  <span className="text-xs font-semibold text-blue-400">
                    {draftBrief.dibuatOlehAI ? 'Disusun oleh AI' : 'Formulir Manual'}
                  </span>
                )}
              </div>

              {aiLoading ? (
                <div className="space-y-3 py-6">
                  <div className="h-10 bg-slate-800 rounded-lg animate-pulse" />
                  <div className="h-24 bg-slate-800 rounded-lg animate-pulse" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-10 bg-slate-800 rounded-lg animate-pulse" />
                    <div className="h-10 bg-slate-800 rounded-lg animate-pulse" />
                  </div>
                </div>
              ) : !draftBrief ? (
                <div className="py-14 px-4 text-center border border-dashed border-slate-700 rounded-xl bg-[#0B1120] space-y-2">
                  <Sparkles className="w-6 h-6 text-blue-400 mx-auto" />
                  <p className="text-sm font-semibold text-white">Brief Belum Dibuat</p>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Klik tombol <strong className="text-slate-200">Buat Brief AI</strong> di sebelah kiri untuk
                    menyusun hasil akhir, batas revisi, tenggat, dan bahan yang perlu Anda siapkan.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Judul Ringkas</label>
                    <input
                      type="text"
                      value={draftBrief.judulRingkas}
                      onChange={(e) => setDraftBrief({ ...draftBrief, judulRingkas: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Hasil Akhir (Deliverables)
                    </label>
                    <textarea
                      rows={3}
                      value={draftBrief.hasilAkhir}
                      onChange={(e) => setDraftBrief({ ...draftBrief, hasilAkhir: e.target.value })}
                      className="w-full p-3 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Batas Revisi</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={draftBrief.jumlahRevisi}
                        onChange={(e) =>
                          setDraftBrief({ ...draftBrief, jumlahRevisi: Number(e.target.value) || 1 })
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Tenggat (Hari)</label>
                      <input
                        type="number"
                        min={1}
                        max={14}
                        value={draftBrief.tenggatHari}
                        onChange={(e) =>
                          setDraftBrief({ ...draftBrief, tenggatHari: Number(e.target.value) || 3 })
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Kisaran Min</label>
                      <input
                        type="number"
                        step={5000}
                        value={draftBrief.kisaranHargaMin}
                        onChange={(e) =>
                          setDraftBrief({ ...draftBrief, kisaranHargaMin: Number(e.target.value) || 50000 })
                        }
                        className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Kisaran Maks</label>
                      <input
                        type="number"
                        step={5000}
                        value={draftBrief.kisaranHargaMax}
                        onChange={(e) =>
                          setDraftBrief({ ...draftBrief, kisaranHargaMax: Number(e.target.value) || 100000 })
                        }
                        className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Bahan yang Harus Disediakan Klien (1 baris per item)
                    </label>
                    <textarea
                      rows={3}
                      value={bahanText}
                      onChange={(e) => setBahanText(e.target.value)}
                      className="w-full p-3 text-sm bg-[#0B1120] text-white border border-slate-700 rounded-lg"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => handlePublishOrDraft(false)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Setujui Brief & Cari Rekomendasi
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Pekerjaan Saya, Rekomendasi, Escrow, Review & Komentar */}
      {activeTab === 'kelola' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left sidebar job list with segmented filter */}
          <div className="lg:col-span-4 space-y-3">
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#111827] border border-slate-800 rounded-xl">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'aksi', label: 'Perlu Aksi' },
                  { id: 'berjalan', label: 'Berjalan' },
                  { id: 'selesai', label: 'Selesai' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setJobFilter(f.id)}
                  className={`py-1.5 px-2 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    jobFilter === f.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredJobs.length === 0 ? (
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-white">Tidak ada pekerjaan pada filter ini</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('buat')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                >
                  Buat Kebutuhan Baru
                </button>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const meta = getJobStatusMeta(job.status);
                const isSelected = selectedJob?.id === job.id;
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => {
                      setSelectedJobId(job.id);
                      setShowRevisionForm(false);
                      setShowDisputeForm(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#17223B] border-blue-500'
                        : 'bg-[#111827] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-400">{job.kategori}</span>
                      <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-white mt-1.5 line-clamp-1">
                      {job.brief.judulRingkas}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                      <span className="font-mono font-semibold text-slate-200 tabular-nums">
                        {formatRupiah(job.budget)}
                      </span>
                      <span>{job.freelancerNama || 'Pilih freelancer'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right detail workspace */}
          <div className="lg:col-span-8 space-y-6">
            {selectedJob && (
              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{selectedJob.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedJob.lokasi}</span>
                      <span aria-hidden="true">·</span>
                      <span>Tenggat: {selectedJob.tenggatTanggal || `${selectedJob.brief.tenggatHari} hari`}</span>
                    </div>
                    <h2 className="text-xl font-bold text-white mt-1">{selectedJob.brief.judulRingkas}</h2>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 rounded border text-xs font-semibold ${
                        getJobStatusMeta(selectedJob.status).colorClass
                      }`}
                    >
                      {getJobStatusMeta(selectedJob.status).label}
                    </span>
                    <p className="text-base font-bold font-mono text-white tabular-nums mt-1.5">
                      {formatRupiah(selectedJob.budget)}
                    </p>
                  </div>
                </div>

                {/* Visual Stepper */}
                <div className="grid grid-cols-6 gap-1.5">
                  {['Brief', 'Tawaran', 'Escrow', 'Kerja', 'Review', 'Selesai'].map((stepLabel, i) => {
                    const currentStage = getJobStageIndex(selectedJob.status);
                    const done = i + 1 <= currentStage;
                    return (
                      <div key={stepLabel} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            done ? 'bg-blue-500' : 'bg-slate-800'
                          }`}
                        />
                        <p
                          className={`text-[10px] font-semibold text-center ${
                            done ? 'text-blue-300' : 'text-slate-500'
                          }`}
                        >
                          {stepLabel}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Brief Summary */}
                <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-2 text-sm">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-slate-200">
                      Brief Pekerjaan {selectedJob.briefDisetujui ? '(Terkunci & Disetujui)' : '(Draf)'}
                    </span>
                    <span>
                      Revisi terpakai:{' '}
                      <strong className="font-mono tabular-nums text-white">{selectedJob.revisiTerpakai}</strong> /{' '}
                      <strong className="font-mono tabular-nums text-white">{selectedJob.brief.jumlahRevisi}</strong>
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{selectedJob.brief.hasilAkhir}</p>
                  {selectedJob.brief.bahanDariKlien.length > 0 && (
                    <p className="text-xs text-slate-400">
                      <strong className="text-slate-200">Bahan klien:</strong>{' '}
                      {selectedJob.brief.bahanDariKlien.join(' · ')}
                    </p>
                  )}
                  {selectedJob.status === 'draf' && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => updateJobBrief(selectedJob.id, selectedJob.brief, true)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                      >
                        Setujui Brief & Lihat Rekomendasi
                      </button>
                    </div>
                  )}
                </div>

                {/* US #6: Rekomendasi Freelancer Terverifikasi */}
                {selectedJob.status === 'terbuka' && (
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-white">
                        Rekomendasi Mahasiswa Terverifikasi ({recommendations.length})
                      </h3>
                      <p className="text-xs text-slate-400">
                        Diurutkan berdasarkan kecocokan keahlian, rating, lokasi Malang, dan tarif vs budget.
                      </p>
                    </div>

                    {recommendations.length === 0 ? (
                      <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm text-amber-200 space-y-1">
                        <p className="font-semibold">Belum ada mahasiswa terverifikasi yang cocok dengan budget ini.</p>
                        <p className="text-xs text-amber-300/80">
                          Brief Anda tetap tersimpan aman. Anda dapat menaikkan budget atau menunggu mahasiswa baru
                          terverifikasi.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {recommendations.map(({ freelancer, skorKecocokan, alasanCocok }) => (
                          <div
                            key={freelancer.id}
                            className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700"
                          >
                            <div className="flex items-start gap-3.5">
                              {freelancer.avatarUrl ? (
                                <img
                                  src={freelancer.avatarUrl}
                                  alt={freelancer.nama}
                                  referrerPolicy="no-referrer"
                                  className="w-11 h-11 rounded-full object-cover border border-slate-700 shrink-0 mt-0.5"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-xs font-bold text-blue-300 shrink-0 mt-0.5">
                                  {freelancer.nama.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm font-bold text-white">{freelancer.nama}</p>
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    Terverifikasi
                                  </span>
                                  <span className="text-xs font-mono text-blue-400 tabular-nums">
                                    Cocok {skorKecocokan}%
                                  </span>
                                </div>
                                <p className="text-xs text-slate-400">
                                  {freelancer.programStudi} · {freelancer.universitas}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                                  <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                    {freelancer.pekerjaanSelesai > 0
                                      ? `${freelancer.ratingRataRata.toFixed(1)} (${freelancer.pekerjaanSelesai} selesai)`
                                      : 'Baru'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums text-slate-200">
                                    Mulai {formatRupiah(freelancer.tarifMinimum)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{alasanCocok.slice(0, 2).join(' · ')}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setInspectFreelancer(freelancer)}
                                className="px-3 py-2 text-xs font-semibold text-slate-200 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E]"
                              >
                                Lihat Portofolio
                              </button>
                              <button
                                type="button"
                                onClick={() => sendOfferToFreelancer(selectedJob.id, freelancer.id)}
                                className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                              >
                                Kirim Tawaran
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* US #7: Menunggu Konfirmasi & Usulan Tenggat */}
                {selectedJob.status === 'menunggu_konfirmasi' && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-3">
                    <p className="text-sm font-semibold text-amber-300">
                      Tawaran dikirim ke {selectedJob.freelancerNama}
                    </p>
                    {selectedJob.sudahAjukanUbahTenggat && selectedJob.tenggatUsulanHari ? (
                      <div className="space-y-3">
                        <p className="text-xs text-amber-200">
                          Freelancer mengusulkan perubahan tenggat menjadi{' '}
                          <strong>{selectedJob.tenggatUsulanHari} hari</strong> karena jadwal kuliah:{' '}
                          <em>"{selectedJob.alasanUsulanTenggat}"</em>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => respondDeadlineProposal(selectedJob.id, true)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                          >
                            Setujui Tenggat Baru
                          </button>
                          <button
                            type="button"
                            onClick={() => respondDeadlineProposal(selectedJob.id, false)}
                            className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E]"
                          >
                            Tolak & Cari Freelancer Lain
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs text-amber-200/80">
                          Menunggu konfirmasi mahasiswa (maksimal 24 jam). Anda dapat beralih ke akun{' '}
                          <strong className="text-white">{selectedJob.freelancerNama}</strong> di menu Freelancer untuk
                          merespons tawaran, atau ganti ke freelancer lain.
                        </p>
                        <button
                          type="button"
                          onClick={() => cancelOfferAndReopen(selectedJob.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E] whitespace-nowrap shrink-0"
                        >
                          Batalkan & Ganti Freelancer
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* US #8: Pembayaran Escrow */}
                {selectedJob.status === 'menunggu_pembayaran' && (
                  <div className="p-5 bg-blue-500/10 border border-blue-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-blue-400" />
                        Tawaran Diterima oleh {selectedJob.freelancerNama}
                      </p>
                      <p className="text-xs text-slate-300">
                        Bayar ke rekening Escrow GigKampus. Dana ditahan aman dan tidak diteruskan sebelum hasil
                        disetujui.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEscrowModalJob(selectedJob)}
                      className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 whitespace-nowrap shrink-0"
                    >
                      Bayar ke Escrow
                    </button>
                  </div>
                )}

                {/* Escrow Active Indicator */}
                {(selectedJob.status === 'dikerjakan' ||
                  selectedJob.status === 'revisi' ||
                  selectedJob.status === 'menunggu_review') && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Wallet className="w-4 h-4 text-emerald-400" />
                      Dana Ditahan di Escrow:{' '}
                      <strong className="font-mono tabular-nums text-white">
                        {formatRupiah(selectedJob.danaDitahan)}
                      </strong>
                    </span>
                    <span>
                      Metode: {selectedJob.metodePembayaran} · Dikerjakan oleh{' '}
                      <strong className="text-white">{selectedJob.freelancerNama}</strong>
                    </span>
                  </div>
                )}

                {/* Deliverables & US #10 Review */}
                {selectedJob.hasilKarya.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white">
                      Hasil Karya yang Dikirim ({selectedJob.hasilKarya.length})
                    </h3>
                    {selectedJob.hasilKarya.map((item, idx) => (
                      <div key={idx} className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                          <span>Dikirim {item.waktuKirim}</span>
                          {item.terlambat && (
                            <span className="px-2 py-0.5 bg-red-500/15 text-red-300 border border-red-500/30 rounded font-semibold">
                              Terlambat
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-200">{item.catatan}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          {isSafeHttpUrl(item.tautan) && (
                            <a
                              href={item.tautan}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:underline"
                            >
                              Buka Tautan Hasil
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {item.namaFile && (
                            <span className="font-mono text-slate-400">
                              {item.namaFile} ({item.ukuranFile || 'File terlampir'})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Client Review Actions */}
                {selectedJob.status === 'menunggu_review' && (
                  <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => approveJob(selectedJob.id, false)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Setujui Hasil & Teruskan Dana
                      </button>

                      {selectedJob.revisiTerpakai < selectedJob.brief.jumlahRevisi ? (
                        <button
                          type="button"
                          onClick={() => setShowRevisionForm((v) => !v)}
                          className="px-4 py-2 text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/30 rounded-lg hover:bg-amber-500/25"
                        >
                          Minta Revisi ({selectedJob.brief.jumlahRevisi - selectedJob.revisiTerpakai} tersisa)
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Kuota revisi sesuai brief sudah habis.</span>
                      )}

                      <button
                        type="button"
                        onClick={() => approveJob(selectedJob.id, true)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-200 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E]"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Simulasikan 3×24 Jam (Auto-Approve)
                      </button>
                    </div>

                    {showRevisionForm && (
                      <div className="space-y-2 pt-3 border-t border-slate-800">
                        <label className="block text-xs font-semibold text-slate-300">
                          Catatan Revisi untuk Freelancer
                        </label>
                        <textarea
                          rows={2}
                          value={revisionNote}
                          onChange={(e) => setRevisionNote(e.target.value)}
                          placeholder="Jelaskan bagian yang perlu diperbaiki sesuai brief..."
                          className="w-full p-2.5 text-sm bg-[#111827] text-white border border-slate-700 rounded-lg"
                        />
                        <button
                          type="button"
                          disabled={!revisionNote.trim()}
                          onClick={() => {
                            requestRevision(selectedJob.id, revisionNote);
                            setRevisionNote('');
                            setShowRevisionForm(false);
                          }}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-500 disabled:opacity-50"
                        >
                          Kirim Permintaan Revisi
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* US #13: Laporkan Masalah */}
                {(selectedJob.status === 'dikerjakan' ||
                  selectedJob.status === 'menunggu_review' ||
                  selectedJob.status === 'revisi') && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowDisputeForm((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:underline"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Laporkan Masalah (Tahan Dana & Mediasi Admin)
                    </button>

                    {showDisputeForm && (
                      <div className="mt-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-3">
                        <p className="text-xs text-red-200">
                          Pelaporan menghentikan persetujuan otomatis dan menahan dana hingga keputusan Admin (maks.
                          3×24 jam).
                        </p>
                        <input
                          type="text"
                          value={disputeReason}
                          onChange={(e) => setDisputeReason(e.target.value)}
                          placeholder="Alasan sengketa (mis. hasil tidak sesuai brief)"
                          className="w-full px-3 py-2 text-sm bg-[#0B1120] text-white border border-red-500/40 rounded-lg"
                        />
                        <textarea
                          rows={2}
                          value={disputeEvidence}
                          onChange={(e) => setDisputeEvidence(e.target.value)}
                          placeholder="Bukti pendukung (penjelasan teks atau tautan tangkapan layar)"
                          className="w-full p-2.5 text-sm bg-[#0B1120] text-white border border-red-500/40 rounded-lg"
                        />
                        <button
                          type="button"
                          disabled={!disputeReason.trim()}
                          onClick={() => {
                            reportDispute(selectedJob.id, disputeReason, disputeEvidence);
                            setDisputeReason('');
                            setDisputeEvidence('');
                            setShowDisputeForm(false);
                          }}
                          className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-500 disabled:opacity-50"
                        >
                          Kirim Laporan Masalah
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Dispute Decision View */}
                {selectedJob.sengketa && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2 text-xs">
                    <p className="font-bold text-red-300">
                      Laporan Sengketa oleh {selectedJob.sengketa.pelaporNama} ({selectedJob.sengketa.waktuLapor})
                    </p>
                    <p className="text-red-200">Alasan: {selectedJob.sengketa.alasan}</p>
                    <p className="text-red-200/80">Bukti: {selectedJob.sengketa.buktiTeks}</p>
                    {selectedJob.sengketa.keputusanAdmin && (
                      <div className="mt-2 pt-2 border-t border-red-500/30 text-white font-medium">
                        Keputusan Admin: {selectedJob.sengketa.keputusanAdmin.persenFreelancer}% Freelancer ·{' '}
                        {100 - selectedJob.sengketa.keputusanAdmin.persenFreelancer}% Klien —{' '}
                        {selectedJob.sengketa.keputusanAdmin.alasanKeputusan}
                      </div>
                    )}
                  </div>
                )}

                {/* US #12: Rating & Ulasan */}
                {selectedJob.status === 'selesai' && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-3">
                    {selectedJob.ratingDiberikan ? (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-emerald-300">
                          Ulasan Terkirim · ★ {selectedJob.ratingDiberikan}/5
                        </p>
                        <p className="text-sm text-emerald-100">"{selectedJob.ulasanDiberikan}"</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-sm font-bold text-emerald-300">
                          Beri Rating & Ulasan untuk {selectedJob.freelancerNama}
                        </p>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setRatingValue(num)}
                              className={`px-3 py-1.5 text-xs font-semibold rounded border ${
                                ratingValue === num
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-[#0B1120] text-slate-300 border-slate-700'
                              }`}
                            >
                              ★ {num}
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Tulis ulasan singkat (opsional) untuk membantu UMKM lain..."
                          className="w-full p-2.5 text-sm bg-[#0B1120] text-white border border-emerald-500/30 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            submitReview(selectedJob.id, ratingValue, reviewText);
                            setReviewText('');
                          }}
                          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500"
                        >
                          Simpan Rating & Ulasan
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* US #9: Komentar Halaman Pekerjaan */}
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white">
                    Komentar Halaman Pekerjaan ({selectedJob.komentar.length})
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedJob.komentar.length === 0 ? (
                      <p className="text-xs text-slate-400">Belum ada komentar pada pekerjaan ini.</p>
                    ) : (
                      selectedJob.komentar.map((c) => (
                        <div key={c.id} className="p-3 bg-[#0B1120] border border-slate-800 rounded-lg text-xs">
                          <div className="flex items-center justify-between text-slate-400 mb-1">
                            <span className="font-semibold text-white">
                              {c.pengirimNama} ({c.pengirimPeran})
                            </span>
                            <span>{c.waktu}</span>
                          </div>
                          <p className="text-sm text-slate-300">{c.isi}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSendComment} className="flex gap-2">
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Tulis komentar progres atau konfirmasi bahan..."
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
            )}
          </div>
        </div>
      )}

      {/* Portfolio Inspection Modal */}
      <PortfolioModal
        freelancer={inspectFreelancer}
        onClose={() => setInspectFreelancer(null)}
        onSelectForOffer={
          selectedJob?.status === 'terbuka'
            ? (freelancerId) => sendOfferToFreelancer(selectedJob.id, freelancerId)
            : undefined
        }
      />

      {/* US #8: Modal Pembayaran Escrow */}
      {escrowModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Pembayaran Escrow GigKampus</h3>
              <p className="text-xs text-slate-400">
                Dana ditahan platform dan baru diteruskan setelah Anda menyetujui hasil.
              </p>
            </div>
            <div className="p-6 space-y-5">
              <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Harga Pekerjaan</span>
                  <span className="font-mono tabular-nums text-white">
                    {formatRupiah(escrowModalJob.budget)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Biaya Layanan Escrow</span>
                  <span className="font-mono tabular-nums text-white">
                    {formatRupiah(config.biayaLayananEscrow)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-white">
                  <span>Total Pembayaran</span>
                  <span className="font-mono tabular-nums text-blue-400">
                    {formatRupiah(escrowModalJob.budget + config.biayaLayananEscrow)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Pilih Metode Pembayaran Berizin
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['QRIS / GoPay', 'E-Wallet OVO', 'Virtual Account BCA', 'Virtual Account BRI'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedPaymentMethod(m)}
                      className={`p-2.5 text-xs font-semibold rounded-lg border text-left ${
                        selectedPaymentMethod === m
                          ? 'border-blue-500 bg-blue-500/15 text-white'
                          : 'border-slate-700 bg-[#0B1120] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    payEscrow(escrowModalJob.id, selectedPaymentMethod);
                    setEscrowModalJob(null);
                  }}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                >
                  Konfirmasi Bayar (Dana Ditahan)
                </button>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      cancelExpiredEscrow(escrowModalJob.id);
                      setEscrowModalJob(null);
                    }}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Simulasikan Pembayaran Kedaluwarsa
                  </button>
                  <button
                    type="button"
                    onClick={() => setEscrowModalJob(null)}
                    className="text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
