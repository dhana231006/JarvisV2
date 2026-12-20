"use client";

import { useEffect, useRef, useCallback } from 'react';
import { useJarvisStore, VoiceState } from '@/store/useJarvisStore';
import { processCommand } from '@/lib/assistant';

export function useSpeechRecognition() {
  const recognitionRef = useRef<any>(null);
  const { 
    voice, 
    setVoiceState, 
    updateTranscript, 
    setArmed,
    resetTranscript 
  } = useJarvisStore();

  const startRecognition = useCallback(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log("Recognition Started");
        setVoiceState('armed');
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (interimTranscript) {
          setVoiceState('listening');
          updateTranscript(interimTranscript, false);
        }

        if (finalTranscript) {
          updateTranscript(finalTranscript, true);
          processCommand(finalTranscript);
          console.log("Final Transcript:", finalTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        // Silencing non-critical or transient errors to keep the cockpit diagnostics clean
        if (event.error === 'no-speech' || event.error === 'aborted' || event.error === 'network') {
          console.warn(`Speech recognition transient error: ${event.error}. Re-arming...`);
          setVoiceState('armed');
          return;
        }

        console.error("Critical Recognition Error", event.error);
        setVoiceState('error');
      };

      recognition.onend = () => {
        console.log("Recognition Ended");
        // Auto-restart if we are still armed
        if (useJarvisStore.getState().voice.isArmed) {
          recognition.start();
        } else {
          setVoiceState('idle');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    }
  }, [setVoiceState, updateTranscript, setArmed]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setArmed(false);
      setVoiceState('idle');
    }
  }, [setArmed, setVoiceState]);

  return { startRecognition, stopRecognition };
}
