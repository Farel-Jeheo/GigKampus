export type UserRole = 'klien' | 'freelancer' | 'admin';

export type GigCategory =
  | 'Desain Poster'
  | 'Foto Produk'
  | 'Konten Media Sosial'
  | 'Admin Toko Online'
  | 'Penulisan Deskripsi Produk';

export type VerificationStatus =
  | 'belum_unggah'
  | 'menunggu'
  | 'terverifikasi'
  | 'ditolak';

export type AvailabilityStatus = 'tersedia' | 'sibuk';

export type JobStatus =
  | 'draf'
  | 'terbuka'
  | 'menunggu_konfirmasi'
  | 'menunggu_pembayaran'
  | 'dikerjakan'
  | 'menunggu_review'
  | 'revisi'
  | 'selesai'
  | 'sengketa'
  | 'dibatalkan';

export type PayoutStatus = 'diajukan' | 'diproses' | 'berhasil';

export interface PortfolioItem {
  id: string;
  judul: string;
  kategori: GigCategory;
  deskripsi: string;
  tautan?: string;
  gambarUrl?: string;
  warnaAksen: string;
}

export interface FreelancerReview {
  id: string;
  jobId: string;
  jobJudul: string;
  klienNama: string;
  klienUsaha: string;
  rating: number;
  ulasan: string;
  tanggal: string;
}

export interface FreelancerProfile {
  id: string;
  nama: string;
  hp: string;
  avatarUrl?: string;
  universitas: string;
  programStudi: string;
  semester: number;
  lokasi: string;
  keahlian: GigCategory[];
  tarifMinimum: number;
  statusVerifikasi: VerificationStatus;
  alasanPenolakanKtm?: string;
  ktmImageUrl?: string;
  ktmNim?: string;
  ketersediaan: AvailabilityStatus;
  bio: string;
  portofolio: PortfolioItem[];
  ulasan: FreelancerReview[];
  saldoTersedia: number;
  totalPenghasilan: number;
  pekerjaanSelesai: number;
  ratingRataRata: number;
}

export interface ClientProfile {
  id: string;
  nama: string;
  namaUsaha: string;
  hp: string;
  avatarUrl?: string;
  lokasi: string;
  jenisUsaha: string;
}

export interface StructuredBrief {
  judulRingkas: string;
  hasilAkhir: string;
  jumlahRevisi: number;
  tenggatHari: number;
  kisaranHargaMin: number;
  kisaranHargaMax: number;
  bahanDariKlien: string[];
  dibuatOlehAI: boolean;
}

export interface JobComment {
  id: string;
  pengirimId: string;
  pengirimNama: string;
  pengirimPeran: UserRole;
  isi: string;
  waktu: string;
}

export interface DeliverableSubmission {
  tautan: string;
  namaFile?: string;
  ukuranFile?: string;
  catatan: string;
  waktuKirim: string;
  terlambat: boolean;
}

export interface DisputeReport {
  id: string;
  pelaporId: string;
  pelaporNama: string;
  pelaporPeran: 'klien' | 'freelancer';
  alasan: string;
  buktiTeks: string;
  buktiGambar?: string;
  waktuLapor: string;
  status: 'terbuka' | 'diputuskan';
  keputusanAdmin?: {
    hasil: 'ke_freelancer' | 'ke_klien' | 'dibagi';
    persenFreelancer: number;
    alasanKeputusan: string;
    waktuKeputusan: string;
  };
}

export interface Job {
  id: string;
  klienId: string;
  klienNama: string;
  klienUsaha: string;
  freelancerId?: string;
  freelancerNama?: string;
  kategori: GigCategory;
  kebutuhanAwal: string;
  lokasi: string;
  budget: number;
  brief: StructuredBrief;
  briefDisetujui: boolean;
  status: JobStatus;
  tenggatUsulanHari?: number;
  alasanUsulanTenggat?: string;
  tenggatUsulanDisetujui?: boolean;
  sudahAjukanUbahTenggat?: boolean;
  metodePembayaran?: string;
  biayaLayananEscrow: number;
  persentaseKomisi: number;
  danaDitahan: number;
  revisiTerpakai: number;
  hasilKarya: DeliverableSubmission[];
  komentar: JobComment[];
  ratingDiberikan?: number;
  ulasanDiberikan?: string;
  sengketa?: DisputeReport;
  dibuatPada: string;
  diperbaruiPada: string;
  tenggatTanggal?: string;
}

export interface PayoutRequest {
  id: string;
  freelancerId: string;
  freelancerNama: string;
  nominal: number;
  metode: string;
  tujuanNomor: string;
  atasNama: string;
  status: PayoutStatus;
  waktuAjukan: string;
  waktuSelesai?: string;
}

export interface PlatformConfig {
  komisiPersen: number;
  biayaLayananEscrow: number;
  budgetMin: number;
  budgetMax: number;
  minPenarikan: number;
}

export interface AdminLog {
  id: string;
  waktu: string;
  kategori: 'verifikasi' | 'sengketa' | 'pencairan' | 'parameter';
  ringkasan: string;
  detail: string;
}

export interface AdminAccount {
  id: string;
  nama: string;
  nim: string;
  programStudi: string;
  hp: string;
  statusVerifikasi: VerificationStatus;
  alasanPenolakanKtm?: string;
}

export interface ActiveSession {
  role: UserRole;
  userId: string;
  nama: string;
  hp: string;
  email?: string;
  token: string;
}
