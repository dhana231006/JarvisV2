"use client";

import React from "react";
import { useJarvisStore } from "@/store/useJarvisStore";
import { ClipboardList, ShieldCheck, ShieldAlert, CheckCircle2, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuditLog() {
  const { auditLog } = useJarvisStore();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="w-3 h-3 text-green-400" />;
      case "failed": return <ShieldAlert className="w-3 h-3 text-red-500" />;
      case "pending": return <Clock className="w-3 h-3 text-orange-400 animate-pulse" />;
      case "auto_run": return <ShieldCheck className="w-3 h-3 text-blue-400" />;
      default: return null;
    }
  };

  return (
    <div className="h-full flex flex-col gap-2 p-3 bg-white/[0.02] border border-white/10 rounded-lg overflow-hidden relative">
      <div className="flex items-center gap-2 mb-2 border-b border-white/5 pb-2">
        <ClipboardList className="w-3 h-3 text-jarvis-core" />
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">Command Audit Log</h3>
      </div>

      <div className="flex-grow overflow-y-auto pr-1 space-y-2 custom-scrollbar">
        <AnimatePresence initial={false}>
          {auditLog.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-20">
              <span className="text-[8px] uppercase tracking-widest">No Active Logs</span>
            </div>
          ) : (
            auditLog.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-2 border border-white/5 bg-white/[0.01] rounded flex flex-col gap-1"
              >
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-0.5">
                  <div className="text-[8px] text-white/80 font-mono tracking-tight lowercase">
                    {entry.heard}
                  </div>
                  {entry.normalizedInput && entry.normalizedInput !== entry.heard.toLowerCase().trim().replace(/[?.!,;:]/g, "") && (
                    <div className="text-[7px] text-jarvis-core/40 font-mono tracking-tighter uppercase italic flex items-center gap-1">
                      <span className="w-1 h-1 bg-jarvis-core/40 rounded-full" />
                      Cleaned: {entry.normalizedInput}
                    </div>
                  )}
                </div>
                  {getStatusIcon(entry.status)}
                </div>
                
                <div className="flex gap-2 items-center">
                   <span className="text-[7px] px-1 bg-white/5 text-white/40 rounded uppercase tracking-tighter">
                     {entry.classified}
                   </span>
                   <span className={`text-[7px] font-bold uppercase ${entry.tier === 'safe' ? 'text-green-500/50' : 'text-orange-500/50'}`}>
                     {entry.tier}
                   </span>
                   {entry.confidence !== undefined && (
                     <span className="text-[7px] text-jarvis-core/60 font-mono">
                       {(entry.confidence * 100).toFixed(0)}%
                     </span>
                   )}
                </div>

                {entry.reason && (
                  <div className="text-[6px] uppercase tracking-wider text-white/20 italic">
                    Reason: {entry.reason}
                  </div>
                )}

                {entry.result && (
                  <div className="mt-1 text-[7px] font-mono text-jarvis-core opacity-50 border-t border-white/5 pt-1 truncate">
                    &gt; {entry.result}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="absolute top-1 right-2 flex gap-1">
         <div className="w-1 h-1 rounded-full bg-jarvis-core animate-ping" />
      </div>
    </div>
  );
}
