"use client";

import React from "react";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Wifi, Cpu, Database, Gauge, Zap } from "lucide-react";

export default function StatusStrip() {
  const { telemetry, voice, intel } = useJarvisStore();

  const metrics = [
    { label: 'Backnd', value: telemetry.backendStatus, icon: Wifi, color: telemetry.backendStatus === 'online' ? 'text-amber' : 'text-crimson' },
    { label: 'CPU', value: `${telemetry.cpu}%`, icon: Cpu },
    { label: 'RAM', value: `${telemetry.ram}%`, icon: Database },
    { label: 'Voice', value: voice.state, icon: Zap, color: 'text-amber' },
    { label: 'Lat_S', value: `${telemetry.sttLatency}ms`, icon: Gauge },
    { label: 'Lat_M', value: `${telemetry.modelLatency}ms`, icon: Gauge },
  ];

  return (
    <div className="w-full flex items-center justify-between px-2">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-amber animate-pulse rounded-full" />
          <span className="text-[10px] font-bold tracking-[0.2em] text-white">JARVIS V2.0_</span>
        </div>

        <div className="flex items-center gap-4 border-l border-border pl-4">
          {metrics.map((m) => (
            <div key={m.label} className="flex items-center gap-1.5">
              <m.icon className={`w-3 h-3 ${m.color || 'text-silver'}`} />
              <div className="flex flex-col">
                <span className="text-[6px] uppercase text-silver leading-none">{m.label}</span>
                <span className={`text-[8px] font-mono leading-none ${m.color || 'text-data'}`}>
                  {m.value.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-2 py-0.5 bg-amber/5 border border-amber/20 rounded-sm">
          <span className="text-[7px] text-amber uppercase tracking-widest font-bold">Model: {intel.activeModel}</span>
        </div>
        <div className="text-[8px] text-silver/50 font-mono">
          SECURE_NODE_0x1F2A
        </div>
      </div>
    </div>
  );
}
