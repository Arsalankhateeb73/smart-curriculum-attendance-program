import React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  blur?: 'sm' | 'md' | 'lg' | 'xl';
  opacity?: number;
  border?: boolean;
  shadow?: boolean;
  hover?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  blur = 'md',
  opacity = 10,
  border = true,
  shadow = true,
  hover = false
}) => {
  const blurClasses = {
    sm: 'backdrop-blur-sm',
    md: 'backdrop-blur-md',
    lg: 'backdrop-blur-lg',
    xl: 'backdrop-blur-xl'
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl',
        blurClasses[blur],
        border && 'border border-white/20',
        shadow && 'shadow-lg shadow-black/5',
        hover && 'transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/10',
        className
      )}
      style={{
        backgroundColor: `rgba(255, 255, 255, ${opacity / 100})`
      }}
    >
      {/* Glass effect overlay */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5"
        style={{
          backdropFilter: `blur(${blur === 'sm' ? '4px' : blur === 'md' ? '12px' : blur === 'lg' ? '16px' : '24px'})`
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 p-6">
        {children}
      </div>
      
      {/* Subtle border highlight */}
      {border && (
        <div className="absolute inset-0 rounded-xl border border-gradient-to-br from-white/40 to-white/10 pointer-events-none" />
      )}
    </div>
  );
};

export default GlassCard;