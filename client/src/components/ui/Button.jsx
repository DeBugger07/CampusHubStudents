import { Loader2 } from 'lucide-react';

/**
 * @param {'primary' | 'secondary' | 'danger' | 'ghost'} variant
 * @param {'md' | 'sm'} size
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  isLoading = false,
  isIconOnly = false,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'sm' && 'btn--sm',
    isIconOnly && 'btn--icon',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} disabled={isLoading || rest.disabled} {...rest}>
      {isLoading ? <Loader2 size={16} className="spinner" /> : Icon && <Icon size={16} />}
      {children}
    </button>
  );
}
