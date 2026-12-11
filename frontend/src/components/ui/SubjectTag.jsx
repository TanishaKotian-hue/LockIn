import React from 'react';
import { Hash, X } from 'lucide-react';

/**
 * Tag pill for academic subjects, skills, and group topics.
 */
export function SubjectTag({
  subject,
  label,
  active = false,
  onClick,
  onRemove,
  size = 'sm',
  className = '',
}) {
  const text = label || subject;
  if (!text) return null;

  const sizeClasses =
    size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  const baseClasses = `inline-flex items-center gap-1 rounded-full border font-medium transition-colors ${sizeClasses} ${
    active
      ? 'border-primary bg-primary text-on-primary'
      : 'border-border bg-surface-2 text-text-muted hover:border-primary/40 hover:text-text'
  } ${onClick ? 'cursor-pointer' : ''} ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={() => onClick(text)} className={baseClasses}>
        <Hash className="h-3 w-3 shrink-0 opacity-70" />
        <span>{text}</span>
      </button>
    );
  }

  return (
    <span className={baseClasses}>
      <Hash className="h-3 w-3 shrink-0 opacity-70" />
      <span>{text}</span>
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(text)}
          aria-label={`Remove ${text}`}
          className="ml-0.5 rounded-full p-0.5 hover:bg-surface hover:text-danger cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

export default SubjectTag;
