import { classNames } from '../../utils/format';

const VARIANTS = {
  primary: 'bg-brand text-text-inverse hover:brightness-110 shadow-glow',
  secondary: 'bg-surface-elevated text-text-primary border border-border hover:bg-surface-hover',
  ghost: 'bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text-primary',
  danger: 'bg-data-red/15 text-data-red border border-data-red/30 hover:bg-data-red/25',
};

export function Button({
  variant = 'primary',
  type = 'button',
  className,
  disabled,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={classNames(
        'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md text-sm font-medium transition active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none',
        VARIANTS[variant] || VARIANTS.primary,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
