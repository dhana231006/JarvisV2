"use client";

import React from "react";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Activity, Shield, Terminal, Search, Database, Settings, Home } from "lucide-react";

export default function CommandRail() {
  const { intel, setMode } = useJarvisStore();

  const modes = [
    { id: 'core', icon: Home, label: 'Core' },
    { id: 'terminal', icon: Terminal, label: 'Term' },
    { id: 'research', icon: Search, label: 'Res' },
    { id: 'security', icon: Shield, label: 'Sec' },
    { id: 'memory', icon: Database, label: 'Mem' },
    { id: 'settings', icon: Settings, label: 'Set' },
  ];

  return (
    <div className="flex flex-col gap-6 items-center">
      <div className="mb-4">
        <Activity className="w-5 h-5 text-amber animate-pulse" />
      </div>
      
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => setMode(mode.id as any)}
          className={`group relative flex flex-col items-center gap-1 transition-all duration-300 ${
            intel.activeMode === mode.id ? 'text-amber' : 'text-silver hover:text-white'
          }`}
        >
          <div className={`p-2 rounded-sm border transition-all duration-300 ${
            intel.activeMode === mode.id 
              ? 'bg-amber/10 border-amber/50 amber-glow' 
              : 'border-transparent group-hover:border-border'
          }`}>
            <mode.icon className="w-4 h-4" />
          </div>
          <span className="text-[7px] uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
            {mode.label}
          </span>
          
          {intel.activeMode === mode.id && (
            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-1 h-6 bg-amber rounded-r-full" />
          )}
        </button>
      ))}
    </div>
  );
}
