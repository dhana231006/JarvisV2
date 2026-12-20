"use client";

import React from "react";
import { motion } from "framer-motion";
import { MicOff, AlertTriangle, ShieldCheck } from "lucide-react";

export default function PermissionState({ status }: { status: "denied" | "requesting" | "supported" }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="hud-panel p-8 max-w-md w-full flex flex-col items-center gap-6 text-center"
    >
      <div className="w-20 h-20 rounded-full bg-jarvis-alert/10 flex items-center justify-center border border-jarvis-alert/30">
        {status === "denied" ? (
          <MicOff size={40} className="text-jarvis-alert" />
        ) : (
          <ShieldCheck size={40} className="text-jarvis-core" />
        )}
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-bold tracking-widest uppercase glow-text">
          {status === "denied" ? "Vocal_Interface_Disabled" : "Interface_Authorization_Required"}
        </h2>
        <p className="text-xs text-white/40 leading-relaxed max-w-[300px]">
          {status === "denied" 
            ? "Secondary audio capture arrays have been restricted. Manual command override (Text) is currently mandatory for system interaction." 
            : "FRIDAY requires localized transducer access to initialize real-time vocal processing. Please authorize the security handshake."}
        </p>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-jarvis-alert/60 uppercase tracking-widest font-mono">
        <AlertTriangle size={12} />
        <span>System Status: Local_Override_Active</span>
      </div>

      {status === "requesting" && (
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-jarvis-core/10 border border-jarvis-core/40 text-jarvis-core text-[10px] uppercase tracking-[0.2em] rounded hover:bg-jarvis-core/20 transition-all font-bold"
        >
          Retry_Integration
        </button>
      )}
    </motion.div>
  );
}
