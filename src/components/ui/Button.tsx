import React from 'react';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md';

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#111214] text-white border border-[#111214] hover:bg-[#163F9E] hover:border-[#163F9E] active:bg-[#10317D]',
  secondary:
    'bg-[#EAE8E1] text-[#111214] border border-[#D4D1C8] hover:bg-[#DFDCD3] hover:border-[#BDB9AE]',
  outline:
    'bg-white text-[#111214] border border-[#DCDAD3] hover:border-[#111214] hover:bg-[#FAF9F6]',
  ghost:
    'bg-transparent text-[#4B505B] border border-transparent hover:bg-[#EAE8E1] hover:text-[#111214]',
  destructive:
    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2] hover:border-[#B91C1C]',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-xs gap-2',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'outline', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center rounded-[3px] font-medium tracking-[-0.005em] transition-colors duration-150 select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163F9E]/40 focus-visible:ring-offset-1 focus-visible:ring-offset-[#F4F3EF]',
          'disabled:pointer-events-none disabled:opacity-45',
          VARIANT_STYLES[variant],
          SIZE_STYLES[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
