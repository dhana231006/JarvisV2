"use client";

import React from "react";
import { motion } from "framer-motion";

export default function BlueprintHero() {
  return (
    <div className="relative w-full h-full flex items-center justify-center opacity-40 mix-blend-screen">
      {/* Central Blueprint SVG */}
      <svg
        viewBox="0 0 800 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[120%] h-[120%] stroke-jarvis-core/30"
      >
        {/* Head Outline */}
        <motion.path
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 3, ease: "easeInOut" }}
          d="M400 150 C300 150 250 200 250 300 C250 450 300 550 400 550 C500 550 550 450 550 300 C550 200 500 150 400 150Z"
          strokeWidth="1"
        />
        
        {/* Eye Slots */}
        <motion.path
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.5, 1] }}
          transition={{ duration: 4, repeat: Infinity }}
          d="M320 320 L380 340 M420 340 L480 320"
          strokeWidth="2"
          className="stroke-jarvis-core"
        />

        {/* Chest Piece (Arc Reactor) */}
        <circle cx="400" cy="700" r="80" strokeWidth="1" strokeDasharray="5 5" />
        <circle cx="400" cy="700" r="50" strokeWidth="2" />
        <motion.circle
          cx="400"
          cy="700"
          r="30"
          fill="rgba(0, 224, 255, 0.1)"
          animate={{ r: [30, 35, 30] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Grid Lines */}
        <line x1="0" y1="400" x2="800" y2="400" strokeWidth="0.5" strokeDasharray="2 2" />
        <line x1="400" y1="0" x2="400" y2="800" strokeWidth="0.5" strokeDasharray="2 2" />
        
        {/* Dimension Lines */}
        <path d="M200 150 L200 550" strokeWidth="0.5" />
        <path d="M190 150 L210 150 M190 550 L210 550" strokeWidth="0.5" />
        <text x="170" y="350" fill="currentColor" transform="rotate(-90, 170, 350)" className="text-[10px] font-mono opacity-50">HELMET_EXT_01</text>
      </svg>

      {/* Pulsing Core Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,224,255,0.05)_0%,transparent_50%)] animate-pulse" />
    </div>
  );
}
