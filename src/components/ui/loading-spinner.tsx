import { Loader2 } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * LoadingSpinner : composant affichant un loader animé.
 * Utile pour indiquer un chargement dans l'interface.
 */
export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  return (
    <Loader2 className={cn('text-muted-foreground animate-spin', sizeClasses[size], className)} />
  );
}
