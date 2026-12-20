"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface BootSequenceProps {
  onComplete: () => void;
}

export default function BootSequence({ onComplete }: BootSequenceProps) {
  const [stage, setStage] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const bootLogs = [
    "FRIDAY_SYSTEM_INTEGRITY_CHECK... PASS",
    "RE-ROUTING_NEURAL_SYNAPSE_ARRAY... DONE",
    "VOICE_SYNTH_CALIBRATION_IE_01... ACTIVE",
    "ESTABLISHING_HIGH_SPEED_DATA_LINK...",
    "HUD_VECTORS_STABILIZED...",
    "ENVIRONMENTAL_SCAN_COMPLETE...",
    "USER_IDENTITY_VERIFIED... WELCOME BOSS",
    "FRIDAY_ONLINE_V3.1.0",
  ];

  useEffect(() => {
    let currentLog = 0;
    const interval = setInterval(() => {
      if (currentLog < bootLogs.length) {
        setLogs(prev => [...prev, bootLogs[currentLog]]);
        currentLog++;
      } else {
        clearInterval(interval);
        setTimeout(() => onComplete(), 1000); // Final delay before handover
      }
    }, 400);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.1 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-8 overflow-hidden"
    >
      {/* Central Startup Visual */}
      <div className="relative w-64 h-64 mb-12">
        <motion.div
          animate={{ 
            rotate: 360,
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 4, ease: "linear" }}
          className="absolute inset-0 border-2 border-jarvis-core/20 rounded-full"
        />
        <motion.div
          animate={{ scale: [0.8, 1, 0.8], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-8 bg-jarvis-core/10 rounded-full blur-xl"
        />
        <div className="absolute inset-0 flex items-center justify-center">
           <span className="text-jarvis-core font-bold tracking-[0.5em] text-xl animate-pulse">INIT</span>
        </div>
      </div>

      {/* Scrolling Logs */}
      <div className="w-full max-w-md font-mono text-[10px] space-y-1 text-jarvis-core/60 h-40 overflow-hidden flex flex-col justify-end">
         <AnimatePresence>
            {logs.map((log, i) => (
               <motion.div
                 key={i}
                 initial={{ opacity: 0, x: -20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="flex gap-4"
               >
                 <span className="text-white/20">[{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                 <span className="glow-text">{log}</span>
               </motion.div>
            ))}
         </AnimatePresence>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-lg mt-12 bg-white/5 h-1 rounded-full overflow-hidden relative">
         <motion.div
           initial={{ width: 0 }}
           animate={{ width: "100%" }}
           transition={{ duration: 3.5, ease: "easeInOut" }}
           className="h-full bg-jarvis-core shadow-[0_0_15px_#00E0FF]"
         />
      </div>

      <div className="mt-4 text-[10px] text-white/20 tracking-[1em] uppercase">
         System Loading
      </div>
    </motion.div>
  );
}
