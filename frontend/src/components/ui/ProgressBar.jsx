import React from 'react';

const VARIANT_CLASSES = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
};

const SIZE_CLASSES = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3.5',
};

/**
 * Accessible horizontal progress bar with optional label and percentage.
 */
export function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercent = false,
  size = 'md',
  variant = 'primary',
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="font-medium text-text">{label}</span>}
          {showPercent && (
            <span className="font-medium text-text-muted">{percent}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full overflow-hidden rounded-full bg-surface-2 ${
          SIZE_CLASSES[size] || SIZE_CLASSES.md
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
