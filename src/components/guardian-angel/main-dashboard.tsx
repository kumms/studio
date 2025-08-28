
'use client';

import { useState, useCallback } from 'react';
import { SosButton } from '@/components/guardian-angel/sos-button';
import { EmergencyContactsCard, type Contact } from '@/components/guardian-angel/emergency-contacts-card';
import { SafeWordCard } from '@/components/guardian-angel/safe-word-card';
import { SosActivationDialog } from '@/components/guardian-angel/sos-activation-dialog';
import { Logo } from '@/components/icons/logo';
import { Github } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MOCK_CONTACTS: Contact[] = [
  { id: '1', name: 'Jane Doe', phone: '555-0101', isPrimary: true },
  { id: '2', name: 'John Smith', phone: '555-0102', isPrimary: false },
  { id: '3', name: 'Emergency Services', phone: '911', isPrimary: false },
];

export function MainDashboard() {
  const [isSosActive, setIsSosActive] = useState(false);
  const [safeWord, setSafeWord] = useState('Angel');
  const [contacts] = useState<Contact[]>(MOCK_CONTACTS);

  const triggerSos = useCallback(() => {
    setIsSosActive(true);
  }, []);

  const cancelSos = useCallback(() => {
    setIsSosActive(false);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight font-headline">
              Guardian Angel
            </h1>
          </div>
          <Button variant="ghost" size="icon" asChild>
            <a href="https://github.com/firebase/studio-extra-samples/tree/main/safe-word-sos" target="_blank" rel="noopener noreferrer" aria-label="View source code on Github">
              <Github />
            </a>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <div className="container py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 flex flex-col items-center justify-center p-8 bg-card rounded-lg shadow-sm order-1 lg:order-2">
              <p className="mb-6 text-center text-lg text-muted-foreground">
                In case of emergency, press the button below.
              </p>
              <SosButton onTrigger={triggerSos} />
            </div>

            <div className="flex flex-col gap-8 order-2 lg:order-1">
              <SafeWordCard
                safeWord={safeWord}
                onSafeWordChange={setSafeWord}
                onSafeWordDetected={triggerSos}
              />
              <EmergencyContactsCard contacts={contacts} />
            </div>
          </div>
        </div>
      </main>
      
      {isSosActive && (
        <SosActivationDialog
          contacts={contacts}
          onClose={cancelSos}
        />
      )}
    </div>
  );
}
