export type JarvisStatus = 
  | "booting" 
  | "waking"
  | "greeting"
  | "ready"
  | "idle" 
  | "standby"
  | "listening" 
  | "transcribing" 
  | "thinking" 
  | "executing" 
  | "responding" 
  | "interrupted" 
  | "error" 
  | "offline";

export type PermissionTier = "safe" | "confirm" | "high_risk";

export interface JarvisMetrics {
  speechEnd?: number;
  transcriptFinal?: number;
  intentClassified?: number;
  toolStart?: number;
  toolCompleted?: number;
  responseStart?: number;
  latency?: {
    stt: number;
    routing: number;
    execution: number;
    tts: number;
  };
}

export interface AuditEntry {
  id: string;
  timestamp: number;
  heard: string;
  classified: string;
  action: string;
  params: any;
  tier: PermissionTier;
  status: "pending" | "confirmed" | "denied" | "auto_run" | "completed" | "failed";
  result?: string;
  confidence?: number;
  reason?: string;
  normalizedInput?: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string | null;
  timestamp: number;
  tool_calls?: any[];
  tool_call_id?: string;
  name?: string;
}


export interface ToolExecution {
  id: string;
  name: string;
  status: "pending" | "success" | "error";
  result?: string;
  error?: string;
}

export interface VoiceSettings {
  enabled: boolean;
  rate: number;
  pitch: number;
  volume: number;
  selectedVoice?: string;
  preset: "friday" | "custom";
}

export interface AssistantSettings {
  userTitle: string;
  autoGreeting: boolean;
  timeBasedGreeting: boolean;
  idleTimeout: number; // in milliseconds
}

export interface JarvisState {
  status: JarvisStatus;
  messages: Message[];
  partialTranscript: string;
  isMuted: boolean;
  isSimulationMode: boolean;
  activeTools: ToolExecution[];
  voiceSettings: VoiceSettings;
  settings: AssistantSettings;
  
  // High-Performance metrics & logs
  metrics: JarvisMetrics;
  auditLog: AuditEntry[];
  agentStatus: "online" | "offline" | "connecting";
  
  // Actions
  setStatus: (status: JarvisStatus) => void;
  addMessage: (message: Omit<Message, "id" | "timestamp">) => void;
  setPartialTranscript: (text: string) => void;
  clearTranscript: () => void;
  toggleMute: () => void;
  setSimulationMode: (enabled: boolean) => void;
  registerTool: (name: string) => string;
  completeTool: (id: string, result?: string, error?: string) => void;
  updateVoiceSettings: (settings: Partial<VoiceSettings>) => void;
  updateAssistantSettings: (settings: Partial<AssistantSettings>) => void;
  
  // New actions
  setMetrics: (metrics: Partial<JarvisMetrics>) => void;
  addAuditEntry: (entry: Omit<AuditEntry, "id" | "timestamp">) => string;
  updateAuditEntry: (id: string, update: Partial<AuditEntry>) => void;
  setAgentStatus: (status: "online" | "offline" | "connecting") => void;
}
