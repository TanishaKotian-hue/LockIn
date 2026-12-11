import React from 'react';

/**
 * Surface container card with optional hover elevation and compound subcomponents.
 */
export function Card({
  children,
  hoverable = false,
  padding = 'md',
  className = '',
  ...props
}) {
  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4 sm:p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={`rounded-xl border border-border bg-surface text-text shadow-sm transition-all duration-150 ${
        hoverable ? 'hover:border-primary/40 hover:shadow-md' : ''
      } ${paddingClasses[padding] ?? paddingClasses.md} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={`mb-3 flex items-start justify-between gap-3 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3 className={`text-base font-semibold text-text leading-snug ${className}`} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={`text-sm text-text-muted ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={`mt-4 flex items-center justify-between gap-3 border-t border-border pt-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
