
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useFormState } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Mic, Square, LoaderCircle, AlertTriangle } from 'lucide-react';
import { handleSafeWordDetection, type ActionState } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

interface SafeWordCardProps {
  safeWord: string;
  onSafeWordChange: (word: string) => void;
  onSafeWordDetected: () => void;
  className?: string;
}

const initialState: ActionState = {};

export function SafeWordCard({ safeWord, onSafeWordChange, onSafeWordDetected }: SafeWordCardProps) {
  const [isListening, setIsListening] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [state, formAction] = useFormState(handleSafeWordDetection, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.error,
      });
    }
    if (state.message) {
      toast({
        title: "Detection Result",
        description: state.message,
      });
    }
    if (state.safeWordDetected) {
      onSafeWordDetected();
    }
  }, [state, toast, onSafeWordDetected]);

  const startListening = async () => {
    if (isListening) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsListening(true);
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          const formData = new FormData();
          formData.append('safeWord', safeWord);
          formData.append('audioDataUri', base64Audio);
          formAction(formData);
        };
        // Stop all tracks to release media devices
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({
        variant: "destructive",
        title: "Microphone Error",
        description: "Could not access the microphone. Please check your browser permissions.",
      });
    }
  };

  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && isListening) {
      mediaRecorderRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6" />
          Safe Word
        </CardTitle>
        <CardDescription>
          Activate the SOS by saying your safe word.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="safe-word-input">Your safe word is:</Label>
          <Input
            id="safe-word-input"
            type="text"
            value={safeWord}
            onChange={(e) => onSafeWordChange(e.target.value)}
            placeholder="e.g., Angel"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={isListening ? stopListening : startListening}
            className="w-full"
            disabled={!safeWord}
          >
            {isListening ? (
              <>
                <Square className="mr-2 h-4 w-4" /> Stop Listening
              </>
            ) : (
              <>
                <Mic className="mr-2 h-4 w-4" /> Listen for Safe Word
              </>
            )}
          </Button>
        </div>
        {isListening && (
          <div className="flex items-center justify-center p-2 text-primary bg-primary/10 rounded-lg">
             <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
             <span>Listening...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
