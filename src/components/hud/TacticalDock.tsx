"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Mic, MicOff, MessageSquare, Volume2, InterruptorIcon as Interrupt } from "lucide-react";

export default function TacticalDock() {
  const { voice, intel } = useJarvisStore();

  return (
    <div className="w-full h-full flex flex-col px-6 py-2 overflow-hidden">
      {/* Top Section: Interim Transcript & State */}
      <div className="flex-1 flex items-center justify-between gap-8 overflow-hidden">
        
        {/* Left: Waveform Container */}
        <div className="w-1/4 h-16 bg-graphite/40 border border-border rounded-sm relative overflow-hidden flex items-center justify-center">
           {/* WaveformFlux Placeholder */}
           <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <div className="flex gap-0.5 items-end h-8">
                 {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: voice.state === 'listening' ? [4, 20, 8, 24, 4] : 2 }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                      className="w-1 bg-amber"
                    />
                 ))}
              </div>
           </div>
           <div className="relative z-10 flex flex-col items-center">
              <span className="text-[7px] uppercase tracking-widest text-silver mb-1">Audio Feedback</span>
              <div className="flex items-center gap-2">
                 {voice.state === 'listening' ? <Mic className="w-3 h-3 text-amber animate-pulse" /> : <MicOff className="w-3 h-3 text-silver/30" />}
                 <span className={`text-[9px] uppercase font-bold tracking-widest ${voice.state === 'listening' ? 'text-amber' : 'text-silver/50'}`}>
                    {voice.state}
                 </span>
              </div>
           </div>
        </div>

        {/* Center: Live Transcript Stream */}
        <div className="flex-1 h-16 flex flex-col justify-center overflow-hidden">
           <AnimatePresence mode="popLayout">
              {voice.interimTranscript ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-lg font-medium text-data italic line-clamp-2"
                >
                  "{voice.interimTranscript}"
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  className="text-xs uppercase tracking-[0.4em] text-silver font-light"
                >
                  {voice.isArmed ? 'Standing by for voice command...' : 'System offline'}
                </motion.div>
              )}
           </AnimatePresence>
        </div>

        {/* Right: State Indicators */}
        <div className="w-1/4 flex items-center justify-end gap-6">
           <div className="flex flex-col items-end">
              <span className="text-[7px] uppercase text-silver">Intent Engine</span>
              <span className="text-[10px] text-amber font-mono">{intel.activeIntent || 'NONE'}</span>
           </div>
           <div className={`p-3 rounded-full border ${voice.state === 'speaking' ? 'border-amber bg-amber/10 animate-pulse' : 'border-border'}`}>
              {voice.state === 'speaking' ? <Volume2 className="w-5 h-5 text-amber" /> : <MessageSquare className="w-5 h-5 text-silver/40" />}
           </div>
        </div>
      </div>

      {/* Bottom Section: Progress Bar / Turn Indicator */}
      <div className="h-4 flex items-center gap-4 border-t border-border mt-2 pt-2">
         <div className="flex-1 h-1 bg-border/30 rounded-full overflow-hidden">
            <motion.div 
               animate={{ 
                 width: voice.state === 'processing' ? '100%' : '0%',
                 transition: { duration: 1, repeat: Infinity }
               }}
               className="h-full bg-amber" 
            />
         </div>
         <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${voice.isMicAllowed ? 'bg-amber' : 'bg-crimson'}`} />
            <span className="text-[8px] uppercase tracking-widest text-silver">Link: {voice.isMicAllowed ? 'SECURE' : 'RESTRICTED'}</span>
         </div>
      </div>
    </div>
  );
}
