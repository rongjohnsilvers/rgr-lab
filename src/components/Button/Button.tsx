import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
}

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    padding: '0 var(--rgr-size-space-300)',
    height: '32px',
    fontSize: 'var(--rgr-typography-scale-01)',
    borderRadius: 'var(--rgr-size-radius-100)',
  },
  md: {
    padding: '0 var(--rgr-size-space-400)',
    height: '40px',
    fontSize: 'var(--rgr-typography-scale-02)',
    borderRadius: 'var(--rgr-size-radius-200)',
  },
  lg: {
    padding: '0 var(--rgr-size-space-500)',
    height: '48px',
    fontSize: 'var(--rgr-typography-scale-03)',
    borderRadius: 'var(--rgr-size-radius-200)',
  },
};

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background: 'var(--rgr-color-background-brand)',
    color: 'var(--rgr-color-text-brand-on-brand)',
    border: '1px solid transparent',
  },
  secondary: {
    background: 'transparent',
    color: 'var(--rgr-color-text-brand)',
    border: '1px solid var(--rgr-color-border-brand)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--rgr-color-text-default)',
    border: '1px solid transparent',
  },
  destructive: {
    background: 'var(--rgr-color-background-danger)',
    color: 'var(--rgr-color-text-danger-on-danger)',
    border: '1px solid transparent',
  },
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      children,
      style,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const baseStyle: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--rgr-size-space-200)',
      fontFamily: 'var(--rgr-typography-family-sans), sans-serif',
      fontWeight: 'var(--rgr-typography-weight-medium)' as React.CSSProperties['fontWeight'],
      lineHeight: 1,
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      opacity: isDisabled ? 0.5 : 1,
      transition: 'opacity 120ms ease, background 120ms ease',
      outline: 'none',
      textDecoration: 'none',
      userSelect: 'none',
      whiteSpace: 'nowrap',
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...style,
    };

    return (
      <button ref={ref} style={baseStyle} disabled={isDisabled} aria-busy={loading} {...rest}>
        {loading ? <span aria-hidden>…</span> : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
