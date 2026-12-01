import React from 'react';
import { Check } from 'lucide-react';
import { JobStatus } from '../types/gigkampus';

interface JobProgressStepperProps {
  status: JobStatus;
}

const STAGES = [
  { key: 'brief', label: 'Brief' },
  { key: 'tawaran', label: 'Konfirmasi' },
  { key: 'escrow', label: 'Escrow' },
  { key: 'kerja', label: 'Dikerjakan' },
  { key: 'review', label: 'Review' },
  { key: 'selesai', label: 'Selesai' },
];

const getStageIndex = (status: JobStatus): number => {
  switch (status) {
    case 'draf':
    case 'terbuka':
      return 0;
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
    case 'dibatalkan':
      return -1;
  }
};

export const JobProgressStepper: React.FC<JobProgressStepperProps> = ({ status }) => {
  const currentIdx = getStageIndex(status);
  if (currentIdx === -1) return null;

  return (
    <div className="bg-[#0E1629] border border-slate-800 rounded-lg p-3.5">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {STAGES.map((stage, idx) => {
          const isDone = idx < currentIdx || status === 'selesai';
          const isCurrent = idx === currentIdx && status !== 'selesai';
          const isDispute = status === 'sengketa' && idx === 4;

          return (
            <div key={stage.key} className="flex items-center gap-2 min-w-0">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold shrink-0 border ${
                  isDispute
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : isDone
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                    : isCurrent
                    ? 'bg-blue-600 border-blue-400 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-500'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-xs truncate ${
                  isDispute
                    ? 'text-rose-300 font-semibold'
                    : isCurrent
                    ? 'text-white font-semibold'
                    : isDone
                    ? 'text-slate-300'
                    : 'text-slate-500'
                }`}
              >
                {isDispute ? 'Sengketa' : stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
