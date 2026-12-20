"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import IntelligenceCore from "@/components/core/IntelligenceCore";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { localAgent } from "@/lib/localAgent";

export default function JarvisApp() {
  const { voice, intel, setArmed, updateTelemetry } = useJarvisStore();
  const { startRecognition } = useSpeechRecognition();
  const [hasStarted, setHasStarted] = useState(false);

  // Telemetry & Health Check Loop
  useEffect(() => {
    const updateStats = async () => {
      const isOnline = await localAgent.checkHealth();
      
      updateTelemetry({
        backendStatus: isOnline ? 'online' : 'offline',
        cpu: isOnline ? Math.floor(Math.random() * 15) + 5 : 0,
        ram: isOnline ? Math.floor(Math.random() * 10) + 40 : 0,
      });
    };

    updateStats();
    const interval = setInterval(updateStats, 5000);
    return () => clearInterval(interval);
  }, [updateTelemetry]);

  // Initialize Voice Loop on First Click
  const handleInitialStart = () => {
    if (!hasStarted) {
      setHasStarted(true);
      setArmed(true);
      startRecognition();
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative bg-transparent">
      
      {/* Background Ambience for Center Stage */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
        <div className="w-[800px] h-[800px] border border-amber/5 rounded-full" />
        <div className="w-[600px] h-[600px] border border-amber/10 rounded-full" />
      </div>

      {/* Main Core Interaction Area */}
      <div 
        className="relative z-10 flex flex-col items-center cursor-pointer group"
        onClick={handleInitialStart}
      >
        <IntelligenceCore />
        
        <AnimatePresence>
          {!hasStarted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-20 flex flex-col items-center gap-2"
            >
              <span className="text-[10px] uppercase tracking-[0.5em] text-amber animate-pulse">
                Click to Initialize Command Link
              </span>
              <div className="w-48 h-[1px] bg-amber/20" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conversation Overlay (Asymmetrical) */}
        <AnimatePresence>
          {intel.history.length > 0 && !intel.focusMode && (
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute -left-96 top-0 w-80 p-4 border-l-2 border-amber/40 bg-graphite/40 backdrop-blur-md"
            >
               <span className="hud-label mb-2 block">Latest Intake</span>
               <p className="text-sm text-data font-medium italic">
                 "{intel.history[intel.history.length - 1].content}"
               </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Focus Mode Rendering */}
      <AnimatePresence>
        {intel.focusMode && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 bg-obsidian/90 backdrop-blur-2xl flex flex-col items-center justify-center p-12"
          >
             <div className="max-w-4xl w-full flex flex-col gap-8">
                <div className="flex items-center gap-4 border-b border-amber/30 pb-4">
                   <div className="w-3 h-3 bg-amber animate-pulse" />
                   <h2 className="text-2xl font-bold uppercase tracking-widest text-amber">Active Intelligence reasoning</h2>
                </div>
                
                <div className="text-xl text-data leading-relaxed font-light">
                   {intel.responseStream || "Awaiting neural stream..."}
                </div>

                <div className="flex gap-2">
                   {[...Array(3)].map((_, i) => (
                     <motion.div
                        key={i}
                        animate={{ height: [8, 24, 8] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                        className="w-1 bg-amber/40"
                     />
                   ))}
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
