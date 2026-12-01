import React from 'react';
import { X, ShieldCheck, Star, MapPin, ExternalLink, Briefcase } from 'lucide-react';
import { FreelancerProfile } from '../types/gigkampus';
import { formatRupiah, isSafeHttpUrl } from '../utils/formatters';

interface PortfolioModalProps {
  freelancer: FreelancerProfile | null;
  onClose: () => void;
  onSelectForOffer?: (freelancerId: string) => void;
}

export const PortfolioModal: React.FC<PortfolioModalProps> = ({
  freelancer,
  onClose,
  onSelectForOffer,
}) => {
  if (!freelancer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#111827] border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {freelancer.avatarUrl ? (
              <img
                src={freelancer.avatarUrl}
                alt={freelancer.nama}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-sm font-bold text-blue-300 shrink-0">
                {freelancer.nama.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-white">{freelancer.nama}</h2>
                {freelancer.statusVerifikasi === 'terverifikasi' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    Mahasiswa Terverifikasi
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                {freelancer.programStudi} (Semester {freelancer.semester}) · {freelancer.universitas}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg"
            aria-label="Tutup profil"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-3 gap-4 p-4 bg-[#0B1120] border border-slate-800 rounded-xl">
            <div>
              <p className="text-xs text-slate-400">Rating Klien</p>
              <p className="text-base font-bold text-white tabular-nums flex items-center gap-1 mt-0.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                {freelancer.pekerjaanSelesai > 0 ? freelancer.ratingRataRata.toFixed(1) : 'Baru'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Proyek Selesai</p>
              <p className="text-base font-bold text-white tabular-nums flex items-center gap-1 mt-0.5">
                <Briefcase className="w-4 h-4 text-blue-400" />
                {freelancer.pekerjaanSelesai} proyek
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Tarif Minimum</p>
              <p className="text-base font-bold font-mono text-white tabular-nums mt-0.5">
                {formatRupiah(freelancer.tarifMinimum)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-300 leading-relaxed">{freelancer.bio}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {freelancer.lokasi}
              </span>
              <span aria-hidden="true">·</span>
              <span>Keahlian: {freelancer.keahlian.join(', ')}</span>
              <span aria-hidden="true">·</span>
              <span>Status: {freelancer.ketersediaan === 'tersedia' ? 'Tersedia' : 'Sedang Sibuk'}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">
              Contoh Karya Portofolio ({freelancer.portofolio.length})
            </h3>
            {freelancer.portofolio.length === 0 ? (
              <p className="text-sm text-slate-400 p-4 border border-slate-800 rounded-xl bg-[#0B1120]">
                Belum ada contoh karya yang diunggah.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {freelancer.portofolio.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-800 rounded-xl overflow-hidden bg-[#0B1120] flex flex-col"
                  >
                    {item.gambarUrl ? (
                      <div className="relative h-36 overflow-hidden">
                        <img
                          src={item.gambarUrl}
                          alt={item.judul}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3.5 flex flex-col justify-end">
                          <span className="text-[11px] font-medium text-blue-300">{item.kategori}</span>
                          <p className="text-sm font-bold text-white leading-snug line-clamp-2">{item.judul}</p>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="h-28 p-4 flex flex-col justify-between text-white"
                        style={{
                          background: `linear-gradient(135deg, ${item.warnaAksen}, #090E1A)`,
                        }}
                      >
                        <span className="text-[11px] font-medium opacity-90">{item.kategori}</span>
                        <p className="text-sm font-bold leading-snug line-clamp-2">{item.judul}</p>
                      </div>
                    )}
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                      <p className="text-xs text-slate-400 leading-relaxed">{item.deskripsi}</p>
                      {isSafeHttpUrl(item.tautan) && (
                        <a
                          href={item.tautan}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline"
                        >
                          Buka Tautan Karya
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">
              Ulasan Klien UMKM ({freelancer.ulasan.length})
            </h3>
            {freelancer.ulasan.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada ulasan pekerjaan.</p>
            ) : (
              <div className="space-y-3">
                {freelancer.ulasan.map((rev) => (
                  <div key={rev.id} className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {rev.klienNama} · <span className="font-normal text-slate-400">{rev.klienUsaha}</span>
                      </p>
                      <span className="text-xs font-semibold text-amber-400 tabular-nums">
                        ★ {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Proyek: {rev.jobJudul} · {rev.tanggal}
                    </p>
                    {rev.ulasan && <p className="text-sm text-slate-200 pt-1">"{rev.ulasan}"</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {onSelectForOffer && freelancer.statusVerifikasi === 'terverifikasi' && (
          <div className="px-6 py-4 border-t border-slate-800 bg-[#0B1120] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectForOffer(freelancer.id);
                onClose();
              }}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500"
            >
              Kirim Tawaran ke {freelancer.nama.split(' ')[0]}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
