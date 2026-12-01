import React from 'react';

interface KtmCardPreviewProps {
  nama: string;
  nim?: string;
  universitas: string;
  programStudi: string;
  ktmImageUrl?: string;
}

export const KtmCardPreview: React.FC<KtmCardPreviewProps> = ({
  nama,
  nim,
  universitas,
  programStudi,
  ktmImageUrl,
}) => {
  const isUploadedDataImage =
    ktmImageUrl &&
    (ktmImageUrl.startsWith('data:image/png;base64,') ||
      ktmImageUrl.startsWith('data:image/jpeg;base64,') ||
      ktmImageUrl.startsWith('data:image/webp;base64,'));

  if (isUploadedDataImage) {
    return (
      <div className="border border-slate-700 rounded-xl overflow-hidden bg-slate-900">
        <img
          src={ktmImageUrl}
          alt={`Foto KTM ${nama}`}
          referrerPolicy="no-referrer"
          className="w-full h-44 object-cover"
        />
      </div>
    );
  }

  return (
    <div className="border border-slate-700 rounded-xl overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0B1120] text-white p-4">
      <div className="flex items-center justify-between border-b border-slate-700/80 pb-2.5 mb-3">
        <div>
          <p className="text-[10px] tracking-wider text-amber-400 font-semibold">
            KARTU TANDA MAHASISWA AKTIF
          </p>
          <p className="text-xs font-bold text-slate-100">{universitas}</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-xs font-bold text-amber-300">
          KTM
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-bold text-white">{nama}</p>
        <p className="text-xs font-mono text-slate-300 tabular-nums">NIM: {nim || '24083000100'}</p>
        <p className="text-xs text-slate-400">{programStudi}</p>
      </div>
    </div>
  );
};
