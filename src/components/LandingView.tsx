import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Lock,
  FileText,
  Clock,
  Star,
  Layers,
  Wallet,
  Scale,
} from 'lucide-react';
import { useGigKampus } from '../context/GigKampusContext';
import { ActiveRoute } from './Navbar';

interface LandingViewProps {
  onNavigate: (route: ActiveRoute) => void;
  onOpenAuth: () => void;
}

const SEVEN_STEPS = [
  {
    no: '01',
    title: 'Daftar & Verifikasi KTM',
    desc: 'Login OTP 6 digit nomor HP. Mahasiswa unggah KTM aktif untuk pemeriksaan admin.',
    accent: 'text-blue-400',
  },
  {
    no: '02',
    title: 'Tulis Kebutuhan & AI Brief',
    desc: 'UMKM menulis dengan bahasa sehari-hari. AI menyusun brief terstruktur dan revisi.',
    accent: 'text-indigo-400',
  },
  {
    no: '03',
    title: 'Pilih Freelancer Rekomendasi',
    desc: 'Sistem memilih 3–5 mahasiswa terverifikasi sesuai keahlian, rating, dan budget.',
    accent: 'text-emerald-400',
  },
  {
    no: '04',
    title: 'Bayar ke Escrow',
    desc: 'Dana ditahan aman via e-wallet atau virtual account sampai hasil kerja disetujui.',
    accent: 'text-amber-400',
  },
  {
    no: '05',
    title: 'Kerjakan & Kirim Hasil',
    desc: 'Mahasiswa bekerja di luar jam kuliah dan berkomunikasi lewat komentar proyek.',
    accent: 'text-blue-400',
  },
  {
    no: '06',
    title: 'Setujui, Revisi, atau Lapor',
    desc: 'Klien meninjau hasil sesuai batas revisi. Kendala ditangani mediasi admin.',
    accent: 'text-indigo-400',
  },
  {
    no: '07',
    title: 'Dana Cair & Rating',
    desc: 'Dana bersih masuk ke saldo mahasiswa, rating otomatis membentuk portofolio.',
    accent: 'text-emerald-400',
  },
];

const ROLE_FEATURES = {
  umkm: {
    headline: 'Konten & Desain Terjangkau Tanpa Takut Freelancer Kabur',
    sub: 'Dirancang untuk pemilik kedai kopi, kuliner, dan toko online berbudget ratusan ribu rupiah.',
    items: [
      {
        icon: Sparkles,
        title: 'AI Brief dari Bahasa Sehari-hari',
        desc: 'Tulis "butuh 5 konten IG kedai kopi", AI otomatis merumuskan ukuran, format file, jumlah revisi, dan bahan yang perlu Anda siapkan.',
      },
      {
        icon: ShieldCheck,
        title: 'Hanya Mahasiswa Terverifikasi KTM',
        desc: 'Rekomendasi otomatis 3–5 mahasiswa aktif di sekitar Malang lengkap dengan rating, portofolio nyata, dan tarif minimum transparan.',
      },
      {
        icon: Lock,
        title: 'Pembayaran Escrow & Batas Revisi Jelas',
        desc: 'Dana ditahan sistem dan baru diteruskan setelah hasil Anda setujui. Jika ada kendala, fitur Laporkan Masalah memicu mediasi admin.',
      },
    ],
    personaTitle: 'Studi Kasus: Bu Ratna — Pemilik Kedai Kopi',
    personaSubtitle: 'Kedai Kopi Pagi Malang · Klojen',
    personaAvatar: '/src/assets/images/avatar_ratna_umkm_1796112154815.jpg',
    personaDesc:
      'Sebelumnya kehilangan DP Rp150.000 karena freelancer dari grup chat menghilang. Kini dengan budget ~Rp250.000, brief jelas dan dana aman di escrow.',
    ctaLabel: 'Mulai Buat Brief UMKM',
  },
  mahasiswa: {
    headline: 'Penghasilan Tambahan & Portofolio Nyata di Sela Kuliah',
    sub: 'Dirancang untuk mahasiswa aktif dengan keahlian desain Canva, foto produk, caption, atau admin toko.',
    items: [
      {
        icon: Clock,
        title: 'Fleksibel Sesuai Jadwal Kuliah',
        desc: 'Mahasiswa dapat menerima, menolak, atau mengusulkan 1× perubahan tenggat agar tidak bentrok dengan praktikum maupun ujian.',
      },
      {
        icon: Wallet,
        title: 'Bayaran Terjamin & Auto-Approve 3×24 Jam',
        desc: 'Pengerjaan baru dimulai setelah klien membayar ke escrow. Jika klien tidak merespons 3×24 jam setelah pengingat, hasil disetujui otomatis.',
      },
      {
        icon: Star,
        title: 'Portofolio & Rating Terkumpul Otomatis',
        desc: 'Setiap pekerjaan selesai menambah jumlah proyek, ulasan bintang, dan reputasi resmi sebagai bekal melamar kerja.',
      },
    ],
    personaTitle: 'Studi Kasus: Farel — Mahasiswa Sistem Informasi',
    personaSubtitle: 'NIM 24083000103 · Terverifikasi KTM',
    personaAvatar: '/src/assets/images/avatar_dina_mahasiswa_1796112154144.jpg',
    personaDesc:
      'Bisa mendesain di Canva dan menulis caption, namun bingung mencari klien. Kini mendapat proyek lokal Malang dengan bayaran pasti dan portofolio terverifikasi.',
    ctaLabel: 'Buka Workspace Mahasiswa',
  },
};

const PORTFOLIO_SHOWCASE = [
  {
    image: '/src/assets/images/umkm_kopi_pagi_1796112152579.jpg',
    alt: 'Foto menu es kopi susu gula aren Kedai Kopi Pagi Malang',
    kategori: 'Konten Media Sosial & Foto Menu',
    judul: '5 Feed Promo Kopi Susu Gula Aren',
    klien: 'Kedai Kopi Pagi Malang',
    mahasiswa: 'Farel · Sistem Informasi',
    nilai: 'Rp250.000',
  },
  {
    image: '/src/assets/images/umkm_bakso_malang_1796112153494.jpg',
    alt: 'Foto katalog menu bakso Malang untuk GoFood dan GrabFood',
    kategori: 'Foto Produk Kuliner',
    judul: 'Katalog 6 Menu GoFood & GrabFood',
    klien: 'Warung Bakso Cak Hendra',
    mahasiswa: 'Tino · Sistem Informasi',
    nilai: 'Rp300.000',
  },
  {
    image: '/src/assets/images/portfolio_poster_promo_1796112153895.jpg',
    alt: 'Desain poster promo cetak dan kartu menu kedai kopi',
    kategori: 'Desain Poster & Menu Cetak',
    judul: 'Poster Promo Bundling & Menu Kasir A3',
    klien: 'Kedai Kopi Pagi Malang',
    mahasiswa: 'Farel · Sistem Informasi',
    nilai: 'Rp120.000',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate, onOpenAuth }) => {
  const { session, switchDemoUser, jobs, freelancers } = useGigKampus();
  const [sampleInput, setSampleInput] = useState(
    'Saya butuh 5 konten Instagram untuk kedai kopi beserta caption promosi menu baru kopi susu aren.'
  );
  const [roleTab, setRoleTab] = useState<'umkm' | 'mahasiswa'>('umkm');

  const verifiedCount = freelancers.filter((f) => f.statusVerifikasi === 'terverifikasi').length;
  const activeJobsCount = jobs.length;
  const activeFeature = ROLE_FEATURES[roleTab];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section with rich dark gradient surface */}
      <section className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-b from-[#131D35] via-[#0E1629] to-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-semibold tracking-wide text-blue-400">
                Pilot Universitas Merdeka Malang & UMKM Sekitar
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12] text-balance">
                Tenaga digital mahasiswa terverifikasi untuk UMKM, dengan AI Brief dan pembayaran Escrow.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Menghubungkan pelaku usaha mikro berbudget ratusan ribu rupiah dengan mahasiswa berkeahlian digital
                melalui brief otomatis dan jaminan dana aman hingga hasil disetujui.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  switchDemoUser('klien', 'client-ratna');
                  onNavigate('klien');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                Buat Kebutuhan UMKM
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  switchDemoUser('freelancer', 'free-farel');
                  onNavigate('freelancer');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-100 bg-[#1A243B] border border-slate-700 rounded-lg hover:bg-[#23304E] transition-colors whitespace-nowrap shrink-0"
              >
                Masuk Workspace Mahasiswa
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-4 py-3 text-sm font-medium text-blue-400 hover:text-blue-300 hover:underline whitespace-nowrap shrink-0"
              >
                Login OTP Nomor HP
              </button>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>{verifiedCount} Mahasiswa Terverifikasi KTM</span>
              <span aria-hidden="true">·</span>
              <span>{activeJobsCount} Proyek Simulasi Aktif</span>
              <span aria-hidden="true">·</span>
              <span>Dana Ditahan Aman Hingga Disetujui</span>
            </div>
          </div>

          {/* Right column: Hero collaboration photo + Interactive AI Brief preview */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-slate-700/80 bg-[#111827] shadow-xl">
              <img
                src="/src/assets/images/hero_gigkampus_malang_1796112152721.jpg"
                alt="Kolaborasi mahasiswa freelancer Universitas Merdeka Malang dan pemilik kedai kopi UMKM"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/95 via-[#0B1120]/30 to-transparent p-4 flex flex-col justify-end">
                <p className="text-xs font-semibold text-blue-300">Kolaborasi Kampus & UMKM Malang</p>
                <p className="text-sm font-bold text-white">
                  Brief jelas, karya terkurasi, dan pembayaran aman di rekening escrow.
                </p>
              </div>
            </div>

            <div className="bg-[#111827] border border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-xl">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    Pratinjau AI Brief Otomatis
                  </h2>
                  <span className="text-xs font-mono text-slate-400">User Story #5</span>
                </div>
                <textarea
                  rows={2}
                  value={sampleInput}
                  onChange={(e) => setSampleInput(e.target.value)}
                  aria-label="Contoh input kebutuhan UMKM"
                  className="w-full p-2.5 text-xs bg-[#0B1120] text-slate-100 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Brief Siap Disetujui
                  </span>
                  <span className="text-xs font-mono text-amber-300 tabular-nums">Rp200.000 – Rp300.000</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <p>
                    <strong className="text-white">Hasil Akhir:</strong> 5 desain feed Instagram (1080×1350px) + 5
                    caption promosi & tagar lokal Malang.
                  </p>
                  <p>
                    <strong className="text-white">Revisi & Tenggat:</strong> Maks. 2× revisi · 4 hari kerja.
                  </p>
                </div>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      switchDemoUser('klien', 'client-ratna');
                      onNavigate('klien');
                    }}
                    className="text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline"
                  >
                    Coba Generator AI Brief Penuh →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilot Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <p className="text-xs text-slate-400">Target Pilot 3 Bulan</p>
            <p className="text-2xl font-bold font-mono text-white tabular-nums mt-1">30 Proyek</p>
            <p className="text-xs text-slate-400 mt-1">Selesai dengan dana cair ke mahasiswa</p>
          </div>
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <p className="text-xs text-slate-400">Kecepatan Pencocokan</p>
            <p className="text-2xl font-bold font-mono text-blue-400 tabular-nums mt-1">&lt; 24 Jam</p>
            <p className="text-xs text-slate-400 mt-1">Dari brief disetujui hingga diterima freelancer</p>
          </div>
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <p className="text-xs text-slate-400">Tanpa Sengketa</p>
            <p className="text-2xl font-bold font-mono text-emerald-400 tabular-nums mt-1">&ge; 85%</p>
            <p className="text-xs text-slate-400 mt-1">Brief AI & escrow mencegah salah paham</p>
          </div>
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <p className="text-xs text-slate-400">Pemesanan Ulang UMKM</p>
            <p className="text-2xl font-bold font-mono text-amber-400 tabular-nums mt-1">&ge; 30%</p>
            <p className="text-xs text-slate-400 mt-1">Klien membuat pekerjaan kedua dalam 3 bulan</p>
          </div>
        </div>
      </section>

      {/* Interactive Feature Explorer (Penataan Fitur per Peran) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-blue-400">Penataan Fitur Utama MVP</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Solusi Terpadu untuk Dua Sisi Pasar
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setRoleTab('umkm')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                roleTab === 'umkm'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Untuk Klien UMKM
            </button>
            <button
              type="button"
              onClick={() => setRoleTab('mahasiswa')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                roleTab === 'mahasiswa'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Untuk Mahasiswa Freelancer
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left showcase card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#17233D] to-[#111827] border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-white leading-snug">{activeFeature.headline}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeFeature.sub}</p>
            </div>

            <div className="p-4 bg-[#0B1120]/80 border border-slate-800 rounded-xl space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={activeFeature.personaAvatar}
                  alt={activeFeature.personaTitle}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border border-slate-700 shrink-0"
                />
                <div>
                  <p className="text-xs font-semibold text-amber-400">{activeFeature.personaTitle}</p>
                  <p className="text-[11px] text-slate-400">{activeFeature.personaSubtitle}</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeFeature.personaDesc}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (roleTab === 'umkm') {
                  switchDemoUser('klien', 'client-ratna');
                  onNavigate('klien');
                } else {
                  switchDemoUser('freelancer', 'free-farel');
                  onNavigate('freelancer');
                }
              }}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
            >
              {activeFeature.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right 3 structured capability cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {activeFeature.items.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#1A243B] border border-slate-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">{item.title}</h4>
                    <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Galeri Hasil Kerja UMKM & Portofolio Mahasiswa */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-amber-400">Contoh Karya Nyata UMKM Malang</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Galeri Hasil Kerja & Portofolio Mahasiswa
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              switchDemoUser('klien', 'client-ratna');
              onNavigate('klien');
            }}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline self-start sm:self-auto"
          >
            Pesan Konten Seperti Ini →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PORTFOLIO_SHOWCASE.map((item) => (
            <div
              key={item.judul}
              className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:border-slate-700 transition-colors"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#0B1120]">
                <img
                  src={item.image}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-transparent to-transparent p-4 flex items-end justify-between gap-2">
                  <span className="text-[11px] font-semibold text-blue-300">{item.kategori}</span>
                  <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
                    {item.nilai}
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white leading-snug">{item.judul}</h3>
                  <p className="text-xs text-slate-400">Klien: {item.klien}</p>
                </div>
                <p className="text-xs text-slate-300 pt-2 border-t border-slate-800">
                  Dikerjakan oleh <strong className="text-white">{item.mahasiswa}</strong>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7-Step MVP Flow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-semibold text-emerald-400">Alur End-to-End Terintegrasi</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Tujuh Langkah Transaksi Aman di GigKampus
            </h2>
          </div>
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-blue-400" />
            14 User Story Prioritas + Escrow
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SEVEN_STEPS.map((step) => (
            <div
              key={step.no}
              className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-2.5 hover:border-slate-700 transition-colors"
            >
              <p className={`text-xs font-mono font-bold tabular-nums ${step.accent}`}>{step.no}.</p>
              <h3 className="text-base font-bold text-white">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
          {session?.role === 'klien' || session?.role === 'freelancer' ? (
            <div className="bg-gradient-to-br from-emerald-900/40 to-[#111827] border border-emerald-500/30 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-mono text-emerald-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Jaminan Transaksi
                </p>
                <h3 className="text-base font-bold text-white">Perlindungan Escrow & Revisi</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Dana ditahan aman hingga hasil kerja disetujui sesuai brief, dilengkapi pelaporan kendala jika terjadi ketidaksesuaian.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(session.role === 'klien' ? 'klien' : 'freelancer')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-white"
              >
                {session.role === 'klien' ? 'Buka Workspace Klien' : 'Buka Workspace Mahasiswa'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-blue-900/50 to-[#111827] border border-blue-500/40 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-mono text-blue-300 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5" />
                  Back-Office MVP
                </p>
                <h3 className="text-base font-bold text-white">Console Admin & Mediasi</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Admin Farel (24083000103) dan Admin Tino (24083000106) — verifikasi KTM, mediasi sengketa, proses pencairan, dan pengaturan komisi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin');
                  if (session?.role !== 'admin') {
                    onOpenAuth();
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-white"
              >
                {session?.role === 'admin' ? 'Buka Console Admin' : 'Masuk Console Admin'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Competitor Matrix Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Posisi GigKampus Dibanding Alternatif
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Menjawab celah pekerjaan digital berbudget ratusan ribu rupiah yang belum terlayani.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('prd')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 hover:underline"
          >
            <FileText className="w-4 h-4" />
            Lihat Kerangka PRD Lengkap
          </button>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0F172A] text-xs font-semibold text-slate-300">
                <th className="py-3.5 px-4">Alternatif / Layanan</th>
                <th className="py-3.5 px-4">Budget Pekerjaan Kecil</th>
                <th className="py-3.5 px-4">Kejelasan Brief</th>
                <th className="py-3.5 px-4">Jaminan Pembayaran</th>
                <th className="py-3.5 px-4">Ramah Mahasiswa Pemula</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <tr className="bg-blue-500/10 font-medium">
                <td className="py-3.5 px-4 font-bold text-blue-300">GigKampus (MVP)</td>
                <td className="py-3.5 px-4 text-emerald-300">Terjangkau (ratusan ribu)</td>
                <td className="py-3.5 px-4 text-emerald-300">AI Brief terstruktur</td>
                <td className="py-3.5 px-4 text-emerald-300">Escrow + Mediasi Admin</td>
                <td className="py-3.5 px-4 text-emerald-300">Ya (Verifikasi KTM & Jadwal)</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 text-white">Marketplace Freelance Umum</td>
                <td className="py-3.5 px-4 text-slate-400">Harga pasar penuh</td>
                <td className="py-3.5 px-4 text-slate-400">Manual oleh klien</td>
                <td className="py-3.5 px-4 text-slate-400">Ada escrow</td>
                <td className="py-3.5 px-4 text-slate-400">Sulit bersaing dengan pro</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 text-white">Agensi Digital</td>
                <td className="py-3.5 px-4 text-slate-400">Jutaan rupiah / retainer</td>
                <td className="py-3.5 px-4 text-slate-400">Konsultasi tim agensi</td>
                <td className="py-3.5 px-4 text-slate-400">Kontrak proyek</td>
                <td className="py-3.5 px-4 text-slate-400">Tidak ditujukan mahasiswa</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 text-white">Freelancer Grup Chat / Medsos</td>
                <td className="py-3.5 px-4 text-slate-400">Bisa ditawar murah</td>
                <td className="py-3.5 px-4 text-slate-400">Chat panjang, sering salah paham</td>
                <td className="py-3.5 px-4 text-red-400">Tanpa jaminan (risiko kabur)</td>
                <td className="py-3.5 px-4 text-slate-400">Tidak ada portofolio terukur</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Footer Info Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-white">
              GigKampus — Sistem Informasi
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span>Farel (NIM 24083000103) — Sistem Informasi</span>
              <span aria-hidden="true">·</span>
              <span>Tino (NIM 24083000106) — Sistem Informasi</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
            <span>Pilot 2026</span>
            <span aria-hidden="true">·</span>
            <span>MVP Lengkap 14 User Story</span>
          </div>
        </div>
      </section>
    </div>
  );
};
