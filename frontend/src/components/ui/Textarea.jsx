import React, { forwardRef, useId } from 'react';

/**
 * Multi-line textarea with label, character counter, and error state.
 */
export const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    rows = 4,
    maxLength,
    showCount = false,
    value,
    id,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const charCount = typeof value === 'string' ? value.length : 0;

  return (
    <div className={`w-full space-y-1.5 ${containerClassName}`}>
      <div className="flex items-center justify-between">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-text"
          >
            {label}
            {props.required && <span className="ml-0.5 text-danger">*</span>}
          </label>
        )}
        {showCount && maxLength && (
          <span className="text-xs text-text-muted">
            {charCount}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-lg border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 resize-y ${
          error
            ? 'border-danger focus-visible:ring-danger/40'
            : 'border-border focus:border-primary'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className="text-xs text-text-muted">{helperText}</p>
      )}
    </div>
  );
});

export default Textarea;
