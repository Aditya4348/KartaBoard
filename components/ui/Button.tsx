import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', icon, className = '', ...props }) => {
  const baseClasses = 'inline-flex items-center justify-center border border-transparent font-medium rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 transition-all duration-150 active:scale-95';

  const variantClasses = {
    primary: 'text-white bg-primary-600 hover:bg-primary-700 focus:ring-primary-500',
    secondary: 'text-primary-700 bg-primary-100 hover:bg-primary-200 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600',
    danger: 'text-white bg-red-600 hover:bg-red-700 focus:ring-red-500',
  };

  const hasChildren = children != null && children !== false && children !== '';
  const paddingClasses = hasChildren ? 'px-4 py-2 text-sm' : 'p-2';
  const iconMarginClass = hasChildren ? 'mr-2 -ml-1' : '';

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${paddingClasses} ${className}`}
      {...props}
    >
      {icon && <span className={`${iconMarginClass} h-5 w-5`}>{icon}</span>}
      {children}
    </button>
  );
};

export default Button;