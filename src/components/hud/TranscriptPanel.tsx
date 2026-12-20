"use client";

import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";

export default function TranscriptPanel() {
  const { messages, partialTranscript, status } = useJarvisStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, partialTranscript]);

  return (
    <div className="h-full flex flex-col font-mono text-[10px]">
      {/* Messages Feed */}
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto space-y-3 pr-2"
      >
        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col gap-1"
            >
              <div className="flex items-center gap-2 text-[7px] text-white/20 uppercase tracking-tighter">
                <span>{msg.role}</span>
                <span className="w-1 h-1 bg-white/10 rounded-full" />
                <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'})}</span>
              </div>
              
              <div className={`leading-relaxed ${
                msg.role === 'user' ? 'text-white border-l border-white/20 pl-2' : 'text-jarvis-core/80'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Live Partial */}
        {partialTranscript && (
          <div className="text-jarvis-core italic animate-pulse border-l border-jarvis-core/40 pl-2">
            {partialTranscript}_
          </div>
        )}

        {/* Status Indicators */}
        {status === "thinking" && !partialTranscript && (
          <div className="text-white/20 italic animate-pulse">
            # JARVIS is processing heuristic array...
          </div>
        )}
      </div>
    </div>
  );
}
