import React from 'react';
import { Link } from 'react-router-dom';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  to?: string;
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'outline' | 'purple-subtle' | 'white' | 'secondary-gray' | 'dark-outline';
  size?: 'sm' | 'md' | 'lg';
}

export const PrimaryButton: React.FC<ButtonProps> = ({
  to,
  children,
  className = '',
  size = 'md',
  ...props
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-4 text-xs'
      : size === 'lg'
      ? 'h-12 px-7 text-sm font-semibold'
      : 'h-11 px-5 text-sm font-semibold';

  const baseClasses = `inline-flex items-center justify-center rounded-full font-semibold bg-[#f97316] hover:bg-[#ea580c] text-white shadow-[0px_2px_12px_rgba(249,115,22,0.3)] transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${sizeClasses} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses}>
        {children}
      </Link>
    );
  }
  return (
    <button className={baseClasses} {...props}>
      {children}
    </button>
  );
};

export const OrangeButton: React.FC<ButtonProps> = ({
  to,
  children,
  className = '',
  size = 'md',
  ...props
}) => {
  return (
    <PrimaryButton to={to} className={`bg-[#ff6a00] hover:bg-[#e55f00] text-white shadow-md ${className}`} size={size} {...props}>
      {children}
    </PrimaryButton>
  );
};

export const GradientButton: React.FC<ButtonProps> = ({
  to,
  children,
  className = '',
  size = 'md',
  ...props
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-4 text-xs'
      : size === 'lg'
      ? 'h-12 px-7 text-sm font-semibold'
      : 'h-11 px-5 text-sm font-semibold';

  const baseClasses = `inline-flex items-center justify-center rounded-full font-semibold bg-gradient-to-r from-[#3b52d4] to-[#6366f1] hover:from-[#2e43ba] hover:to-[#5558e8] text-white shadow-[0px_4px_16px_rgba(59,82,212,0.28)] transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${sizeClasses} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses}>
        {children}
      </Link>
    );
  }
  return (
    <button className={baseClasses} {...props}>
      {children}
    </button>
  );
};

export const StoneButton: React.FC<ButtonProps> = ({
  to,
  children,
  className = '',
  size = 'md',
  ...props
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-4 text-xs'
      : size === 'lg'
      ? 'h-12 px-7 text-sm font-semibold'
      : 'h-11 px-5 text-sm font-semibold';

  const baseClasses = `inline-flex items-center justify-center rounded-full font-semibold bg-[#4a4741] hover:bg-[#393630] text-white shadow-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${sizeClasses} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses}>
        {children}
      </Link>
    );
  }
  return (
    <button className={baseClasses} {...props}>
      {children}
    </button>
  );
};

export const OutlineButton: React.FC<ButtonProps> = ({
  to,
  children,
  className = '',
  variant = 'outline',
  size = 'md',
  ...props
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-4 text-xs'
      : size === 'lg'
      ? 'h-12 px-7 text-sm'
      : 'h-11 px-5 text-sm';

  let styleClasses =
    'bg-transparent text-[#4a4741] border border-[#4a4741] hover:bg-[#4a4741]/5';

  if (variant === 'purple-subtle') {
    styleClasses = 'bg-[rgba(42,114,222,0.08)] text-[#2a72de] hover:bg-[rgba(42,114,222,0.14)] border-transparent';
  } else if (variant === 'white') {
    styleClasses = 'bg-white text-[#1c1b1a] border border-[#e1dcd3] hover:border-[#4a4741] shadow-[0px_2px_8px_rgba(74,71,65,0.04)]';
  } else if (variant === 'secondary-gray') {
    styleClasses = 'bg-[#f7f1e8] text-[#4a4741] hover:bg-[#ece6dc] border border-[#e1dcd3]';
  } else if (variant === 'dark-outline') {
    styleClasses = 'bg-transparent text-white border border-white/20 hover:bg-white/10 hover:border-white/40';
  }

  const baseClasses = `inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${styleClasses} ${sizeClasses} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses}>
        {children}
      </Link>
    );
  }
  return (
    <button className={baseClasses} {...props}>
      {children}
    </button>
  );
};

export const EyebrowLabel: React.FC<{
  icon?: React.ReactNode;
  label: string;
  dark?: boolean;
}> = ({ icon, label, dark = false }) => {
  return (
    <div
      className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-[6px] text-xs font-semibold tracking-wide ${
        dark
          ? 'bg-white/10 text-white border border-white/15'
          : 'bg-[rgba(133,91,251,0.12)] text-[#5741d8]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
};
