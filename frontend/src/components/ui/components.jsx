import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// eslint-disable-next-line react-refresh/only-export-components
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const Button = ({
  className,
  variant = 'primary',
  size = 'md',
  isLoading,
  children,
  ...props
}) => {
  const variants = {
    primary:
      'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30',
    secondary: 'bg-slate-700 hover:bg-slate-600 text-white',
    danger:
      'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/30',
    success:
      'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30',
    outline: 'border-2 border-slate-600 hover:bg-slate-800 text-slate-200',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg font-semibold',
    icon: 'p-2',
  };

  return (
    <button
      className={cn(
        'rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-medium',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
      ) : null}
      {children}
    </button>
  );
};

export const Input = ({ className, label, error, ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-slate-400 text-sm font-medium ml-1">
          {label}
        </label>
      )}
      <input
        className={cn(
          'bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all',
          error && 'border-red-500 focus:ring-red-500/20 focus:border-red-500',
          className,
        )}
        {...props}
      />
      {error && <span className="text-red-400 text-xs ml-1">{error}</span>}
    </div>
  );
};

export const Card = ({ className, children }) => (
  <div
    className={cn(
      'bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-4 md:p-6',
      className,
    )}
  >
    {children}
  </div>
);
