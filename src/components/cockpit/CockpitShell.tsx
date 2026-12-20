"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";

interface CockpitShellProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  rail?: React.ReactNode;
  status?: React.ReactNode;
  dock?: React.ReactNode;
}

export default function CockpitShell({
  children,
  sidebar,
  rail,
  status,
  dock,
}: CockpitShellProps) {
  const { intel } = useJarvisStore();

  return (
    <div className="fixed inset-0 w-full h-full flex flex-col bg-obsidian text-data overflow-hidden select-none">
      {/* Background Grids & Effects */}
      <div className="hud-grid" />
      <div className="scanlines" />
      <div className="grain" />

      {/* TOP: Status Strip */}
      <header className="h-10 w-full border-b border-border bg-graphite/50 backdrop-blur-md z-40 flex items-center px-4 relative">
        <div className="absolute top-0 left-0 w-24 h-[1px] bg-amber/50" />
        {status}
      </header>

      <div className="flex-1 flex w-full relative overflow-hidden">
        {/* LEFT: Command Rail */}
        <aside className="w-[72px] h-full border-r border-border bg-graphite/30 flex flex-col items-center py-4 z-30">
          {rail}
        </aside>

        {/* CENTER: Main Content Area */}
        <main className="flex-1 relative flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key="main-content"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 h-full relative"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* RIGHT: Telemetry Sidebar */}
        <aside 
          className={`h-full border-l border-border bg-graphite/30 z-30 transition-all duration-500 ease-in-out ${
            intel.focusMode ? 'w-0 opacity-0 translate-x-full' : 'w-[400px] opacity-100'
          }`}
        >
          <div className="w-[400px] h-full overflow-y-auto overflow-x-hidden">
            {sidebar}
          </div>
        </aside>
      </div>

      {/* BOTTOM: Tactical Dock */}
      <footer className="h-32 w-full border-t border-border bg-graphite/80 backdrop-blur-xl z-40 flex flex-col relative">
        <div className="absolute bottom-0 right-0 w-32 h-[1px] bg-amber/50" />
        {dock}
      </footer>

      {/* Global Tactical Overlays */}
      <AnimatePresence>
        {intel.activeTool && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] pointer-events-none border-[20px] border-amber/5"
          >
             <div className="absolute top-10 left-10 text-[10px] text-amber uppercase tracking-widest animate-pulse">
                System Execution: {intel.activeTool}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
