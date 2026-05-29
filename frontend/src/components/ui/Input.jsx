import { forwardRef } from 'react';

const Input = forwardRef(function Input({
  label, error, hint, className = '', type = 'text', ...props
}, ref) {
  return (
    <div className="form-group">
      {label && <label className="label-text">{label}</label>}
      {type === 'textarea' ? (
        <textarea
          ref={ref}
          className={`input-field resize-none ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
          {...props}
        />
      ) : (
        <input
          ref={ref}
          type={type}
          className={`input-field ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
          {...props}
        />
      )}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
      {hint && !error && <p className="text-xs text-surface-500 mt-1">{hint}</p>}
    </div>
  );
});

export default Input;
