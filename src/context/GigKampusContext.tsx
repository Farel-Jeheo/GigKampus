import React, { createContext, useContext, useState } from 'react';
import {
  ActiveSession,
  AdminAccount,
  AdminLog,
  ClientProfile,
  FreelancerProfile,
  Job,
  PayoutRequest,
  PayoutStatus,
  PlatformConfig,
  PortfolioItem,
  StructuredBrief,
  UserRole,
  GigCategory,
} from '../types/gigkampus';
import {
  INITIAL_ADMIN_LOGS,
  INITIAL_ADMINS,
  INITIAL_CLIENTS,
  INITIAL_CONFIG,
  INITIAL_FREELANCERS,
  INITIAL_JOBS,
  INITIAL_PAYOUTS,
} from '../data/seedData';

interface GigKampusContextValue {
  session: ActiveSession | null;
  admins: AdminAccount[];
  clients: ClientProfile[];
  freelancers: FreelancerProfile[];
  jobs: Job[];
  payouts: PayoutRequest[];
  config: PlatformConfig;
  adminLogs: AdminLog[];
  toastMessage: { text: string; type: 'success' | 'info' | 'error' } | null;
  clearToast: () => void;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;

  // Auth & Role Switch
  loginWithPhoneOtp: (params: {
    phone: string;
    token: string;
    nama?: string;
    role?: UserRole;
    namaUsaha?: string;
    lokasi?: string;
    ktmNim?: string;
    programStudi?: string;
  }) => ActiveSession;
  loginWithGoogleAccount: (params: {
    email: string;
    displayName: string;
    token: string;
    role?: UserRole;
    userId?: string;
  }) => ActiveSession;
  switchDemoUser: (role: UserRole, userId?: string) => void;
  logout: () => void;

  // Client Actions
  createJob: (params: {
    kategori: GigCategory;
    kebutuhanAwal: string;
    lokasi: string;
    budget: number;
    brief: StructuredBrief;
    briefDisetujui: boolean;
    asDraft?: boolean;
  }) => Job;
  updateJobBrief: (jobId: string, brief: StructuredBrief, approve: boolean) => void;
  sendOfferToFreelancer: (jobId: string, freelancerId: string) => void;
  cancelOfferAndReopen: (jobId: string) => void;
  respondDeadlineProposal: (jobId: string, approve: boolean) => void;
  payEscrow: (jobId: string, metodePembayaran: string) => void;
  cancelExpiredEscrow: (jobId: string) => void;
  requestRevision: (jobId: string, catatanRevisi: string) => void;
  approveJob: (jobId: string, isAuto?: boolean) => void;
  submitReview: (jobId: string, rating: number, ulasan: string) => void;

  // Shared Job Actions
  addJobComment: (
    jobId: string,
    isi: string,
    actorOverride?: { id: string; nama: string; peran: UserRole }
  ) => void;
  reportDispute: (
    jobId: string,
    alasan: string,
    buktiTeks: string,
    buktiGambar?: string,
    actorOverride?: { id: string; nama: string; peran: 'klien' | 'freelancer' }
  ) => void;

  // Freelancer Actions
  submitKtmVerification: (freelancerId: string, ktmNim: string, ktmImageUrl: string) => void;
  updateFreelancerProfile: (
    freelancerId: string,
    updates: Partial<
      Pick<
        FreelancerProfile,
        'nama' | 'avatarUrl' | 'universitas' | 'programStudi' | 'semester' | 'lokasi' | 'keahlian' | 'tarifMinimum' | 'ketersediaan' | 'bio' | 'portofolio'
      >
    >,
    silent?: boolean
  ) => void;
  addPortfolioItem: (freelancerId: string, item: Omit<PortfolioItem, 'id'>) => void;
  removePortfolioItem: (freelancerId: string, itemId: string) => void;
  respondToOffer: (
    jobId: string,
    action: 'terima' | 'tolak' | 'usul_tenggat',
    usulanHari?: number,
    alasanUsulan?: string
  ) => void;
  applyToOpenJob: (jobId: string, freelancerId: string) => void;
  submitDeliverable: (
    jobId: string,
    payload: { tautan: string; namaFile?: string; ukuranFile?: string; catatan: string; terlambat?: boolean }
  ) => void;
  requestPayout: (
    freelancerId: string,
    payload: { nominal: number; metode: string; tujuanNomor: string; atasNama: string }
  ) => boolean;

  // Admin Actions
  adminVerifyKtm: (freelancerId: string, approve: boolean, alasanPenolakan?: string) => void;
  adminVerifyAdminKtm: (adminId: string, approve: boolean, alasanPenolakan?: string) => void;
  adminResolveDispute: (
    jobId: string,
    hasil: 'ke_freelancer' | 'ke_klien' | 'dibagi',
    persenFreelancer: number,
    alasanKeputusan: string
  ) => void;
  adminUpdatePayout: (payoutId: string, nextStatus: PayoutStatus) => void;
  adminUpdateConfig: (nextConfig: PlatformConfig) => void;
  resetDemoData: () => void;
}

const GigKampusContext = createContext<GigKampusContextValue | null>(null);

const nowFormatted = (): string => {
  return new Date().toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) + ' WIB';
};

export const GigKampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default logged in as Bu Ratna for immediate exploration, or user can logout & test OTP
  const [session, setSession] = useState<ActiveSession | null>({
    role: 'klien',
    userId: 'client-ratna',
    nama: 'Bu Ratna',
    hp: '081234567801',
    token: 'demo-session-ratna',
  });

  const [admins, setAdmins] = useState<AdminAccount[]>(INITIAL_ADMINS);
  const [clients, setClients] = useState<ClientProfile[]>(INITIAL_CLIENTS);
  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>(INITIAL_FREELANCERS);
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [payouts, setPayouts] = useState<PayoutRequest[]>(INITIAL_PAYOUTS);
  const [config, setConfig] = useState<PlatformConfig>(INITIAL_CONFIG);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>(INITIAL_ADMIN_LOGS);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
  };

  const clearToast = () => setToastMessage(null);

  const appendAdminLog = (kategori: AdminLog['kategori'], ringkasan: string, detail: string) => {
    setAdminLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        waktu: nowFormatted(),
        kategori,
        ringkasan,
        detail,
      },
      ...prev,
    ]);
  };

  const loginWithPhoneOtp: GigKampusContextValue['loginWithPhoneOtp'] = ({
    phone,
    token,
    nama,
    role,
    namaUsaha,
    lokasi,
    ktmNim,
    programStudi,
  }) => {
    const existingClient = clients.find((c) => c.hp === phone);
    if (existingClient && (!role || role === 'klien')) {
      const next: ActiveSession = {
        role: 'klien',
        userId: existingClient.id,
        nama: existingClient.nama,
        hp: existingClient.hp,
        token,
      };
      setSession(next);
      showToast(`Selamat datang kembali, ${existingClient.nama}.`);
      return next;
    }

    const existingFreelancer = freelancers.find((f) => f.hp === phone);
    if (existingFreelancer && (!role || role === 'freelancer')) {
      const next: ActiveSession = {
        role: 'freelancer',
        userId: existingFreelancer.id,
        nama: existingFreelancer.nama,
        hp: existingFreelancer.hp,
        token,
      };
      setSession(next);
      showToast(`Selamat datang kembali, ${existingFreelancer.nama}.`);
      return next;
    }

    const chosenRole: UserRole = role === 'freelancer' ? 'freelancer' : 'klien';
    const cleanName = (nama || '').trim() || (chosenRole === 'klien' ? 'Pemilik UMKM Baru' : 'Mahasiswa Baru');
    const cleanLoc = (lokasi || '').trim() || 'Malang';

    if (chosenRole === 'klien') {
      const newClient: ClientProfile = {
        id: `client-${Date.now()}`,
        nama: cleanName,
        namaUsaha: (namaUsaha || '').trim() || `Usaha ${cleanName}`,
        hp: phone,
        lokasi: cleanLoc,
        jenisUsaha: 'UMKM Lokal',
      };
      setClients((prev) => [newClient, ...prev]);
      const next: ActiveSession = {
        role: 'klien',
        userId: newClient.id,
        nama: newClient.nama,
        hp: phone,
        token,
      };
      setSession(next);
      showToast(`Akun Klien UMKM "${newClient.nama}" berhasil dibuat.`);
      return next;
    } else {
      const newFree: FreelancerProfile = {
        id: `free-${Date.now()}`,
        nama: cleanName,
        hp: phone,
        universitas: 'Sistem Informasi',
        programStudi: (programStudi || '').trim() || 'S1 Sistem Informasi',
        semester: 5,
        lokasi: cleanLoc,
        keahlian: ['Konten Media Sosial'],
        tarifMinimum: 75000,
        statusVerifikasi: 'belum_unggah',
        ktmNim: (ktmNim || '').trim() || undefined,
        ketersediaan: 'tersedia',
        bio: 'Mahasiswa aktif yang siap membantu kebutuhan konten digital UMKM.',
        portofolio: [],
        ulasan: [],
        saldoTersedia: 0,
        totalPenghasilan: 0,
        pekerjaanSelesai: 0,
        ratingRataRata: 0,
      };
      setFreelancers((prev) => [newFree, ...prev]);
      const next: ActiveSession = {
        role: 'freelancer',
        userId: newFree.id,
        nama: newFree.nama,
        hp: phone,
        token,
      };
      setSession(next);
      showToast(`Akun Freelancer "${newFree.nama}" dibuat. Silakan unggah KTM untuk verifikasi.`);
      return next;
    }
  };

  const loginWithGoogleAccount: GigKampusContextValue['loginWithGoogleAccount'] = ({
    email,
    displayName,
    token,
    role,
    userId,
  }) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (userId) {
      if (role === 'admin') {
        const adm = admins.find((a) => a.id === userId) || admins[0];
        const next: ActiveSession = {
          role: 'admin',
          userId: adm.id,
          nama: adm.nama,
          hp: adm.hp,
          email: normalizedEmail,
          token,
        };
        setSession(next);
        showToast(`Masuk dengan Akun Google (${normalizedEmail}) sebagai Admin ${adm.nama}.`);
        return next;
      }
      if (role === 'freelancer') {
        const free = freelancers.find((f) => f.id === userId) || freelancers[0];
        const next: ActiveSession = {
          role: 'freelancer',
          userId: free.id,
          nama: free.nama,
          hp: free.hp,
          email: normalizedEmail,
          token,
        };
        setSession(next);
        showToast(`Masuk dengan Akun Google (${normalizedEmail}) sebagai Freelancer ${free.nama}.`);
        return next;
      }
      const cli = clients.find((c) => c.id === userId) || clients[0];
      const next: ActiveSession = {
        role: 'klien',
        userId: cli.id,
        nama: cli.nama,
        hp: cli.hp,
        email: normalizedEmail,
        token,
      };
      setSession(next);
      showToast(`Masuk dengan Akun Google (${normalizedEmail}) sebagai ${cli.nama}.`);
      return next;
    }

    const cleanName = displayName.trim() || 'Pengguna Google';
    const matchedFreelancer = freelancers.find((f) => f.nama.toLowerCase() === cleanName.toLowerCase());
    if (matchedFreelancer && role !== 'klien') {
      const next: ActiveSession = {
        role: 'freelancer',
        userId: matchedFreelancer.id,
        nama: matchedFreelancer.nama,
        hp: matchedFreelancer.hp,
        email: normalizedEmail,
        token,
      };
      setSession(next);
      showToast(`Berhasil masuk sebagai ${matchedFreelancer.nama}.`);
      return next;
    }

    const chosenRole: UserRole = role === 'freelancer' ? 'freelancer' : 'klien';

    if (chosenRole === 'freelancer') {
      const existingFree = freelancers.find((f) => f.nama.toLowerCase() === cleanName.toLowerCase());
      if (existingFree) {
        const next: ActiveSession = {
          role: 'freelancer',
          userId: existingFree.id,
          nama: existingFree.nama,
          hp: existingFree.hp,
          email: normalizedEmail,
          token,
        };
        setSession(next);
        showToast(`Berhasil masuk dengan Akun Google (${normalizedEmail}).`);
        return next;
      }

      const newFree: FreelancerProfile = {
        id: `free-${Date.now()}`,
        nama: cleanName,
        hp: '-',
        universitas: 'Sistem Informasi',
        programStudi: 'S1 Sistem Informasi',
        semester: 5,
        lokasi: 'Malang',
        keahlian: ['Konten Media Sosial'],
        tarifMinimum: 75000,
        statusVerifikasi: 'belum_unggah',
        ketersediaan: 'tersedia',
        bio: `Akun terdaftar dengan ${normalizedEmail}.`,
        portofolio: [],
        ulasan: [],
        saldoTersedia: 0,
        totalPenghasilan: 0,
        pekerjaanSelesai: 0,
        ratingRataRata: 0,
      };
      setFreelancers((prev) => [newFree, ...prev]);
      const next: ActiveSession = {
        role: 'freelancer',
        userId: newFree.id,
        nama: newFree.nama,
        hp: normalizedEmail,
        email: normalizedEmail,
        token,
      };
      setSession(next);
      showToast(`Akun Google ${normalizedEmail} berhasil terdaftar dan masuk.`);
      return next;
    }

    const existingClient = clients.find(
      (c) => c.hp === normalizedEmail || c.nama.toLowerCase() === cleanName.toLowerCase()
    );
    if (existingClient) {
      const next: ActiveSession = {
        role: 'klien',
        userId: existingClient.id,
        nama: existingClient.nama,
        hp: existingClient.hp,
        email: normalizedEmail,
        token,
      };
      setSession(next);
      showToast(`Berhasil masuk dengan Akun Google (${normalizedEmail}).`);
      return next;
    }

    const newClient: ClientProfile = {
      id: `client-${Date.now()}`,
      nama: cleanName,
      namaUsaha: `Usaha ${cleanName}`,
      hp: normalizedEmail,
      lokasi: 'Malang',
      jenisUsaha: 'UMKM Lokal',
    };
    setClients((prev) => [newClient, ...prev]);
    const next: ActiveSession = {
      role: 'klien',
      userId: newClient.id,
      nama: newClient.nama,
      hp: normalizedEmail,
      email: normalizedEmail,
      token,
    };
    setSession(next);
    showToast(`Akun Google ${normalizedEmail} berhasil terdaftar dan masuk.`);
    return next;
  };

  const switchDemoUser = (role: UserRole, userId?: string) => {
    if (role === 'admin') {
      const targetAdmin = admins.find((a) => a.id === userId) || admins[0];
      setSession({
        role: 'admin',
        userId: targetAdmin.id,
        nama: targetAdmin.nama,
        hp: targetAdmin.hp,
        token: `demo-session-${targetAdmin.id}`,
      });
      showToast(`Beralih ke akun Admin: ${targetAdmin.nama} (NIM ${targetAdmin.nim}).`, 'info');
      return;
    }
    if (role === 'klien') {
      const client = clients.find((c) => c.id === userId) || clients[0];
      setSession({
        role: 'klien',
        userId: client.id,
        nama: client.nama,
        hp: client.hp,
        token: `demo-session-${client.id}`,
      });
      showToast(`Beralih ke akun Klien: ${client.nama} (${client.namaUsaha}).`, 'info');
      return;
    }
    const freelancer = freelancers.find((f) => f.id === userId) || freelancers[0];
    setSession({
      role: 'freelancer',
      userId: freelancer.id,
      nama: freelancer.nama,
      hp: freelancer.hp,
      token: `demo-session-${freelancer.id}`,
    });
    showToast(`Beralih ke akun Mahasiswa: ${freelancer.nama}.`, 'info');
  };

  const logout = () => {
    setSession(null);
    showToast('Sesi Anda telah berakhir.', 'info');
  };

  const createJob: GigKampusContextValue['createJob'] = ({
    kategori,
    kebutuhanAwal,
    lokasi,
    budget,
    brief,
    briefDisetujui,
    asDraft,
  }) => {
    const activeClient = clients.find((c) => c.id === session?.userId) || clients[0];
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + (brief.tenggatHari || 3));

    const newJob: Job = {
      id: `job-${Date.now()}`,
      klienId: activeClient.id,
      klienNama: activeClient.nama,
      klienUsaha: activeClient.namaUsaha,
      kategori,
      kebutuhanAwal,
      lokasi: lokasi || activeClient.lokasi,
      budget,
      brief,
      briefDisetujui: asDraft ? false : briefDisetujui,
      status: asDraft ? 'draf' : 'terbuka',
      biayaLayananEscrow: config.biayaLayananEscrow,
      persentaseKomisi: config.komisiPersen,
      danaDitahan: 0,
      revisiTerpakai: 0,
      hasilKarya: [],
      komentar: [],
      dibuatPada: nowFormatted(),
      diperbaruiPada: nowFormatted(),
      tenggatTanggal: deadlineDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    setJobs((prev) => [newJob, ...prev]);
    showToast(asDraft ? 'Kebutuhan disimpan sebagai draf.' : 'Brief disetujui & siap memilih freelancer rekomendasi.');
    return newJob;
  };

  const updateJobBrief = (jobId: string, brief: StructuredBrief, approve: boolean) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              brief,
              briefDisetujui: approve,
              status: approve && j.status === 'draf' ? 'terbuka' : j.status,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast(approve ? 'Brief diperbarui dan disetujui.' : 'Draf brief disimpan.');
  };

  const sendOfferToFreelancer = (jobId: string, freelancerId: string) => {
    const target = freelancers.find((f) => f.id === freelancerId);
    if (!target || target.statusVerifikasi !== 'terverifikasi') {
      showToast('Hanya mahasiswa terverifikasi yang dapat menerima tawaran.', 'error');
      return;
    }

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              freelancerId: target.id,
              freelancerNama: target.nama,
              status: 'menunggu_konfirmasi',
              sudahAjukanUbahTenggat: false,
              tenggatUsulanHari: undefined,
              alasanUsulanTenggat: undefined,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast(`Tawaran terkirim ke ${target.nama}. Menunggu konfirmasi sesuai jadwal kuliahnya.`);
  };

  const cancelOfferAndReopen = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId && j.status === 'menunggu_konfirmasi'
          ? {
              ...j,
              status: 'terbuka',
              freelancerId: undefined,
              freelancerNama: undefined,
              sudahAjukanUbahTenggat: false,
              tenggatUsulanHari: undefined,
              alasanUsulanTenggat: undefined,
              tenggatUsulanDisetujui: undefined,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Tawaran dibatalkan. Silakan pilih freelancer lain dari rekomendasi.', 'info');
  };

  const respondDeadlineProposal = (jobId: string, approve: boolean) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        if (approve && j.tenggatUsulanHari) {
          const nextDeadline = new Date();
          nextDeadline.setDate(nextDeadline.getDate() + j.tenggatUsulanHari);
          return {
            ...j,
            brief: { ...j.brief, tenggatHari: j.tenggatUsulanHari },
            tenggatTanggal: nextDeadline.toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
            tenggatUsulanDisetujui: true,
            status: 'menunggu_pembayaran',
            diperbaruiPada: nowFormatted(),
          };
        }
        return {
          ...j,
          tenggatUsulanDisetujui: false,
          status: 'terbuka',
          freelancerId: undefined,
          freelancerNama: undefined,
          diperbaruiPada: nowFormatted(),
        };
      })
    );
    showToast(
      approve
        ? 'Perubahan tenggat disetujui. Lanjutkan pembayaran ke Escrow.'
        : 'Usulan tenggat ditolak. Pekerjaan kembali terbuka untuk freelancer lain.',
      approve ? 'success' : 'info'
    );
  };

  const payEscrow = (jobId: string, metodePembayaran: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'dikerjakan',
              metodePembayaran,
              biayaLayananEscrow: config.biayaLayananEscrow,
              persentaseKomisi: config.komisiPersen,
              danaDitahan: j.budget,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Pembayaran berhasil diverifikasi. Dana ditahan aman di Escrow GigKampus.');
  };

  const cancelExpiredEscrow = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'dibatalkan',
              danaDitahan: 0,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Pembayaran kedaluwarsa/dibatalkan. Tidak ada dana yang tertahan.', 'info');
  };

  const requestRevision = (jobId: string, catatanRevisi: string) => {
    const targetJob = jobs.find((j) => j.id === jobId);
    if (!targetJob) return;
    if (targetJob.revisiTerpakai >= targetJob.brief.jumlahRevisi) {
      showToast('Batas revisi pada brief sudah habis. Setujui hasil atau gunakan Laporkan Masalah.', 'error');
      return;
    }

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'revisi',
              revisiTerpakai: j.revisiTerpakai + 1,
              komentar: [
                ...j.komentar,
                {
                  id: `com-${Date.now()}`,
                  pengirimId: j.klienId,
                  pengirimNama: j.klienNama,
                  pengirimPeran: 'klien',
                  isi: `[Permintaan Revisi #${j.revisiTerpakai + 1}] ${catatanRevisi}`,
                  waktu: nowFormatted(),
                },
              ],
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Permintaan revisi dikirim ke freelancer.');
  };

  const approveJob = (jobId: string, isAuto = false) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job || !job.freelancerId) return;

    const komisiNominal = Math.round((job.danaDitahan * job.persentaseKomisi) / 100);
    const netAmount = Math.max(0, job.danaDitahan - komisiNominal);

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'selesai',
              komentar: isAuto
                ? [
                    ...j.komentar,
                    {
                      id: `com-${Date.now()}`,
                      pengirimId: 'system',
                      pengirimNama: 'Sistem Escrow GigKampus',
                      pengirimPeran: 'admin',
                      isi: 'Klien tidak merespons dalam 3x24 jam setelah pengingat. Hasil disetujui otomatis dan dana diteruskan ke freelancer.',
                      waktu: nowFormatted(),
                    },
                  ]
                : j.komentar,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );

    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === job.freelancerId
          ? {
              ...f,
              saldoTersedia: f.saldoTersedia + netAmount,
              totalPenghasilan: f.totalPenghasilan + netAmount,
              pekerjaanSelesai: f.pekerjaanSelesai + 1,
            }
          : f
      )
    );

    showToast(
      isAuto
        ? `Persetujuan otomatis 3x24 jam dijalankan. Saldo bersih Rp${netAmount.toLocaleString('id-ID')} masuk ke freelancer.`
        : `Hasil disetujui! Dana bersih Rp${netAmount.toLocaleString('id-ID')} diteruskan ke saldo ${job.freelancerNama}.`
    );
  };

  const submitReview = (jobId: string, rating: number, ulasan: string) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job || !job.freelancerId || job.status !== 'selesai' || job.ratingDiberikan) return;

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              ratingDiberikan: rating,
              ulasanDiberikan: ulasan,
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );

    setFreelancers((prev) =>
      prev.map((f) => {
        if (f.id !== job.freelancerId) return f;
        const newReview = {
          id: `rev-${Date.now()}`,
          jobId: job.id,
          jobJudul: job.brief.judulRingkas,
          klienNama: job.klienNama,
          klienUsaha: job.klienUsaha,
          rating,
          ulasan,
          tanggal: nowFormatted(),
        };
        const allReviews = [newReview, ...f.ulasan];
        const avg = allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;
        return {
          ...f,
          ulasan: allReviews,
          ratingRataRata: Number(avg.toFixed(2)),
        };
      })
    );

    showToast('Rating & ulasan tersimpan ke portofolio publik freelancer.');
  };

  const addJobComment: GigKampusContextValue['addJobComment'] = (jobId, isi, actorOverride) => {
    const actorId = actorOverride?.id || session?.userId;
    const actorNama = actorOverride?.nama || session?.nama;
    const actorPeran = actorOverride?.peran || session?.role;
    if (!isi.trim() || !actorId || !actorNama || !actorPeran) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              komentar: [
                ...j.komentar,
                {
                  id: `com-${Date.now()}`,
                  pengirimId: actorId,
                  pengirimNama: actorNama,
                  pengirimPeran: actorPeran,
                  isi: isi.trim(),
                  waktu: nowFormatted(),
                },
              ],
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
  };

  const reportDispute: GigKampusContextValue['reportDispute'] = (
    jobId,
    alasan,
    buktiTeks,
    buktiGambar,
    actorOverride
  ) => {
    const actorId = actorOverride?.id || session?.userId;
    const actorNama = actorOverride?.nama || session?.nama;
    const role: 'klien' | 'freelancer' =
      actorOverride?.peran || (session?.role === 'freelancer' ? 'freelancer' : 'klien');
    if (!actorId || !actorNama) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'sengketa',
              sengketa: {
                id: `disp-${Date.now()}`,
                pelaporId: actorId,
                pelaporNama: actorNama,
                pelaporPeran: role,
                alasan,
                buktiTeks,
                buktiGambar,
                waktuLapor: nowFormatted(),
                status: 'terbuka',
              },
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Laporan masalah dikirim. Dana tetap ditahan di escrow & persetujuan otomatis dihentikan.', 'info');
  };

  const submitKtmVerification = (freelancerId: string, ktmNim: string, ktmImageUrl: string) => {
    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === freelancerId
          ? {
              ...f,
              ktmNim,
              ktmImageUrl,
              statusVerifikasi: 'menunggu',
              alasanPenolakanKtm: undefined,
            }
          : f
      )
    );
    showToast('Foto KTM berhasil diunggah. Menunggu pemeriksaan Admin maksimal 1x24 jam.');
  };

  const updateFreelancerProfile: GigKampusContextValue['updateFreelancerProfile'] = (
    freelancerId,
    updates,
    silent = false
  ) => {
    setFreelancers((prev) => prev.map((f) => (f.id === freelancerId ? { ...f, ...updates } : f)));
    if (updates.nama) {
      const nextNama = updates.nama;
      setJobs((prev) =>
        prev.map((j) => (j.freelancerId === freelancerId ? { ...j, freelancerNama: nextNama } : j))
      );
      setSession((prev) =>
        prev && prev.role === 'freelancer' && prev.userId === freelancerId
          ? { ...prev, nama: nextNama }
          : prev
      );
    }
    if (!silent) {
      showToast('Profil & pengaturan portofolio diperbarui.');
    }
  };

  const addPortfolioItem = (freelancerId: string, item: Omit<PortfolioItem, 'id'>) => {
    setFreelancers((prev) =>
      prev.map((f) => {
        if (f.id !== freelancerId) return f;
        if (f.portofolio.length >= 10) {
          showToast('Maksimal 10 contoh karya pada profil MVP.', 'error');
          return f;
        }
        return {
          ...f,
          portofolio: [{ ...item, id: `port-${Date.now()}` }, ...f.portofolio],
        };
      })
    );
    showToast('Contoh karya ditambahkan ke portofolio.');
  };

  const removePortfolioItem = (freelancerId: string, itemId: string) => {
    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === freelancerId
          ? { ...f, portofolio: f.portofolio.filter((p) => p.id !== itemId) }
          : f
      )
    );
    showToast('Karya dihapus dari portofolio.', 'info');
  };

  const respondToOffer: GigKampusContextValue['respondToOffer'] = (
    jobId,
    action,
    usulanHari,
    alasanUsulan
  ) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        if (action === 'terima') {
          return {
            ...j,
            status: 'menunggu_pembayaran',
            diperbaruiPada: nowFormatted(),
          };
        }
        if (action === 'tolak') {
          return {
            ...j,
            status: 'terbuka',
            freelancerId: undefined,
            freelancerNama: undefined,
            diperbaruiPada: nowFormatted(),
          };
        }
        return {
          ...j,
          tenggatUsulanHari: usulanHari,
          alasanUsulanTenggat: alasanUsulan,
          sudahAjukanUbahTenggat: true,
          diperbaruiPada: nowFormatted(),
        };
      })
    );

    if (action === 'terima') {
      showToast('Tawaran diterima! Menunggu klien menyelesaikan pembayaran Escrow.');
    } else if (action === 'tolak') {
      showToast('Tawaran ditolak. Pekerjaan dikembalikan ke daftar terbuka.', 'info');
    } else {
      showToast('Usulan perubahan tenggat dikirim ke klien untuk disetujui.');
    }
  };

  const applyToOpenJob = (jobId: string, freelancerId: string) => {
    const free = freelancers.find((f) => f.id === freelancerId);
    if (!free || free.statusVerifikasi !== 'terverifikasi') {
      showToast('Akun mahasiswa harus terverifikasi sebelum mengambil pekerjaan terbuka.', 'error');
      return;
    }
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId && j.status === 'terbuka'
          ? {
              ...j,
              freelancerId: free.id,
              freelancerNama: free.nama,
              status: 'menunggu_pembayaran',
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Anda mengambil pekerjaan terbuka! Menunggu klien melakukan pembayaran Escrow.');
  };

  const submitDeliverable: GigKampusContextValue['submitDeliverable'] = (jobId, payload) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'menunggu_review',
              hasilKarya: [
                {
                  tautan: payload.tautan,
                  namaFile: payload.namaFile,
                  ukuranFile: payload.ukuranFile,
                  catatan: payload.catatan,
                  waktuKirim: nowFormatted(),
                  terlambat: Boolean(payload.terlambat),
                },
                ...j.hasilKarya,
              ],
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );
    showToast('Hasil pekerjaan dikirim. Menunggu review klien (maksimal 3x24 jam).');
  };

  const requestPayout: GigKampusContextValue['requestPayout'] = (freelancerId, payload) => {
    const free = freelancers.find((f) => f.id === freelancerId);
    if (!free) return false;
    if (payload.nominal < config.minPenarikan) {
      showToast(`Minimum penarikan adalah Rp${config.minPenarikan.toLocaleString('id-ID')}.`, 'error');
      return false;
    }
    if (payload.nominal > free.saldoTersedia) {
      showToast('Saldo tersedia tidak mencukupi.', 'error');
      return false;
    }

    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === freelancerId ? { ...f, saldoTersedia: f.saldoTersedia - payload.nominal } : f
      )
    );

    const req: PayoutRequest = {
      id: `pay-${Date.now()}`,
      freelancerId,
      freelancerNama: free.nama,
      nominal: payload.nominal,
      metode: payload.metode,
      tujuanNomor: payload.tujuanNomor,
      atasNama: payload.atasNama,
      status: 'diajukan',
      waktuAjukan: nowFormatted(),
    };

    setPayouts((prev) => [req, ...prev]);
    showToast('Pengajuan pencairan dana berhasil dicatat dalam antrean Admin.');
    return true;
  };

  const adminVerifyKtm = (freelancerId: string, approve: boolean, alasanPenolakan?: string) => {
    const free = freelancers.find((f) => f.id === freelancerId);
    if (!free) return;
    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === freelancerId
          ? {
              ...f,
              statusVerifikasi: approve ? 'terverifikasi' : 'ditolak',
              alasanPenolakanKtm: approve ? undefined : alasanPenolakan || 'Foto KTM tidak terbaca jelas.',
            }
          : f
      )
    );
    appendAdminLog(
      'verifikasi',
      `${approve ? 'Menyetujui' : 'Menolak'} KTM: ${free.nama}`,
      approve
        ? `NIM ${free.ktmNim || '-'} (${free.universitas}) aktif.`
        : `Alasan penolakan: ${alasanPenolakan || 'Foto KTM tidak jelas.'}`
    );
    showToast(`Status verifikasi ${free.nama} diubah menjadi ${approve ? 'Terverifikasi' : 'Ditolak'}.`);
  };

  const adminVerifyAdminKtm = (adminId: string, approve: boolean, alasanPenolakan?: string) => {
    const target = admins.find((a) => a.id === adminId);
    if (!target) return;
    setAdmins((prev) =>
      prev.map((a) =>
        a.id === adminId
          ? {
              ...a,
              statusVerifikasi: approve ? 'terverifikasi' : 'ditolak',
              alasanPenolakanKtm: approve ? undefined : alasanPenolakan || 'Foto KTM tidak terbaca jelas.',
            }
          : a
      )
    );
    appendAdminLog(
      'verifikasi',
      `${approve ? 'Menyetujui' : 'Menolak'} KTM: ${target.nama}`,
      approve
        ? `NIM ${target.nim} (${target.programStudi}) aktif.`
        : `Alasan penolakan: ${alasanPenolakan || 'Foto KTM tidak jelas.'}`
    );
    showToast(`Status verifikasi ${target.nama} (NIM ${target.nim}) diubah menjadi ${approve ? 'Terverifikasi' : 'Ditolak'}.`);
  };

  const adminResolveDispute = (
    jobId: string,
    hasil: 'ke_freelancer' | 'ke_klien' | 'dibagi',
    persenFreelancer: number,
    alasanKeputusan: string
  ) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job || !job.sengketa) return;

    const cleanPercent = hasil === 'ke_freelancer' ? 100 : hasil === 'ke_klien' ? 0 : persenFreelancer;
    const grossToFreelancer = Math.round((job.danaDitahan * cleanPercent) / 100);
    const komisi = Math.round((grossToFreelancer * job.persentaseKomisi) / 100);
    const netToFreelancer = Math.max(0, grossToFreelancer - komisi);

    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId && j.sengketa
          ? {
              ...j,
              status: 'selesai',
              sengketa: {
                ...j.sengketa,
                status: 'diputuskan',
                keputusanAdmin: {
                  hasil,
                  persenFreelancer: cleanPercent,
                  alasanKeputusan,
                  waktuKeputusan: nowFormatted(),
                },
              },
              komentar: [
                ...j.komentar,
                {
                  id: `com-${Date.now()}`,
                  pengirimId: session?.role === 'admin' ? session.userId : 'admin-farel',
                  pengirimNama: session?.role === 'admin' ? `${session.nama} (Admin)` : 'Farel (Admin)',
                  pengirimPeran: 'admin',
                  isi: `[Keputusan Sengketa] Alokasi dana: ${cleanPercent}% ke Freelancer, ${
                    100 - cleanPercent
                  }% ke Klien. Alasan: ${alasanKeputusan}`,
                  waktu: nowFormatted(),
                },
              ],
              diperbaruiPada: nowFormatted(),
            }
          : j
      )
    );

    if (job.freelancerId && netToFreelancer > 0) {
      setFreelancers((prev) =>
        prev.map((f) =>
          f.id === job.freelancerId
            ? {
                ...f,
                saldoTersedia: f.saldoTersedia + netToFreelancer,
                totalPenghasilan: f.totalPenghasilan + netToFreelancer,
              }
            : f
        )
      );
    }

    appendAdminLog(
      'sengketa',
      `Putusan Sengketa "${job.brief.judulRingkas}"`,
      `Keputusan: ${cleanPercent}% Freelancer / ${100 - cleanPercent}% Klien. Alasan: ${alasanKeputusan}`
    );
    showToast('Keputusan sengketa disimpan dan dana escrow telah didistribusikan.');
  };

  const adminUpdatePayout = (payoutId: string, nextStatus: PayoutStatus) => {
    const target = payouts.find((p) => p.id === payoutId);
    if (!target) return;

    setPayouts((prev) =>
      prev.map((p) =>
        p.id === payoutId
          ? {
              ...p,
              status: nextStatus,
              waktuSelesai: nextStatus === 'berhasil' ? nowFormatted() : p.waktuSelesai,
            }
          : p
      )
    );

    appendAdminLog(
      'pencairan',
      `Status pencairan ${target.freelancerNama} -> ${nextStatus.toUpperCase()}`,
      `Nominal Rp${target.nominal.toLocaleString('id-ID')} ke ${target.metode} (${target.tujuanNomor}).`
    );
    showToast(`Status pencairan diperbarui menjadi "${nextStatus}".`);
  };

  const adminUpdateConfig = (nextConfig: PlatformConfig) => {
    setConfig(nextConfig);
    appendAdminLog(
      'parameter',
      'Parameter platform diperbarui',
      `Komisi ${nextConfig.komisiPersen}%, Biaya Escrow Rp${nextConfig.biayaLayananEscrow.toLocaleString(
        'id-ID'
      )}, Budget Rp${nextConfig.budgetMin.toLocaleString('id-ID')}–Rp${nextConfig.budgetMax.toLocaleString(
        'id-ID'
      )}, Min Tarik Rp${nextConfig.minPenarikan.toLocaleString('id-ID')}.`
    );
    showToast('Parameter komisi, escrow, dan batas budget berhasil diperbarui.');
  };

  const resetDemoData = () => {
    setAdmins(INITIAL_ADMINS);
    setClients(INITIAL_CLIENTS);
    setFreelancers(INITIAL_FREELANCERS);
    setJobs(INITIAL_JOBS);
    setPayouts(INITIAL_PAYOUTS);
    setConfig(INITIAL_CONFIG);
    setAdminLogs(INITIAL_ADMIN_LOGS);
    showToast('Data simulasi dikembalikan ke kondisi awal.', 'info');
  };

  return (
    <GigKampusContext.Provider
      value={{
        session,
        admins,
        clients,
        freelancers,
        jobs,
        payouts,
        config,
        adminLogs,
        toastMessage,
        clearToast,
        showToast,
        loginWithPhoneOtp,
        loginWithGoogleAccount,
        switchDemoUser,
        logout,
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
        submitKtmVerification,
        updateFreelancerProfile,
        addPortfolioItem,
        removePortfolioItem,
        respondToOffer,
        applyToOpenJob,
        submitDeliverable,
        requestPayout,
        adminVerifyKtm,
        adminVerifyAdminKtm,
        adminResolveDispute,
        adminUpdatePayout,
        adminUpdateConfig,
        resetDemoData,
      }}
    >
      {children}
    </GigKampusContext.Provider>
  );
};

export const useGigKampus = () => {
  const ctx = useContext(GigKampusContext);
  if (!ctx) throw new Error('useGigKampus must be used within GigKampusProvider');
  return ctx;
};
