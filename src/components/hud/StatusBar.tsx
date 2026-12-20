"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Shield, Cpu, Wifi, Activity } from "lucide-react";

export default function StatusBar() {
  const { status, agentStatus } = useJarvisStore();
  const [time, setTime] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full flex items-center justify-between font-mono text-[9px] tracking-widest text-white/40">
      {/* Left: Identity */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
           <div className="w-1.5 h-1.5 bg-jarvis-core rotate-45" />
           <span className="text-jarvis-core font-bold text-[10px] tracking-[0.4em]">JARVIS_OS_V4.0</span>
        </div>
        <div className="flex items-center gap-2 border-l border-white/5 pl-4">
           <Activity size={10} className="text-jarvis-core/40" />
           <span>STATUS: <span className="text-white/80">{status.toUpperCase()}</span></span>
        </div>
      </div>

      {/* Center: Clock */}
      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-4">
         <div className="w-10 h-px bg-white/5" />
         <span className="text-[12px] text-white/80">{time}</span>
         <div className="w-10 h-px bg-white/5" />
      </div>

      {/* Right: Telemetry */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-1">
              <Cpu size={10}/>
              <span>LNX_NODE_01</span>
           </div>
           <div className="flex items-center gap-1">
              <Shield size={10}/>
              <span>ENC_MODE: ON</span>
           </div>
           <div className="flex items-center gap-1">
              <Wifi size={10} className={agentStatus === 'online' ? 'text-jarvis-core' : 'text-jarvis-alert'}/>
              <span>AGN: {agentStatus.toUpperCase()}</span>
           </div>
        </div>
        <div className="flex gap-0.5">
           {[...Array(5)].map((_, i) => (
             <div key={i} className={`w-1 h-2 ${i < 4 ? 'bg-jarvis-core/40' : 'bg-white/5'}`} />
           ))}
        </div>
      </div>
    </div>
  );
}
