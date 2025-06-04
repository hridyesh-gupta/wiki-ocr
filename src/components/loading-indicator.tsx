import type { FC } from 'react';

interface LoadingIndicatorProps {
  message?: string;
  progress?: number; // Optional progress value (0-100)
}

const LoadingIndicator: FC<LoadingIndicatorProps> = ({ message, progress }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 p-8 bg-background/80 rounded-lg shadow-md">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      {message && <p className="text-foreground text-center font-medium">{message}</p>}
      {progress !== undefined && (
        <div className="w-full bg-muted rounded-full h-2.5">
          <div
            className="bg-primary h-2.5 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default LoadingIndicator;
