"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import { HardDrive, Activity, Terminal, Shield, Clock } from "lucide-react";

const TelemetryCard = ({ title, icon: Icon, children }: { title: string, icon: any, children: React.ReactNode }) => (
  <div className="w-full border-b border-border p-4 bg-graphite/10">
    <div className="flex items-center gap-2 mb-3">
      <Icon className="w-3 h-3 text-amber" />
      <span className="text-[10px] uppercase font-bold tracking-widest text-silver">{title}</span>
    </div>
    {children}
  </div>
);

export default function TelemetrySidebar() {
  const { intel } = useJarvisStore();

  return (
    <div className="flex flex-col h-full">
      <TelemetryCard title="System Diagnostics" icon={Activity}>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="hud-label">Subsystem Alpha</span>
            <span className="text-[10px] font-mono text-amber">Active</span>
          </div>
          <div className="w-full h-0.5 bg-border">
             <motion.div animate={{ width: '80%' }} className="h-full bg-amber" />
          </div>
          <div className="flex justify-between items-center">
            <span className="hud-label">Link Encryption</span>
            <span className="text-[10px] font-mono text-amber">SECURED</span>
          </div>
        </div>
      </TelemetryCard>

      <TelemetryCard title="Memory Strips" icon={Clock}>
        <div className="space-y-1">
          <AnimatePresence>
            {intel.history.slice(-4).map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-2 bg-white/5 border-l border-amber/30 flex flex-col gap-1"
              >
                <span className="text-[8px] uppercase text-amber font-bold">{msg.role}</span>
                <span className="text-[9px] text-silver line-clamp-1 truncate italic">
                  "{msg.content}"
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </TelemetryCard>

      <TelemetryCard title="Active Modules" icon={Shield}>
         <div className="grid grid-cols-2 gap-2">
            {['Speech', 'Vision', 'Memory', 'Tools', 'Reasoning', 'Network'].map(mod => (
              <div key={mod} className="flex items-center gap-1 border border-border p-1 bg-white/5">
                 <div className="w-1 h-1 bg-amber" />
                 <span className="text-[8px] text-silver uppercase">{mod}</span>
              </div>
            ))}
         </div>
      </TelemetryCard>

      <TelemetryCard title="Terminal Trace" icon={Terminal}>
         <div className="bg-black/40 p-2 rounded-sm border border-border">
            <div className="text-[9px] font-mono text-amber opacity-80 leading-tight">
               &gt; init_subsystem_0x1<br/>
               &gt; verify_permissions...<br/>
               &gt; link_established: ok<br/>
               &gt; core_temp: 34C
            </div>
         </div>
      </TelemetryCard>
    </div>
  );
}
