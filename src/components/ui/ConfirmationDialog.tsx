import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
}: ConfirmationDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            danger
              ? 'bg-[#FCE4E6] text-[#D93848] dark:bg-rose-950/60 dark:text-rose-300'
              : 'bg-[#DCEFF5] text-[#4779E8] dark:bg-sky-950/60 dark:text-sky-300'
          }`}
        >
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">{message}</p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-lg text-white transition-colors whitespace-nowrap shrink-0 ${
            danger ? 'bg-[#D93848] hover:bg-[#B82A38]' : 'bg-[#239F91] hover:bg-[#1C8579]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
