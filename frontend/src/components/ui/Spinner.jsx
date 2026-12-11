import React from 'react';
import { Loader2 } from 'lucide-react';

const SIZE_CLASSES = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-12 w-12',
};

/**
 * Animated loading spinner using Lucide Loader2.
 */
export function Spinner({
  size = 'md',
  label,
  fullScreen = false,
  className = '',
}) {
  const icon = (
    <div
      className={`inline-flex items-center justify-center gap-2 text-primary ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className={`animate-spin ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`} />
      {label ? (
        <span className="text-sm font-medium text-text-muted">{label}</span>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm">
        {icon}
      </div>
    );
  }

  return icon;
}

export default Spinner;
