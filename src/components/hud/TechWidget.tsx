"use client";

import React from "react";
import { motion } from "framer-motion";

interface TechWidgetProps {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export default function TechWidget({ title, children, icon }: TechWidgetProps) {
  return (
    <div className="flex flex-col gap-1">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="hud-header flex-grow flex items-center gap-2">
           {icon && <span className="opacity-50">{icon}</span>}
           {title}
        </div>
        <div className="w-12 h-0.5 bg-jarvis-core/20" />
      </div>

      {/* Content Area */}
      <div className="hud-panel p-3 min-h-[100px] border-l-2 border-jarvis-core/30">
        {/* Background Detail Lines */}
        <div className="blueprint-line blueprint-line-h top-4 opacity-5" />
        <div className="blueprint-line blueprint-line-v left-4 opacity-5" />
        
        <div className="relative z-10 h-full">
          {children}
        </div>

        {/* Bottom Corner Detail */}
        <div className="absolute bottom-0 right-0 w-4 h-4 bg-jarvis-core/10" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
      </div>
    </div>
  );
}
