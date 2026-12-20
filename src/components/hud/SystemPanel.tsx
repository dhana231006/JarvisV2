"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Terminal, Database, Shield, Zap } from "lucide-react";

export default function SystemPanel() {
  const { activeTools, status } = useJarvisStore();
  const [logs, setLogs] = useState<{ id: string; text: string; time: string }[]>([]);

  useEffect(() => {
    // Generate some "system logs" based on status changes
    const newLog = {
      id: Math.random().toString(36).substring(7),
      text: getLogTextForStatus(status),
      time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setLogs(prev => [newLog, ...prev].slice(0, 10));
  }, [status]);

  const getLogTextForStatus = (s: string) => {
    switch (s) {
      case "listening": return "Microphone input stream active. STT_MODULE_READY.";
      case "thinking": return "Analyzing semantic intent. LLM_BUFFER_LOADED.";
      case "responding": return "Synthesizing vocal response. TTS_STREAM_ONLINE.";
      case "executing": return "Invoking system tool handler. ACCESS_GRANTED.";
      case "idle": return "System standby. Monitoring for wake sequence.";
      case "error": return "Critical failure in logic array. RECALIBRATING...";
      default: return `System update: ${s.toUpperCase()}_STATE_INIT.`;
    }
  };

  return (
    <div className="hud-panel h-full flex flex-col">
       <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-jarvis-core" />
          <span className="hud-label m-0">System_Activity_Log</span>
        </div>
      </div>

      <div className="flex-grow font-mono text-[9px] p-3 space-y-1 overflow-hidden">
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-3"
            >
              <span className="text-white/20">[{log.time}]</span>
              <span className="text-jarvis-core/70">{log.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Tool Activity Snapshot */}
      <div className="p-3 border-t border-white/5 space-y-2">
        <div className="flex items-center justify-between text-[9px] text-white/40 uppercase tracking-tighter">
            <span>Active Modules: {activeTools.length}</span>
            <Database size={10} />
        </div>
        <div className="space-y-1">
          {activeTools.map((tool) => (
             <div key={tool.id} className="flex items-center justify-between bg-white/[0.02] p-1 rounded border border-white/5">
                <div className="flex items-center gap-2">
                   <Zap size={8} className="text-jarvis-core" />
                   <span className="text-[9px] text-white/80">{tool.name}</span>
                </div>
                <div className={`text-[8px] uppercase ${tool.status === 'success' ? 'text-green-500' : tool.status === 'error' ? 'text-red-500' : 'text-jarvis-core animate-pulse'}`}>
                   {tool.status}
                </div>
             </div>
          ))}
          {activeTools.length === 0 && (
            <div className="text-[9px] text-white/20 italic">No modules currently active.</div>
          )}
        </div>
      </div>
    </div>
  );
}
