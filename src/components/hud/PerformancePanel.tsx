"use client";

import React from "react";
import { motion } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Gauge, Activity, Clock } from "lucide-react";

export default function PerformancePanel() {
  const { metrics } = useJarvisStore();
  
  const latency = metrics.latency || { stt: 0, routing: 0, execution: 0, tts: 0 };
  const total = (latency.stt || 0) + (latency.routing || 0) + (latency.execution || 0);

  const MetricRow = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className="flex justify-between items-center text-[8px] uppercase tracking-widest border-b border-white/5 py-1.5">
      <span className="text-white/40">{label}</span>
      <span className={color}>{value}ms</span>
    </div>
  );

  return (
    <div className="h-full flex flex-col gap-2 p-3 bg-white/[0.02] border border-white/10 rounded-lg overflow-hidden relative group">
      <div className="flex items-center gap-2 mb-2">
        <Gauge className="w-3 h-3 text-jarvis-core" />
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">Performance Link</h3>
      </div>

      <div className="flex-grow flex flex-col gap-1 overflow-y-auto pr-1">
        <MetricRow label="Transcribe" value={latency.stt} color="text-blue-400" />
        <MetricRow label="Route Logic" value={latency.routing} color="text-purple-400" />
        <MetricRow label="Local Exec" value={latency.execution} color="text-green-400" />
        <MetricRow label="Voice Gen" value={latency.tts} color="text-orange-400" />
      </div>

      <div className="mt-2 pt-2 border-t border-white/10 flex justify-between items-center">
         <span className="text-[9px] uppercase tracking-tighter text-white/20">System Latency</span>
         <span className={`text-xs font-mono font-bold ${total > 500 ? 'text-red-400' : 'text-jarvis-core'}`}>
           {total} <span className="text-[8px] font-normal opacity-50">MS</span>
         </span>
      </div>

      <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
        <Activity className="w-12 h-12 text-jarvis-core" />
      </div>
    </div>
  );
}
