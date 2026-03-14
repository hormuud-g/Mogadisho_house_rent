import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Loading...' }) => {
  return (
    <div className="flex items-center justify-center gap-3 py-12">
      <div className="relative w-6 h-6">
        <div className="absolute inset-0 border-2 border-[#E6D5C3] rounded-full" />
        <div className="absolute inset-0 border-2 border-[#D4755B] border-t-transparent rounded-full animate-spin" />
      </div>
      <span className="font-manrope text-sm text-[#5A5856]">{message}</span>
    </div>
  );
};

export default LoadingSpinner;