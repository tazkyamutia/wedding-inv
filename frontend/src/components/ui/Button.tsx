import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Pengganti spinner bawaan saat loading (mis. animasi Lottie); tampil di posisi ikon kanan. */
  loadingIndicator?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-rose-clay text-white hover:bg-rose-clay-hover shadow-[var(--shadow-soft)] border border-transparent',
  secondary:
    'bg-sage text-white hover:opacity-95 shadow-[var(--shadow-soft)] border border-transparent',
  outline:
    'bg-surface text-ink border border-border-warm hover:border-rose-clay/50 hover:bg-ivory-dark/50',
  ghost:
    'bg-transparent text-ink-muted hover:text-ink hover:bg-ivory-dark/60 border border-transparent',
  danger:
    'bg-red-700 text-white hover:bg-red-800 border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-xs rounded-full gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-sm rounded-full gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-sm rounded-full gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingIndicator,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'group inline-flex items-center justify-center font-medium transition-all duration-150 whitespace-nowrap cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-clay focus-visible:ring-offset-2',
        'disabled:opacity-55 disabled:pointer-events-none active:scale-[0.99]',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full min-w-0' : 'shrink-0',
        // Loader khusus tetap di atas warna tombol penuh (sedang memproses, bukan nonaktif).
        loading && loadingIndicator ? '!opacity-100' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading && !loadingIndicator ? (
        <span
          className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0"
          aria-hidden="true"
        />
      ) : (
        !loading && leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      <span className="truncate">{children}</span>
      {loading && loadingIndicator}
      {!loading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
};
