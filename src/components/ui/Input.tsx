import React from 'react';
import { cn } from '../../lib/cn';

const FIELD_BASE =
  'rounded-[3px] border border-[#D4D1C8] bg-white text-xs text-[#111214] placeholder:text-[#888D96] transition-colors duration-150 focus:border-[#111214] focus:outline-none focus:ring-2 focus:ring-[#163F9E]/15 disabled:cursor-not-allowed disabled:bg-[#EAE8E1] disabled:text-[#747A86]';

function withDefaultWidth(className?: string): string {
  const hasExplicitWidth =
    !!className && /(^|\s)(w-|min-w-|max-w-|flex-1)/.test(className);
  return hasExplicitWidth ? '' : 'w-full';
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(FIELD_BASE, withDefaultWidth(className), 'h-9 px-3', className)}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(FIELD_BASE, withDefaultWidth(className), 'px-3 py-2', className)}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        FIELD_BASE,
        withDefaultWidth(className),
        'h-9 px-2.5 pr-7',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = 'Select';
