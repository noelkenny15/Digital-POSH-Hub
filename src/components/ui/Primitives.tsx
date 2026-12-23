import React from 'react';
import { X, CheckCircle2, Info, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Card({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-card border border-surface-border bg-white shadow-card',
        onClick && 'cursor-pointer transition-colors hover:border-royal-200',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'navy';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-royal text-white hover:bg-royal-600 focus-visible:ring-royal-200',
    navy: 'bg-navy text-white hover:bg-navy-600 focus-visible:ring-navy-200',
    secondary: 'bg-royal-50 text-royal hover:bg-royal-100 focus-visible:ring-royal-200',
    outline: 'border border-surface-border bg-white text-ink hover:bg-surface-bg focus-visible:ring-royal-200',
    ghost: 'text-ink-secondary hover:bg-surface-muted hover:text-ink',
    danger: 'bg-danger text-white hover:bg-red-600 focus-visible:ring-red-200',
  };
  const sizes = {
    sm: 'h-8 px-3 text-xs font-medium gap-1.5',
    md: 'h-9 px-4 text-sm font-medium gap-2',
    lg: 'h-11 px-5 text-sm font-semibold gap-2',
  };
  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center rounded-control transition-all focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'blue' | 'cyan' | 'green' | 'amber' | 'red' | 'navy';
  className?: string;
}) {
  const tones = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    blue: 'bg-royal-50 text-royal-700 border-royal-100',
    cyan: 'bg-cyan-soft text-cyan-dark border-cyan-brand/30',
    green: 'bg-success-soft text-success-dark border-success/20',
    amber: 'bg-warning-soft text-warning-dark border-warning/30',
    red: 'bg-danger-soft text-danger border-danger/20',
    navy: 'bg-navy-50 text-navy border-navy-100',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold leading-4',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  trend,
  accent = 'blue',
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: string;
  accent?: 'blue' | 'green' | 'amber' | 'cyan' | 'navy';
}) {
  const iconBg = {
    blue: 'bg-royal-50 text-royal',
    green: 'bg-success-soft text-success',
    amber: 'bg-warning-soft text-warning-dark',
    cyan: 'bg-cyan-soft text-cyan-dark',
    navy: 'bg-navy-50 text-navy',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy tabular-nums">{value}</p>
          {(subtitle || trend) && (
            <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-secondary">
              {trend && <span className="font-semibold text-success">{trend}</span>}
              {subtitle && <span className="truncate">{subtitle}</span>}
            </div>
          )}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', iconBg[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">{title}</h1>
          {badge}
        </div>
        {description && <p className="mt-1 text-sm text-ink-secondary">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-[2px]">
      <div
        className={cn(
          'relative w-full rounded-card border border-surface-border bg-white shadow-panel max-h-[90vh] flex flex-col',
          maxWidth,
        )}
      >
        <div className="flex items-start justify-between border-b border-surface-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-navy">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: { id: string; title: string; description?: string; tone: 'success' | 'info' | 'warning' | 'error' }[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-success shrink-0" />,
    info: <Info className="h-4 w-4 text-royal shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 text-warning-dark shrink-0" />,
    error: <AlertCircle className="h-4 w-4 text-danger shrink-0" />,
  };
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-2.5 rounded-card border border-surface-border bg-white px-4 py-3 shadow-elevated"
        >
          {icons[t.tone]}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-navy">{t.title}</p>
            {t.description && <p className="mt-0.5 text-xs text-ink-secondary">{t.description}</p>}
          </div>
          <button onClick={() => onDismiss(t.id)} className="text-ink-muted hover:text-ink">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-surface-border bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-navy">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-ink-secondary">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ProgressBar({
  value,
  color = 'bg-royal',
  className,
}: {
  value: number;
  color?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-muted', className)}>
      <div className={cn('h-full rounded-full transition-all duration-300', color)} style={{ width: `${clamped}%` }} />
    </div>
  );
}
