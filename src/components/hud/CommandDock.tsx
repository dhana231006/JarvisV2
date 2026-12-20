"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2, VolumeX, Terminal } from "lucide-react";
import { useJarvisStore } from "@/store/useJarvisStore";
import { speechManager } from "@/lib/speech";
import { processCommand } from "@/lib/assistant";
import { useEffect } from "react";

export default function CommandDock() {
  const { status, setStatus, setPartialTranscript, isMuted, toggleMute } = useJarvisStore();

  const toggleListening = () => {
    if (status === "listening") {
      setStatus("idle");
    } else {
      setStatus("listening");
    }
  };

  useEffect(() => {
    if (status === "listening") {
      speechManager.startListening(
        (text, isFinal) => {
          if (isFinal) {
            setPartialTranscript("");
            processCommand(text);
          } else {
            setPartialTranscript(text);
          }
        },
        (err) => {
          if (err !== "no-speech") {
            setStatus("error");
            setTimeout(() => setStatus("idle"), 2000);
          }
        }
      );
    } else {
      speechManager.stopListening();
    }

    return () => {
      speechManager.stopListening();
    };
  }, [status, setStatus, setPartialTranscript]);


  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Audio Status Label */}
      <div className="flex items-center gap-4 text-[8px] uppercase tracking-[0.4em] text-white/20">
         <div className="w-8 h-px bg-white/5" />
         <span>{status === 'listening' ? 'NEURAL_VOICE_ACTIVE' : 'AUDIO_ARRAY_STANDBY'}</span>
         <div className="w-8 h-px bg-white/5" />
      </div>

      <div className="w-full h-16 flex items-center bg-black/40 border border-white/5 hud-panel-skew px-8 backdrop-blur-xl relative justify-between">
        {/* Left Side: Mute Control */}
        <button onClick={toggleMute} className="text-jarvis-core/40 hover:text-jarvis-core transition-colors group">
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          <span className="absolute -bottom-6 left-6 text-[6px] opacity-0 group-hover:opacity-100 transition-opacity">TOGGLE_AUDIO_LOGIC</span>
        </button>

        {/* Center: Waveform Visualization (Mock) */}
        <div className="flex items-center gap-1.5 h-8">
           {[...Array(12)].map((_, i) => (
             <motion.div
               key={i}
               animate={{ 
                 height: status === 'listening' ? [4, Math.random() * 24 + 4, 4] : 4,
                 opacity: status === 'listening' ? 1 : 0.2
               }}
               transition={{ duration: 0.3, repeat: Infinity, delay: i * 0.05 }}
               className="w-1 bg-jarvis-core/60 rounded-full"
             />
           ))}
        </div>

        {/* Right Side: Microphone Toggle */}
        <button 
          onClick={toggleListening}
          className={`relative group p-4 transition-all rounded-full ${status === "listening" ? "bg-jarvis-core/20 text-jarvis-core" : "text-white/20 hover:text-white/40"}`}
        >
          {status === "listening" ? <Mic size={24} /> : <MicOff size={24} />}
          
          {/* Pulsing indicator when listening */}
          {status === 'listening' && (
             <motion.div 
               animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="absolute inset-0 rounded-full border border-jarvis-core"
             />
          )}

          <span className="absolute -bottom-6 right-6 text-[6px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {status === 'listening' ? 'STOP_LISTENING' : 'INITIALIZE_VOICE_LINK'}
          </span>
        </button>

        {/* HUD Decoration */}
        <div className="absolute top-0 left-1/4 w-12 h-0.5 bg-jarvis-core shadow-[0_0_10px_rgba(0,224,255,0.8)]" />
        <div className="absolute bottom-0 right-1/4 w-12 h-0.5 bg-white/10" />
      </div>

      {/* Transcription Feedback (Floating) */}
      <AnimatePresence>
         {status === 'listening' && (
           <motion.div 
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: 10 }}
             className="text-[10px] font-mono text-jarvis-core/60 tracking-wider uppercase animate-pulse"
           >
              Capturing Neural Stream...
           </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
