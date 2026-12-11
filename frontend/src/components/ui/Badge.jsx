import React from 'react';

const VARIANT_CLASSES = {
  default: 'bg-surface-2 text-text-muted border-border',
  primary: 'bg-primary/10 text-primary border-primary/20',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warning/10 text-warning border-warning/20',
  danger: 'bg-danger/10 text-danger border-danger/20',
  info: 'bg-info/10 text-info border-info/20',
  outline: 'bg-transparent text-text border-border',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

/**
 * Compact status or category pill badge.
 */
export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium leading-tight whitespace-nowrap ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
