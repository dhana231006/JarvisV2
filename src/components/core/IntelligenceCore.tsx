"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";

export default function IntelligenceCore() {
  const { voice, intel } = useJarvisStore();

  const getCoreConfig = () => {
    switch (voice.state) {
      case 'listening': return { rotate: 0, scale: 1.1, opacity: 0.8, color: 'var(--color-amber)' };
      case 'processing': return { rotate: 360, scale: 0.9, opacity: 1, color: 'var(--color-amber)' };
      case 'speaking': return { rotate: 180, scale: 1.05, opacity: 1, color: 'var(--color-amber)' };
      case 'interrupted': return { rotate: -45, scale: 1, opacity: 1, color: 'var(--color-crimson)' };
      case 'error': return { rotate: 15, scale: 0.8, opacity: 0.5, color: 'var(--color-crimson)' };
      default: return { rotate: 0, scale: 1, opacity: 0.3, color: 'var(--color-silver)' };
    }
  };

  const config = getCoreConfig();

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
      
      {/* 1. Main Construction Ring */}
      <motion.div
        animate={{ 
          rotate: config.rotate,
          scale: config.scale,
          borderColor: config.color,
        }}
        transition={{ duration: 1, ease: "anticipate" }}
        className="relative w-64 h-64 border border-white/5 rounded-full flex items-center justify-center"
      >
        {/* Orbital Arcs */}
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              rotate: [i * 90, (i * 90) + 360],
              opacity: [0.1, 0.4, 0.1],
              scale: voice.state === 'processing' ? [1, 1.2, 1] : 1
            }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-t border-amber/30 rounded-full"
            style={{ padding: i * 12 }}
          />
        ))}

        {/* 2. Technical Reticle Fragments */}
        <div className="absolute inset-0 flex items-center justify-center">
           {[...Array(4)].map((_, i) => (
             <div 
               key={i} 
               className="absolute w-8 h-1 bg-white/10" 
               style={{ transform: `rotate(${i * 90}deg) translateY(-120px)` }} 
             />
           ))}
        </div>

        {/* 3. The Central Engine */}
        <div className="relative w-32 h-32 flex items-center justify-center">
           {/* Scan Rails */}
           <motion.div 
             animate={{ 
               rotate: voice.state === 'processing' ? 360 : 0,
               scale: voice.state === 'speaking' ? [1, 1.1, 1] : 1
             }}
             transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
             className="absolute inset-0 border-[0.5px] border-amber/10 rounded-sm rotate-45"
           />
           
           {/* Inner Core Pulsar */}
           <motion.div
              animate={{ 
                backgroundColor: config.color,
                boxShadow: [`0 0 20px ${config.color}22`, `0 0 60px ${config.color}44`, `0 0 20px ${config.color}22`],
                scale: voice.state === 'listening' ? [1, 1.2, 1] : 1
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-12 h-12 rounded-sm rotate-45"
           />
           
           {/* Data Labels (Asymmetrical) */}
           <div className="absolute -top-12 -right-12 flex flex-col items-start gap-1">
              <span className="text-[6px] text-amber font-mono opacity-50">CORE_SYNC_77</span>
              <div className="w-12 h-[1px] bg-amber/20" />
           </div>
           
           <div className="absolute -bottom-16 -left-16 flex flex-col items-end gap-1">
              <div className="flex gap-0.5">
                 {[...Array(5)].map((_, i) => (
                   <div key={i} className={`w-1 h-1 ${i < 3 ? 'bg-amber' : 'bg-white/10'}`} />
                 ))}
              </div>
              <span className="text-[6px] text-silver font-mono">STABILITY_0.98</span>
           </div>
        </div>
      </motion.div>

      {/* Floating Tactical Bits */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
         <div className="w-[450px] h-[1px] bg-white/5 rotate-12" />
         <div className="w-[450px] h-[1px] bg-white/5 -rotate-12" />
      </div>
    </div>
  );
}
