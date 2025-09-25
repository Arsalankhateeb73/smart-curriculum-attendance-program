import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  variant?: 'default' | 'gradient' | 'striped' | 'glow';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  showValue?: boolean;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  className,
  variant = 'default',
  size = 'md',
  animated = true,
  showValue = false,
  color = 'blue'
}) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const percentage = Math.min((value / max) * 100, 100);

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setAnimatedValue(percentage);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setAnimatedValue(percentage);
    }
  }, [percentage, animated]);

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600'
  };

  const getProgressBarClass = () => {
    const baseClass = cn(
      'h-full transition-all duration-1000 ease-out rounded-full',
      animated && 'transform-gpu'
    );

    switch (variant) {
      case 'gradient':
        return cn(baseClass, `bg-gradient-to-r ${colorClasses[color]}`);
      case 'striped':
        return cn(
          baseClass,
          `bg-gradient-to-r ${colorClasses[color]}`,
          'bg-[length:1rem_1rem] bg-gradient-to-r',
          'animate-pulse'
        );
      case 'glow':
        return cn(
          baseClass,
          `bg-gradient-to-r ${colorClasses[color]}`,
          'shadow-lg',
          color === 'blue' && 'shadow-blue-500/50',
          color === 'green' && 'shadow-green-500/50',
          color === 'purple' && 'shadow-purple-500/50',
          color === 'orange' && 'shadow-orange-500/50',
          color === 'red' && 'shadow-red-500/50'
        );
      default:
        return cn(baseClass, `bg-gradient-to-r ${colorClasses[color]}`);
    }
  };

  return (
    <div className={cn('relative w-full', className)}>
      {/* Background */}
      <div
        className={cn(
          'w-full bg-gray-200 rounded-full overflow-hidden',
          sizeClasses[size]
        )}
      >
        {/* Progress fill */}
        <div
          className={getProgressBarClass()}
          style={{
            width: `${animatedValue}%`,
            transition: animated ? 'width 1s ease-out' : 'none'
          }}
        />
        
        {/* Striped pattern overlay */}
        {variant === 'striped' && (
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"
            style={{
              width: `${animatedValue}%`,
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.1) 4px, rgba(255,255,255,0.1) 8px)'
            }}
          />
        )}
      </div>
      
      {/* Value display */}
      {showValue && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium text-white drop-shadow-sm">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      
      {/* Glow effect */}
      {variant === 'glow' && (
        <div
          className={cn(
            'absolute inset-0 rounded-full blur-sm opacity-75',
            `bg-gradient-to-r ${colorClasses[color]}`
          )}
          style={{
            width: `${animatedValue}%`,
            transition: animated ? 'width 1s ease-out' : 'none'
          }}
        />
      )}
    </div>
  );
};

export default ProgressBar;