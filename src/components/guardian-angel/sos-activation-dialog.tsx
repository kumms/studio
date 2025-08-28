
'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoaderCircle, MapPin, PhoneOutgoing, MessageSquareWarning, CheckCircle, ShieldAlert } from 'lucide-react';
import type { Contact } from './emergency-contacts-card';

interface SosActivationDialogProps {
  contacts: Contact[];
  onClose: () => void;
}

type SosStep = 'started' | 'location' | 'calling' | 'messaging' | 'done' | 'error';

export function SosActivationDialog({ contacts, onClose }: SosActivationDialogProps) {
  const [step, setStep] = useState<SosStep>('started');
  const [location, setLocation] = useState<GeolocationCoordinates | null>(null);
  const [error, setError] = useState<string | null>(null);

  const primaryContact = contacts.find(c => c.isPrimary) || contacts[0];

  useEffect(() => {
    let timer: NodeJS.Timeout;

    const runSequence = async () => {
      // Step 1: Get Location
      setStep('location');
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          });
        });
        setLocation(position.coords);

        // Step 2: "Call" Primary Contact
        await new Promise(resolve => {
          setStep('calling');
          timer = setTimeout(resolve, 3000);
        });

        // Step 3: "Send" Messages
        await new Promise(resolve => {
          setStep('messaging');
          timer = setTimeout(resolve, 3000);
        });
        
        setStep('done');

      } catch (err) {
        let message = 'An unknown error occurred.';
        if (err instanceof GeolocationPositionError) {
          switch (err.code) {
            case err.PERMISSION_DENIED:
              message = 'Location permission denied. Cannot send location.';
              break;
            case err.POSITION_UNAVAILABLE:
              message = 'Location information is unavailable.';
              break;
            case err.TIMEOUT:
              message = 'Location request timed out.';
              break;
          }
        }
        setError(message);
        setStep('error');
      }
    };

    runSequence();
    
    return () => {
      clearTimeout(timer);
    };
  }, []);

  const renderContent = () => {
    switch (step) {
      case 'started':
      case 'location':
        return (
          <div className="flex items-center gap-3">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <p>Acquiring your location...</p>
          </div>
        );
      case 'calling':
        return (
          <div className="flex items-center gap-3">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <p>Calling primary contact: {primaryContact?.name}</p>
          </div>
        );
      case 'messaging':
        return (
          <div className="flex items-center gap-3">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <p>Sending alerts to {contacts.length} contacts...</p>
          </div>
        );
      case 'done':
        return (
          <div className="flex items-center gap-3 text-green-600">
            <CheckCircle className="h-6 w-6" />
            <p>Emergency alerts sent. Help is on the way.</p>
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center gap-3 text-destructive">
            <ShieldAlert className="h-6 w-6" />
            <p>{error}</p>
          </div>
        )
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl text-destructive">
            <ShieldAlert className="h-7 w-7"/> SOS Activated
          </DialogTitle>
          <DialogDescription>
            Stay calm. We are contacting your emergency contacts.
          </DialogDescription>
        </DialogHeader>
        
        <div className="my-6 space-y-4">
            <div className="p-4 bg-secondary rounded-lg font-medium">
                {renderContent()}
            </div>
            {location && (
                <div className="p-4 border rounded-lg text-sm">
                    <p className="font-semibold flex items-center gap-2"><MapPin className="h-4 w-4"/> Your Current Location:</p>
                    <p className="text-muted-foreground">Latitude: {location.latitude.toFixed(5)}</p>
                    <p className="text-muted-foreground">Longitude: {location.longitude.toFixed(5)}</p>
                    <p className="text-muted-foreground">Accuracy: {location.accuracy.toFixed(0)} meters</p>
                </div>
            )}
        </div>
        
        <DialogFooter>
          <Button type="button" variant="destructive" onClick={onClose} className="w-full">
            Cancel SOS
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
