"use client";

import React from "react";
import { motion } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";
import { Settings, User, Volume2, Clock, Zap, MessageSquare } from "lucide-react";

export default function SettingsPanel() {
  const { settings, voiceSettings, updateAssistantSettings, updateVoiceSettings } = useJarvisStore();

  return (
    <div className="hud-panel h-full flex flex-col p-4 space-y-6 overflow-y-auto custom-scrollbar">
      <div className="flex items-center gap-2 mb-2">
        <Settings size={14} className="text-jarvis-core" />
        <span className="hud-label m-0">Assistant_Configuration</span>
      </div>

      {/* User Identity Section */}
      <div className="space-y-4">
        <label className="block space-y-2">
          <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
            <User size={12} />
            <span>User Identity Title</span>
          </div>
          <input 
            type="text"
            value={settings.userTitle}
            onChange={(e) => updateAssistantSettings({ userTitle: e.target.value })}
            className="w-full bg-white/[0.02] border border-white/10 rounded px-3 py-2 text-xs font-mono text-jarvis-core outline-none focus:border-jarvis-core/40 transition-all"
            placeholder="Identity designation..."
          />
        </label>
      </div>

      {/* Voice Configuration */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
          <Volume2 size={12} />
          <span>Vocal Synthesis Preset</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {["friday", "custom"].map((preset) => (
            <button
              key={preset}
              onClick={() => updateVoiceSettings({ preset: preset as any })}
              className={`px-3 py-2 text-[10px] uppercase tracking-widest border rounded transition-all ${
                voiceSettings.preset === preset 
                  ? "bg-jarvis-core/10 border-jarvis-core text-jarvis-core" 
                  : "bg-white/[0.02] border-white/10 text-white/40 hover:border-white/20"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Greeting Behavior */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
          <MessageSquare size={12} />
          <span>Greeting Protocols</span>
        </div>
        <div className="space-y-3">
          <ToggleButton 
            label="Auto-Greeting on Wake" 
            active={settings.autoGreeting} 
            onClick={() => updateAssistantSettings({ autoGreeting: !settings.autoGreeting })} 
          />
          <ToggleButton 
            label="Temporal Contextualization" 
            active={settings.timeBasedGreeting} 
            onClick={() => updateAssistantSettings({ timeBasedGreeting: !settings.timeBasedGreeting })} 
          />
        </div>
      </div>

      {/* System Standby */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
          <Clock size={12} />
          <span>Idle Standby Timeout</span>
        </div>
        <div className="space-y-2">
           <input 
             type="range"
             min="60000"
             max="1800000"
             step="60000"
             value={settings.idleTimeout}
             onChange={(e) => updateAssistantSettings({ idleTimeout: parseInt(e.target.value) })}
             className="w-full accent-jarvis-core"
           />
           <div className="flex justify-between text-[8px] font-mono text-white/20">
              <span>1 MIN</span>
              <span className="text-jarvis-core">{Math.round(settings.idleTimeout / 60000)} MINUTES</span>
              <span>30 MIN</span>
           </div>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-white/5">
        <div className="bg-friday-orange/5 border border-friday-orange/20 p-3 rounded-lg flex items-start gap-3">
           <Zap size={14} className="text-friday-orange mt-0.5" />
           <p className="text-[10px] text-white/40 leading-relaxed italic">
             Warning: Changing core synthesis presets may require a temporal handshake (refresh) for full effect.
           </p>
        </div>
      </div>
    </div>
  );
}

function ToggleButton({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between group"
    >
       <span className="text-[10px] text-white/60 tracking-wider group-hover:text-white transition-colors">{label}</span>
       <div className={`w-8 h-4 rounded-full relative transition-all ${active ? 'bg-jarvis-core/40' : 'bg-white/5'}`}>
          <motion.div 
            animate={{ x: active ? 16 : 2 }}
            className={`absolute top-1 w-2 h-2 rounded-full ${active ? 'bg-jarvis-core' : 'bg-white/20'}`}
          />
       </div>
    </button>
  );
}
