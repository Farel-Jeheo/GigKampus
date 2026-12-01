import { FreelancerProfile, GigCategory, JobStatus, PayoutStatus, VerificationStatus } from '../types/gigkampus';

export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const isSafeHttpUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const getJobStatusMeta = (
  status: JobStatus
): { label: string; colorClass: string; desc: string } => {
  switch (status) {
    case 'draf':
      return {
        label: 'Draf',
        colorClass: 'text-slate-300 bg-slate-800 border-slate-700',
        desc: 'Kebutuhan tersimpan sebelum penyusunan brief final.',
      };
    case 'terbuka':
      return {
        label: 'Terbuka',
        colorClass: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
        desc: 'Brief disetujui, siap memilih freelancer rekomendasi.',
      };
    case 'menunggu_konfirmasi':
      return {
        label: 'Menunggu Konfirmasi',
        colorClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
        desc: 'Menunggu freelancer menerima atau mengusulkan tenggat.',
      };
    case 'menunggu_pembayaran':
      return {
        label: 'Menunggu Pembayaran',
        colorClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
        desc: 'Tawaran diterima. Klien perlu membayar ke rekening escrow.',
      };
    case 'dikerjakan':
      return {
        label: 'Dikerjakan (Dana Ditahan)',
        colorClass: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
        desc: 'Dana aman di escrow. Freelancer sedang mengerjakan brief.',
      };
    case 'menunggu_review':
      return {
        label: 'Menunggu Review Klien',
        colorClass: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
        desc: 'Hasil telah diunggah. Klien dapat menyetujui atau meminta revisi.',
      };
    case 'revisi':
      return {
        label: 'Revisi Diminta',
        colorClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
        desc: 'Freelancer memperbaiki hasil sesuai catatan revisi klien.',
      };
    case 'selesai':
      return {
        label: 'Selesai',
        colorClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
        desc: 'Hasil disetujui dan dana diteruskan ke saldo freelancer.',
      };
    case 'sengketa':
      return {
        label: 'Sengketa (Mediasi Admin)',
        colorClass: 'text-red-300 bg-red-500/15 border-red-500/30',
        desc: 'Persetujuan otomatis dihentikan. Menunggu keputusan admin.',
      };
    case 'dibatalkan':
      return {
        label: 'Dibatalkan',
        colorClass: 'text-slate-400 bg-slate-800 border-slate-700',
        desc: 'Pesanan dibatalkan tanpa dana tertahan.',
      };
  }
};

export const getVerificationMeta = (
  status: VerificationStatus
): { label: string; colorClass: string } => {
  switch (status) {
    case 'belum_unggah':
      return { label: 'Belum Unggah KTM', colorClass: 'text-slate-300 bg-slate-800 border-slate-700' };
    case 'menunggu':
      return { label: 'Menunggu Verifikasi Admin', colorClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
    case 'terverifikasi':
      return { label: 'Mahasiswa Terverifikasi', colorClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' };
    case 'ditolak':
      return { label: 'KTM Ditolak', colorClass: 'text-red-300 bg-red-500/15 border-red-500/30' };
  }
};

export const getPayoutStatusMeta = (
  status: PayoutStatus
): { label: string; colorClass: string } => {
  switch (status) {
    case 'diajukan':
      return { label: 'Diajukan', colorClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
    case 'diproses':
      return { label: 'Diproses Admin', colorClass: 'text-blue-300 bg-blue-500/15 border-blue-500/30' };
    case 'berhasil':
      return { label: 'Berhasil Ditransfer', colorClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' };
  }
};

export interface RankedFreelancer {
  freelancer: FreelancerProfile;
  skorKecocokan: number;
  alasanCocok: string[];
}

/**
 * User Story #6 & Section 5.1: Rekomendasi otomatis berbasis aturan berbobot sederhana
 * (hanya freelancer terverifikasi, diurutkan berdasar keahlian, rating, lokasi, dan tarif vs budget).
 */
export const rankRecommendedFreelancers = (
  freelancers: FreelancerProfile[],
  kategori: GigCategory,
  budget: number,
  lokasiKlien: string
): RankedFreelancer[] => {
  const verifiedOnly = freelancers.filter((f) => f.statusVerifikasi === 'terverifikasi');

  const scored = verifiedOnly
    .map((f) => {
      let score = 0;
      const alasan: string[] = [];

      // 1. Kecocokan keahlian (bobot 45)
      if (f.keahlian.includes(kategori)) {
        score += 45;
        alasan.push(`Keahlian cocok (${kategori})`);
      } else {
        return null; // Must match requested skill category for MVP recommendation relevance
      }

      // 2. Kesesuaian tarif dengan budget (bobot 25)
      if (f.tarifMinimum <= budget) {
        score += 25;
        alasan.push('Tarif sesuai budget');
      } else if (f.tarifMinimum <= budget * 1.2) {
        score += 10;
      } else {
        return null; // Above client budget threshold
      }

      // 3. Rating & riwayat pekerjaan (bobot 20)
      if (f.pekerjaanSelesai > 0) {
        score += Math.round((f.ratingRataRata / 5) * 16) + Math.min(4, f.pekerjaanSelesai);
        alasan.push(`Rating ${f.ratingRataRata.toFixed(1)} (${f.pekerjaanSelesai} proyek)`);
      } else {
        score += 10;
        alasan.push('Mahasiswa terverifikasi siap proyek pertama');
      }

      // 4. Kedekatan lokasi Malang (bobot 10)
      const normLocClient = lokasiKlien.toLowerCase();
      const normLocFree = f.lokasi.toLowerCase();
      if (normLocClient && normLocFree.includes('malang') && normLocClient.includes('malang')) {
        score += 10;
        if (normLocClient.split(' ').some((w) => w.length > 3 && normLocFree.includes(w))) {
          score += 5;
        }
        alasan.push(`Lokasi dekat (${f.lokasi})`);
      }

      // Penalti jika sedang sibuk
      if (f.ketersediaan === 'sibuk') {
        score -= 20;
        alasan.push('Sedang menandai status sibuk');
      }

      return {
        freelancer: f,
        skorKecocokan: Math.max(0, Math.min(100, score)),
        alasanCocok: alasan,
      };
    })
    .filter((item): item is RankedFreelancer => item !== null)
    .sort((a, b) => b.skorKecocokan - a.skorKecocokan);

  return scored.slice(0, 5);
};
