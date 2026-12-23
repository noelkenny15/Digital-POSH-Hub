import React from 'react';
import { cn } from '../lib/utils';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ variant = 'dark', compact = false, className }: BrandLogoProps) {
  const isLightText = variant === 'light';
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#101B35] ring-1 ring-[#3157C8]/40">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M16 3.5L6.5 7.4V15.1C6.5 21.1 10.6 26.6 16 28.5C21.4 26.6 25.5 21.1 25.5 15.1V7.4L16 3.5Z"
            stroke="#42C9D5"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="#3157C8"
            fillOpacity="0.28"
          />
          <circle cx="16" cy="13.5" r="2.6" fill="#FFFFFF" />
          <path
            d="M11.6 20.1C12.3 18.1 14 17 16 17C18 17 19.7 18.1 20.4 20.1"
            stroke="#42C9D5"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span
            className={cn(
              'text-[15px] font-bold tracking-tight',
              isLightText ? 'text-white' : 'text-[#101B35]',
            )}
          >
            Digital <span className={isLightText ? 'text-[#42C9D5]' : 'text-[#3157C8]'}>POSH</span> Hub
          </span>
          <span
            className={cn(
              'text-[10px] font-medium uppercase tracking-[0.08em]',
              isLightText ? 'text-slate-300' : 'text-ink-muted',
            )}
          >
            Workplace Safety SaaS
          </span>
        </div>
      )}
    </div>
  );
}
