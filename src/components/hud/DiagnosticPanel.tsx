"use client";

import React from "react";
import { motion } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";

export default function DiagnosticPanel() {
  const { status } = useJarvisStore();

  return (
    <div className="flex flex-col gap-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatItem label="CPU" value="4.2%" />
        <StatItem label="RAM" value="6.1GB" />
        <StatItem label="NET" value="12ms" />
        <StatItem label="HDD" value="82%" />
      </div>

      {/* Load Indicators */}
      <div className="space-y-3">
        <LoadBar label="Neural Load" value={status === 'thinking' ? 95 : 10} />
        <LoadBar label="Network IO" value={status === 'responding' ? 80 : 5} />
        <LoadBar label="Security Lvl" value={100} />
      </div>

      {/* Data Stream */}
      <div className="mt-2 p-2 bg-black/20 rounded border border-white/5 font-mono text-[8px] text-jarvis-core/40 h-24 overflow-hidden">
         <div className="animate-pulse">_STREAMING_TELEMETRY...</div>
         <div>[SYSTEM] NEURAL_INTERFACE: STABLE</div>
         <div>[SYSTEM] MEMORY_BANK: OPTIMAL</div>
         <div>[SYSTEM] DATA_BUS: CALIBRATED</div>
         <div className="opacity-20 mt-1">
            0x4F 0x52 0x44 0x49 0x4E 0x41 0x54 0x45 0x5F 0x53 0x59 0x53 0x54 0x45 0x4D 0x5F 0x4C 0x4F 0x41 0x44
         </div>
      </div>
    </div>
  );
}

function StatItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-white/5 p-2 border-l border-jarvis-core/20">
      <div className="text-[7px] text-white/30 uppercase tracking-widest">{label}</div>
      <div className="text-[10px] text-jarvis-core font-mono font-bold">{value}</div>
    </div>
  );
}

function LoadBar({ label, value }: { label: string, value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[7px] uppercase tracking-widest text-white/30">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-0.5 bg-white/5 w-full relative">
        <motion.div 
          animate={{ width: `${value}%` }}
          className="absolute inset-0 bg-jarvis-core shadow-[0_0_5px_rgba(0,224,255,0.8)]"
        />
      </div>
    </div>
  );
}
