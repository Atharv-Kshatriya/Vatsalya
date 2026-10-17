import React from 'react';

interface LoadingSpinnerProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  text = 'Loading…',
  size = 'md',
  fullPage = false,
}) => {
  const sizeMap = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-[3px]',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizeMap[size]} rounded-full border-primary/20 border-t-primary animate-spin`}
        role="status"
        aria-label={text}
      />
      {text && <p className="text-xs text-ink-muted font-medium">{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return (
    <div className="py-12 flex items-center justify-center">
      {spinner}
    </div>
  );
};

export const PageLoader: React.FC<{ text?: string }> = ({ text }) => (
  <LoadingSpinner text={text} size="lg" fullPage />
);
