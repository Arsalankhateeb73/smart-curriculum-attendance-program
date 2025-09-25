import React from 'react';
import { cn } from '@/lib/utils';
import { ArrowRight, ArrowLeft, ArrowUp, ArrowDown } from 'lucide-react';

interface GradientButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  arrow?: 'right' | 'left' | 'up' | 'down' | 'none';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  glow?: boolean;
  animated?: boolean;
}

const GradientButton: React.FC<GradientButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  arrow = 'none',
  disabled = false,
  loading = false,
  className,
  glow = true,
  animated = true
}) => {
  const variants = {
    primary: 'from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700',
    secondary: 'from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700',
    success: 'from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700',
    warning: 'from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700',
    danger: 'from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
    xl: 'px-8 py-4 text-xl'
  };

  const glowColors = {
    primary: 'shadow-blue-500/25 hover:shadow-blue-500/40',
    secondary: 'shadow-gray-500/25 hover:shadow-gray-500/40',
    success: 'shadow-green-500/25 hover:shadow-green-500/40',
    warning: 'shadow-yellow-500/25 hover:shadow-yellow-500/40',
    danger: 'shadow-red-500/25 hover:shadow-red-500/40'
  };

  const getArrowIcon = () => {
    const iconClass = cn(
      'transition-transform duration-200',
      animated && 'group-hover:translate-x-1',
      size === 'sm' && 'w-3 h-3',
      size === 'md' && 'w-4 h-4',
      size === 'lg' && 'w-5 h-5',
      size === 'xl' && 'w-6 h-6'
    );

    switch (arrow) {
      case 'right':
        return <ArrowRight className={iconClass} />;
      case 'left':
        return <ArrowLeft className={iconClass} />;
      case 'up':
        return <ArrowUp className={iconClass} />;
      case 'down':
        return <ArrowDown className={iconClass} />;
      default:
        return null;
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'group relative inline-flex items-center justify-center gap-2 rounded-lg font-medium',
        'bg-gradient-to-r text-white transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        animated && 'hover:scale-105 active:scale-95',
        glow && 'shadow-lg hover:shadow-xl',
        variants[variant],
        sizes[size],
        glow && glowColors[variant],
        className
      )}
    >
      {/* Background gradient overlay for hover effect */}
      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-white/0 to-white/10 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
      
      {/* Loading spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}
      
      {/* Content */}
      <span className={cn('relative z-10 flex items-center gap-2', loading && 'opacity-0')}>
        {arrow === 'left' && getArrowIcon()}
        {children}
        {(arrow === 'right' || arrow === 'up' || arrow === 'down') && getArrowIcon()}
      </span>
      
      {/* Shine effect */}
      {animated && (
        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
      )}
    </button>
  );
};

export default GradientButton;