import { create } from 'zustand';

export type VoiceState = 'idle' | 'armed' | 'listening' | 'processing' | 'speaking' | 'interrupted' | 'error' | 'offline';

interface TelemetryData {
  cpu: number;
  ram: number;
  sttLatency: number;
  modelLatency: number;
  ttsLatency: number;
  backendStatus: 'online' | 'offline' | 'degraded';
}

interface JarvisStore {
  // Voice State
  voice: {
    state: VoiceState;
    isArmed: boolean;
    interimTranscript: string;
    finalTranscript: string;
    isMicAllowed: boolean;
  };
  
  // Intelligence State
  intel: {
    activeMode: 'core' | 'terminal' | 'research' | 'security' | 'memory' | 'media' | 'settings';
    activeIntent: string;
    responseStream: string;
    focusMode: boolean;
    activeTool: string | null;
    history: Array<{ role: 'user' | 'assistant', content: string | null, tool_calls?: any, tool_call_id?: string, name?: string }>;
    activeModel: string;
  };

  // Performance Telemetry
  telemetry: TelemetryData;
  auditLog: any[];
  isMuted: boolean;

  // Actions
  setVoiceState: (state: VoiceState) => void;
  setStatus: (state: VoiceState) => void; // Alias for compatibility
  setArmed: (armed: boolean) => void;
  updateTranscript: (text: string, isFinal: boolean) => void;
  setMode: (mode: JarvisStore['intel']['activeMode']) => void;
  setFocus: (on: boolean) => void;
  addMessage: (message: { role: 'user' | 'assistant', content: string | null, tool_calls?: any, tool_call_id?: string, name?: string }) => void;
  setModelName: (name: string) => void;
  toggleMute: () => void;
  updateTelemetry: (data: Partial<TelemetryData>) => void;
  setMetrics: (data: any) => void; // For timing metrics
  addAuditEntry: (entry: any) => string;
  updateAuditEntry: (id: string, entry: any) => void;
  resetTranscript: () => void;
}

export const useJarvisStore = create<JarvisStore>((set) => ({
  voice: {
    state: 'idle',
    isArmed: false,
    interimTranscript: '',
    finalTranscript: '',
    isMicAllowed: false,
  },
  
  intel: {
    activeMode: 'core',
    activeIntent: '',
    responseStream: '',
    focusMode: false,
    activeTool: null,
    history: [],
    activeModel: 'Gemini 1.5 Flash',
  },

  telemetry: {
    cpu: 0,
    ram: 0,
    sttLatency: 0,
    modelLatency: 0,
    ttsLatency: 0,
    backendStatus: 'offline',
  },

  auditLog: [],
  isMuted: false,

  setVoiceState: (state) => set((s) => ({ voice: { ...s.voice, state } })),
  setStatus: (state) => set((s) => ({ voice: { ...s.voice, state } })),
  setArmed: (isArmed) => set((s) => ({ voice: { ...s.voice, isArmed } })),
  
  updateTranscript: (text, isFinal) => set((s) => ({
    voice: {
      ...s.voice,
      interimTranscript: isFinal ? '' : text,
      finalTranscript: isFinal ? text : s.voice.finalTranscript
    }
  })),

  resetTranscript: () => set((s) => ({
    voice: { ...s.voice, interimTranscript: '', finalTranscript: '' }
  })),

  setMode: (activeMode) => set((s) => ({ intel: { ...s.intel, activeMode } })),
  setFocus: (focusMode) => set((s) => ({ intel: { ...s.intel, focusMode } })),
  
  addMessage: (message) => set((s) => ({
    intel: { ...s.intel, history: [...s.intel.history, message] }
  })),

  setModelName: (name) => set((s) => ({
    intel: { ...s.intel, activeModel: name }
  })),

  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),

  updateTelemetry: (data) => set((s) => ({
    telemetry: { ...s.telemetry, ...data }
  })),

  setMetrics: (data) => set((s) => ({
    telemetry: { ...s.telemetry, ...data }
  })),

  addAuditEntry: (entry) => {
    const id = Math.random().toString(36).substring(7);
    set((s) => ({ auditLog: [...s.auditLog, { ...entry, id }] }));
    return id;
  },

  updateAuditEntry: (id, entry) => set((s) => ({
    auditLog: s.auditLog.map((e) => (e.id === id ? { ...e, ...entry } : e)),
  })),
}));
