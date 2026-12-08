import React from 'react';

export type SpinnerSize = '2xs' | 'xs' | 'sm' | 'base' | 'md' | 'lg' | 'xl';

interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  '2xs': 'w-3 h-3 border-2',
  xs: 'w-3.5 h-3.5 border-2',
  sm: 'w-4 h-4 border-2',
  base: 'w-5 h-5 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-[3px]',
  xl: 'w-10 h-10 border-4',
};

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
  const hasCustomBorderColor =
    className.includes('border-white') ||
    className.includes('border-') ||
    className.includes('border-[#') ||
    className.includes('border-current');

  const borderColor = hasCustomBorderColor ? '' : 'border-accent';

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`rounded-full ${borderColor} border-t-transparent animate-spin shrink-0 ${sizeClasses[size]} ${className}`}
    />
  );
};
