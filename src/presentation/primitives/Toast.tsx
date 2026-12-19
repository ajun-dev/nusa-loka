import type { ReactElement } from 'react';

export interface ToastProps {
  readonly message: string | null;
  readonly onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps): ReactElement | null {
  if (message === null) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-40 flex max-w-md items-center gap-3 rounded-lg border border-[#3B3731] bg-[#171614] px-4 py-3 text-xs text-[#FDFBF7] shadow-lg"
    >
      <p className="flex-1 leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="shrink-0 rounded p-1 text-[#D7CEBC] hover:bg-[#2E2B26] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E7DAC6]"
      >
        ×
      </button>
    </div>
  );
}
