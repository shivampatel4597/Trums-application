import React from 'react';

const Input = ({
  label,
  name,
  type = 'text',
  error,
  placeholder,
  className = '',
  icon: Icon,
  required = false,
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Icon size={18} />
          </div>
        )}
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          className={`w-full bg-white border ${
            error ? 'border-rose-500 focus:ring-rose-500 focus:border-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
          } rounded-xl px-4 py-2.5 ${Icon ? 'pl-10' : ''} text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-150 shadow-sm`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-rose-500 mt-1">{error}</p>
      )}
    </div>
  );
};

export default Input;
