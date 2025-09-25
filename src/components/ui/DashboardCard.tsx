import React from 'react';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
  children: React.ReactNode;
  className?: string;
  gradient?: 'blue' | 'green' | 'purple' | 'orange' | 'pink';
  hover?: boolean;
}

const gradients = {
  blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
  green: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
  purple: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
  orange: 'from-orange-500/20 to-red-500/20 border-orange-500/30',
  pink: 'from-pink-500/20 to-rose-500/20 border-pink-500/30'
};

const DashboardCard: React.FC<DashboardCardProps> = ({ 
  children, 
  className, 
  gradient = 'blue',
  hover = true 
}) => {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border backdrop-blur-md bg-gradient-to-br',
        'shadow-lg shadow-black/5',
        gradients[gradient],
        hover && 'transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-black/10',
        className
      )}
    >
      {/* Glass effect overlay */}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
      
      {/* Content */}
      <div className="relative z-10 p-6">
        {children}
      </div>
      
      {/* Glow effect on hover */}
      {hover && (
        <div className="absolute inset-0 opacity-0 transition-opacity duration-300 hover:opacity-100">
          <div className={cn(
            'absolute inset-0 bg-gradient-to-br blur-xl',
            gradient === 'blue' && 'from-blue-400/30 to-cyan-400/30',
            gradient === 'green' && 'from-green-400/30 to-emerald-400/30',
            gradient === 'purple' && 'from-purple-400/30 to-pink-400/30',
            gradient === 'orange' && 'from-orange-400/30 to-red-400/30',
            gradient === 'pink' && 'from-pink-400/30 to-rose-400/30'
          )} />
        </div>
      )}
    </div>
  );
};

export default DashboardCard;