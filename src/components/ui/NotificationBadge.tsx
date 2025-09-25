import React from 'react';
import { cn } from '@/lib/utils';

interface NotificationBadgeProps {
  count?: number;
  children?: React.ReactNode;
  variant?: 'default' | 'dot' | 'pulse' | 'glow';
  color?: 'red' | 'blue' | 'green' | 'yellow' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  className?: string;
  max?: number;
  showZero?: boolean;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count = 0,
  children,
  variant = 'default',
  color = 'red',
  size = 'md',
  position = 'top-right',
  className,
  max = 99,
  showZero = false
}) => {
  const shouldShow = count > 0 || showZero;
  const displayCount = count > max ? `${max}+` : count.toString();

  const colorClasses = {
    red: 'bg-red-500 text-white border-red-600',
    blue: 'bg-blue-500 text-white border-blue-600',
    green: 'bg-green-500 text-white border-green-600',
    yellow: 'bg-yellow-500 text-black border-yellow-600',
    purple: 'bg-purple-500 text-white border-purple-600'
  };

  const sizeClasses = {
    sm: 'min-w-[16px] h-4 text-xs px-1',
    md: 'min-w-[20px] h-5 text-xs px-1.5',
    lg: 'min-w-[24px] h-6 text-sm px-2'
  };

  const positionClasses = {
    'top-right': '-top-1 -right-1',
    'top-left': '-top-1 -left-1',
    'bottom-right': '-bottom-1 -right-1',
    'bottom-left': '-bottom-1 -left-1'
  };

  const getBadgeClass = () => {
    const baseClass = cn(
      'absolute flex items-center justify-center rounded-full font-medium border-2 border-white',
      'transform transition-all duration-200',
      colorClasses[color],
      sizeClasses[size],
      positionClasses[position]
    );

    switch (variant) {
      case 'dot':
        return cn(baseClass, 'w-3 h-3 min-w-0 px-0');
      case 'pulse':
        return cn(baseClass, 'animate-pulse');
      case 'glow':
        return cn(
          baseClass,
          'shadow-lg',
          color === 'red' && 'shadow-red-500/50',
          color === 'blue' && 'shadow-blue-500/50',
          color === 'green' && 'shadow-green-500/50',
          color === 'yellow' && 'shadow-yellow-500/50',
          color === 'purple' && 'shadow-purple-500/50'
        );
      default:
        return baseClass;
    }
  };

  const getPulseRingClass = () => {
    if (variant !== 'pulse') return '';
    
    return cn(
      'absolute inset-0 rounded-full animate-ping',
      color === 'red' && 'bg-red-400',
      color === 'blue' && 'bg-blue-400',
      color === 'green' && 'bg-green-400',
      color === 'yellow' && 'bg-yellow-400',
      color === 'purple' && 'bg-purple-400'
    );
  };

  if (!children) {
    // Standalone badge
    return shouldShow ? (
      <div className={cn('relative inline-flex', className)}>
        <div className={getBadgeClass()}>
          {variant === 'pulse' && <div className={getPulseRingClass()} />}
          {variant !== 'dot' && (
            <span className="relative z-10">{displayCount}</span>
          )}
        </div>
      </div>
    ) : null;
  }

  // Badge with children (wrapper)
  return (
    <div className={cn('relative inline-flex', className)}>
      {children}
      {shouldShow && (
        <div className={getBadgeClass()}>
          {variant === 'pulse' && <div className={getPulseRingClass()} />}
          {variant !== 'dot' && (
            <span className="relative z-10">{displayCount}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBadge;