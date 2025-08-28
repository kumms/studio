
'use client';

import { Button } from '@/components/ui/button';

interface SosButtonProps {
  onTrigger: () => void;
}

export function SosButton({ onTrigger }: SosButtonProps) {
  return (
    <Button
      onClick={onTrigger}
      aria-label="Activate SOS"
      className="relative w-48 h-48 md:w-64 md:h-64 rounded-full bg-accent text-accent-foreground shadow-2xl animate-pulse-sos
                 hover:bg-accent/90 focus-visible:ring-accent focus-visible:ring-offset-4"
    >
      <span className="text-4xl md:text-5xl font-bold tracking-wider">SOS</span>
    </Button>
  );
}
