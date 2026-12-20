"use client";

import React from "react";
import { motion } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";

export default function JarvisCore() {
  const { status } = useJarvisStore();

  const getCoreColor = () => {
    switch (status) {
      case "thinking": return "#FF4D00";
      case "error": return "#FF0000";
      default: return "#00E0FF";
    }
  };

  const color = getCoreColor();

  return (
    <div className="relative w-96 h-96 flex items-center justify-center scale-110">
      
      {/* 1. Extreme Outer Blueprint Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 border border-jarvis-core/5 rounded-full"
      >
         {[...Array(4)].map((_, i) => (
           <div 
             key={i} 
             className="absolute w-2 h-0.5 bg-jarvis-core/20" 
             style={{ top: '50%', left: '50%', transform: `translate(-50%, -50%) rotate(${i * 90}deg) translateY(-192px)` }} 
           />
         ))}
      </motion.div>

      {/* 2. Rotating Ticks Ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute inset-4 rounded-full"
      >
        {[...Array(36)].map((_, i) => (
          <div
            key={i}
            className={`absolute top-0 left-1/2 w-[1px] h-2 bg-jarvis-core origin-bottom ${i % 9 === 0 ? 'opacity-60 h-3 w-[2px]' : 'opacity-10'}`}
            style={{ 
              transform: `translateX(-50%) rotate(${i * 10}deg) translateY(-170px)`,
            }}
          />
        ))}
      </motion.div>

      {/* 3. Solid Technical Dash Ring */}
      <motion.div
        animate={{ rotate: 180 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-16 border-2 border-jarvis-core/10 rounded-full border-dashed p-1"
      />

      {/* 4. The Hexagonal Shell */}
      <div className="relative w-56 h-56 flex items-center justify-center">
         {/* Pulsing Hex Grid Background */}
         <div className="absolute inset-4 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #00E0FF 0.5px, transparent 0.5px)', backgroundSize: '10px 10px' }} />
         
         <motion.div
           animate={{ 
             boxShadow: [
               `0 0 40px ${color}11`,
               `0 0 80px ${color}22`,
               `0 0 40px ${color}11`
             ],
             scale: status === 'listening' ? [1, 1.02, 1] : 1
           }}
           transition={{ duration: 3, repeat: Infinity }}
           className="absolute inset-0 rounded-full border border-white/5 bg-black/40 backdrop-blur-xl"
         />

         {/* Inner Ring Mechanism */}
         <motion.div
           animate={{ rotate: status === 'thinking' ? 360 : 0 }}
           transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
           className="relative w-32 h-32 border-4 border-jarvis-core/20 rounded-full flex items-center justify-center"
         >
            {/* The Floating Arc Segments */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ rotate: [0, 360], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: (i + 1) * 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-t-2 border-jarvis-core rounded-full"
                style={{ scale: 1 - (i * 0.15) }}
              />
            ))}
         </motion.div>

         {/* Epicenter */}
         <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-black/80 w-16 h-16 rounded-full border border-white/10 flex items-center justify-center shadow-inner">
                <motion.div 
                  animate={{ 
                    rotate: status === 'responding' ? [0, 90, 180, 270, 360] : 45,
                    scale: status === 'listening' ? [1, 1.4, 1] : 1,
                    boxShadow: [`0 0 10px ${color}`, `0 0 25px ${color}`, `0 0 10px ${color}`]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-8 h-8 rounded-sm"
                  style={{ backgroundColor: color }}
                />
            </div>
         </div>
      </div>

      {/* Corner Data Tags (The Blueprint Numbers) */}
      <div className="absolute inset-0 pointer-events-none text-jarvis-core/30 text-[7px] font-mono p-4">
         <div className="absolute top-0 right-0">VAL_X_092</div>
         <div className="absolute bottom-10 left-10">CORE_STABLE_V4</div>
         <div className="absolute top-1/2 -right-4 rotate-90 tracking-widest text-[5px]">HELMET_EXT_01</div>
      </div>

      {/* Bottom Status Gauge */}
      <div className="absolute -bottom-10 flex flex-col items-center">
         <span className="text-[10px] tracking-[0.6em] uppercase text-white font-light opacity-40 mb-1">{status === 'idle' ? 'Awaiting Interaction' : status}</span>
         <div className="flex gap-1 h-0.5">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ opacity: status === 'thinking' ? [0.1, 1, 0.1] : 0.2 }}
                transition={{ delay: i * 0.05, repeat: Infinity }}
                className="w-1 bg-jarvis-core"
              />
            ))}
         </div>
      </div>
    </div>
  );
}
