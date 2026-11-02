import React from 'react';

export interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-6 w-full' }) => {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-2xl bg-border-warm/60 ${className}`}
    />
  );
};
