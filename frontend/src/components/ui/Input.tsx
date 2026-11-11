import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftAddon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  error,
  leftAddon,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
          {rest.required && <span className="text-rose-clay ml-1">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftAddon && (
          <span className="absolute left-3.5 text-ink-muted pointer-events-none">
            {leftAddon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-err` : helperText ? `${inputId}-help` : undefined}
          className={[
            'w-full min-h-[44px] rounded-full bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle',
            'border transition-colors duration-150',
            error
              ? 'border-red-600 focus-visible:ring-red-600'
              : 'border-border-warm hover:border-ink-subtle focus-visible:border-rose-clay',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-clay/30',
            leftAddon ? 'pl-10' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
      </div>
      {error ? (
        <p id={`${inputId}-err`} className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={`${inputId}-help`} className="text-xs text-ink-muted">
            {helperText}
          </p>
        )
      )}
    </div>
  );
};
