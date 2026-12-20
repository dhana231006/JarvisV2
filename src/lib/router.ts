/**
 * src/lib/router.ts
 * Hand-off logic between Fast Path (deterministic) and Planner Path (reasoned).
 */

import { useJarvisStore } from "@/store/useJarvisStore";
import { PermissionTier } from "./types";

export interface IntentAction {
  id: string;
  type: "fast_path" | "planner";
  action: string;
  params: any;
  tier: PermissionTier;
  confidence: number;
  reason: string;
  normalizedInput: string;
}

// Deterministic Mapping for Fast Path
const FAST_PATH_RULES = [
  // Status & Information
  { pattern: /(what\s+time|current\s+time|time\s+now)/i, action: "getTime", params: {}, tier: "safe", reason: "Standard time query" },
  { pattern: /(what\s+date|today'?s\s+date|date\s+today)/i, action: "getDate", params: {}, tier: "safe", reason: "Standard date query" },
  { pattern: /(weather|how\s+is\s+the\s+weather|current\s+weather)/i, action: "getWeather", params: { location: "current" }, tier: "safe", reason: "Standard weather query" },
  { pattern: /(what\s+is\s+my\s+battery|check\s+battery|battery\s+level)/i, action: "system_status", params: { type: "battery" }, tier: "safe", reason: "Battery status check" },
  
  // App Launching
  { pattern: /open\s+(chrome|browser|google)/i, action: "app_launch", params: { app_name: "chrome" }, tier: "safe", reason: "App launch request: Chrome" },
  { pattern: /open\s+(youtube|video|stream)/i, action: "openUrl", params: { url: "https://youtube.com" }, tier: "safe", reason: "Direct URL request: YouTube" },
  { pattern: /open\s+(spotify|music)/i, action: "app_launch", params: { app_name: "spotify" }, tier: "safe", reason: "App launch request: Spotify" },
  { pattern: /open\s+(code|vscode|visual studio)/i, action: "app_launch", params: { app_name: "code" }, tier: "safe", reason: "App launch request: VS Code" },
  { pattern: /open\s+(notepade|text editor)/i, action: "app_launch", params: { app_name: "notepad" }, tier: "safe", reason: "App launch request: Notepad" },
  
  // System Control
  { pattern: /lock\s+(pc|computer|screen)/i, action: "system_lock", params: {}, tier: "safe", reason: "System lock command" },
  { pattern: /mute/i, action: "system_mute", params: { enabled: true }, tier: "safe", reason: "Audio mute command" },
  { pattern: /unmute/i, action: "system_mute", params: { enabled: false }, tier: "safe", reason: "Audio unmute command" },
  { pattern: /volume\s+(\d+)/i, action: "system_volume", params: (match: any) => ({ level: parseInt(match[1]) }), tier: "safe", reason: "Direct volume set command" },
  { pattern: /volume\s+(up|increase)/i, action: "system_volume", params: { increment: 10 }, tier: "safe", reason: "Volume increase command" },
  { pattern: /volume\s+(down|decrease)/i, action: "system_volume", params: { increment: -10 }, tier: "safe", reason: "Volume decrease command" },

  // Web Actions
  { pattern: /search\s+google\s+for\s+(.+)/i, action: "openUrl", params: (match: any) => ({ url: `https://google.com/search?q=${encodeURIComponent(match[1])}` }), tier: "safe", reason: "Web search request: Google" },
  { pattern: /open\s+(https?:\/\/[^\s]+)/i, action: "openUrl", params: (match: any) => ({ url: match[1] }), tier: "safe", reason: "Direct URL navigation" },
  
  // File & Advanced (Confirms)
  { pattern: /create\s+folder\s+(.+)/i, action: "file_create_folder", params: (match: any) => ({ path: match[1] }), tier: "confirm", reason: "File operation: Create Folder" },
  { pattern: /type\s+(.+)/i, action: "input_type", params: (match: any) => ({ text: match[1] }), tier: "confirm", reason: "Desktop input: Type Text" },
];

/**
 * Normalizes input text for more accurate deterministic routing.
 * Strips politeness, expands contractions, and removes noise.
 */
export function normalizeCommand(input: string): string {
  let normalized = input.toLowerCase().trim();
  
  // 1. Remove punctuation
  normalized = normalized.replace(/[?.!,;:]/g, "");
  
  // 2. Expand common contractions
  const contractions: Record<string, string> = {
    "what's": "what is",
    "it's": "it is",
    "can't": "can not",
    "don't": "do not",
    "i'm": "i am",
  };
  
  Object.entries(contractions).forEach(([key, val]) => {
    normalized = normalized.replace(new RegExp(`\\b${key}\\b`, "g"), val);
  });
  
  // 3. Strip politeness filler phrases
  const fillers = [
    "please", "can you", "could you", "would you", 
    "tell me", "can you tell me", "can you show me", 
    "i want to", "i would like to", "hey jarvis", "friday"
  ];
  
  fillers.forEach(f => {
    normalized = normalized.replace(new RegExp(`^${f}\\s+`, "i"), "");
    normalized = normalized.replace(new RegExp(`\\s+${f}$`, "i"), "");
  });

  return normalized.trim();
}

export async function classifyIntent(input: string): Promise<IntentAction> {
  const startTime = Date.now();
  const store = useJarvisStore.getState();
  const normalized = normalizeCommand(input);

  // 1. Try Fast Path first (Deterministic Regex on Normalized Input)
  for (const rule of FAST_PATH_RULES) {
    const match = normalized.match(rule.pattern);
    if (match) {
      const params = typeof rule.params === "function" ? rule.params(match) : rule.params;
      
      store.setMetrics({ intentClassified: Date.now() });
      
      return {
        id: Math.random().toString(36).substring(7),
        type: "fast_path",
        action: rule.action,
        params,
        tier: rule.tier as PermissionTier,
        confidence: 1.0,
        reason: rule.reason,
        normalizedInput: normalized
      };
    }
  }

  // 2. Fallback to Planner Path (needs LLM/Reasoning)
  store.setMetrics({ intentClassified: Date.now() });
  
  // Simple check for high-risk keywords to escalate tier
  const isRisky = /(delete|format|remove|kill|terminate|install)/i.test(normalized);

  return {
    id: Math.random().toString(36).substring(7),
    type: "planner",
    action: "complex_task",
    params: { original_query: input },
    tier: isRisky ? "high_risk" : "confirm",
    confidence: 0.8,
    reason: "No matching fast-path rule found. Escalating to Planner for reasoning.",
    normalizedInput: normalized
  };
}

export function trackLatency(start: number, end: number, key: string) {
  const store = useJarvisStore.getState();
  const diff = end - start;
  
  // Mapping old latency keys to new telemetry keys if necessary
  const keyMap: Record<string, string> = {
    "routing": "modelLatency", // Approximate mapping
    "execution": "modelLatency",
    "planning": "modelLatency",
  };

  const telemetryKey = keyMap[key] || "modelLatency";

  store.updateTelemetry({
    [telemetryKey]: diff
  });
}
