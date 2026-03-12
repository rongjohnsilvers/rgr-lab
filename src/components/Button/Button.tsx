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
    padding: '0 var(--rgr-spacing-3, 12px)',
    height: '32px',
    fontSize: 'var(--rgr-font-size-sm, 13px)',
    borderRadius: 'var(--rgr-border-radius-sm, 6px)',
  },
  md: {
    padding: '0 var(--rgr-spacing-4, 16px)',
    height: '40px',
    fontSize: 'var(--rgr-font-size-base, 14px)',
    borderRadius: 'var(--rgr-border-radius-md, 8px)',
  },
  lg: {
    padding: '0 var(--rgr-spacing-5, 20px)',
    height: '48px',
    fontSize: 'var(--rgr-font-size-md, 16px)',
    borderRadius: 'var(--rgr-border-radius-md, 8px)',
  },
};

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background: 'var(--rgr-color-brand-primary, #1a1a1a)',
    color: 'var(--rgr-color-text-on-primary, #ffffff)',
    border: '1px solid transparent',
  },
  secondary: {
    background: 'transparent',
    color: 'var(--rgr-color-brand-primary, #1a1a1a)',
    border: '1px solid var(--rgr-color-brand-primary, #1a1a1a)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--rgr-color-text-default, #1a1a1a)',
    border: '1px solid transparent',
  },
  destructive: {
    background: 'var(--rgr-color-semantic-error, #dc2626)',
    color: 'var(--rgr-color-text-on-primary, #ffffff)',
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
      gap: '8px',
      fontFamily: 'var(--rgr-font-family-sans, sans-serif)',
      fontWeight: 'var(--rgr-font-weight-medium, 500)' as React.CSSProperties['fontWeight'],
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
