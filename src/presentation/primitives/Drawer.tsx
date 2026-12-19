import { useEffect, useId, useRef, type ReactElement, type ReactNode } from 'react';

export interface DrawerProps {
  readonly isOpen: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

export function Drawer({
  isOpen,
  title,
  subtitle,
  onClose,
  children,
}: DrawerProps): ReactElement | null {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialogElement = dialogRef.current;
    if (dialogElement === null) {
      return undefined;
    }

    if (isOpen && !dialogElement.open) {
      dialogElement.showModal();
    } else if (!isOpen && dialogElement.open) {
      dialogElement.close();
    }

    const handleBackdropClick = (event: globalThis.MouseEvent): void => {
      if (event.target === dialogElement) {
        onClose();
      }
    };

    dialogElement.addEventListener('click', handleBackdropClick);
    return () => {
      dialogElement.removeEventListener('click', handleBackdropClick);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="ml-auto mr-0 my-0 h-dvh max-h-dvh w-full max-w-md border-l border-[#DDD6C7] bg-[#FDFBF7] p-0 text-[#171614] shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-[#DDD6C7] px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="font-editorial text-lg font-normal text-[#171614]">
              {title}
            </h2>
            {subtitle !== undefined ? (
              <p className="mt-1 text-xs leading-relaxed text-[#4A463F]">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel koleksi kurasi"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#4A463F] hover:bg-[#EFEAE0] hover:text-[#171614] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171614]"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ×
            </span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}
