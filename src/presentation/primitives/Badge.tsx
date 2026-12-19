import type { ReactElement, ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'pass' | 'accent';

const TONE_CLASSES: Readonly<Record<BadgeTone, string>> = {
  neutral: 'bg-[#EFEAE0] text-[#35312B] border-[#D7CEBC]',
  pass: 'bg-[#E9F5EE] text-[#14532D] border-[#B7E1C7]',
  accent: 'bg-[#171614] text-[#FDFBF7] border-[#171614]',
};

export interface BadgeProps {
  readonly tone?: BadgeTone;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Badge({ tone = 'neutral', className = '', children }: BadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium border leading-4 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
