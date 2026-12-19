import type { ButtonHTMLAttributes, ReactElement } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'bg-[#171614] text-[#FDFBF7] border border-[#171614] hover:bg-[#2E2B26] active:bg-[#0D0C0B] disabled:bg-[#9E978B] disabled:border-[#9E978B]',
  secondary:
    'bg-[#FDFBF7] text-[#171614] border border-[#CFC6B4] hover:bg-[#EFEAE0] active:bg-[#E5DEC9] disabled:bg-[#F7F4EE] disabled:text-[#787165]',
  ghost:
    'bg-transparent text-[#4A463F] border border-transparent hover:bg-[#EFEAE0] hover:text-[#171614] disabled:text-[#9E978B]',
};

const SIZE_CLASSES: Readonly<Record<ButtonSize, string>> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171614] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
