/**
 * src/lib/realtime.ts
 * Realtime Voice Manager for OpenAI Realtime API (Websockets).
 */

import { useJarvisStore } from "@/store/useJarvisStore";

export class RealtimeVoiceManager {
  private socket: WebSocket | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private isConnected: boolean = false;

  public async connect() {
    const store = useJarvisStore.getState();
    
    try {
      // 1. Get ephemeral token
      const response = await fetch("/api/realtime", { method: "POST" });
      const data = await response.json();
      
      if (data.error) throw new Error(data.error);

      // 2. Connect to OpenAI WS
      const baseUrl = "wss://api.openai.com/v1/realtime";
      const model = "gpt-4o-realtime-preview-2024-10-01";
      this.socket = new WebSocket(`${baseUrl}?model=${model}`, [
        "realtime",
        "openai-insecure-api-key." + data.client_secret.value,
      ]);

      this.socket.onopen = () => {
        this.isConnected = true;
        store.setAgentStatus("online");
        console.log("Realtime Voice Array: Online");
      };

      this.socket.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        this.handleServerEvent(msg);
      };

      this.socket.onerror = (err) => {
        console.error("Realtime WS Error:", err);
        store.setStatus("error");
      };

      this.socket.onclose = () => {
        this.isConnected = false;
        console.log("Realtime Voice Array: Offline");
      };

    } catch (error) {
      console.error("Failed to connect to Realtime API:", error);
      store.setStatus("offline");
    }
  }

  private handleServerEvent(event: any) {
    const store = useJarvisStore.getState();

    switch (event.type) {
      case "response.audio_transcript.delta":
        store.setPartialTranscript(event.delta);
        break;
      case "response.audio.delta":
        // Handle audio playback (implementation-heavy)
        break;
      case "input_audio_buffer.speech_started":
        // Barge-in detection
        store.setStatus("listening");
        this.interruptAssistant();
        break;
      case "response.done":
        store.setStatus("idle");
        store.clearTranscript();
        break;
    }
  }

  public interruptAssistant() {
    // Stop current synthesis if any
    if (this.socket) {
      this.socket.send(JSON.stringify({ type: "response.cancel" }));
    }
  }

  public disconnect() {
    if (this.socket) {
      this.socket.close();
    }
  }
}

export const realtimeManager = new RealtimeVoiceManager();
