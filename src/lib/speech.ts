/**
 * lib/speech.ts
 * A browser-based speech abstraction for STT (Speech-to-Text) and TTS (Text-to-Speech).
 */

export class SpeechManager {
  private recognition: any = null;
  private synthesis: SpeechSynthesis | null = null;
  private isListening: boolean = false;
  private preferredVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.synthesis = window.speechSynthesis;
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = "en-GB";
      }
    }
  }

  // --- TTS (Text-to-Speech) ---

  public async speak(text: string, options: { rate?: number; pitch?: number; onEnd?: () => void } = {}) {
    if (!this.synthesis) return;

    // Interrupt any existing speech
    this.stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose the best FRIDAY-like voice
    if (!this.preferredVoice) {
      this.preferredVoice = this.findBestVoice();
    }
    
    utterance.voice = this.preferredVoice;
    utterance.rate = options.rate || 0.95;
    utterance.pitch = options.pitch || 1.1;
    utterance.volume = 1;

    utterance.onend = () => {
      if (options.onEnd) options.onEnd();
    };

    this.synthesis.speak(utterance);
  }

  public stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  private findBestVoice(): SpeechSynthesisVoice | null {
    if (!this.synthesis) return null;
    const voices = this.synthesis.getVoices();
    
    // 1. Prioritize Female Irish voices (Premium/Natural)
    const irishFemale = voices.find(v => v.lang.includes("en-IE") && (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("samantha") || v.name.toLowerCase().includes("moira")));
    if (irishFemale) return irishFemale;

    // 2. Prioritize Female British voices (Premium/Natural)
    const britishFemale = voices.find(v => v.lang.includes("en-GB") && (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("hazel") || v.name.toLowerCase().includes("serena")));
    if (britishFemale) return britishFemale;

    // 3. Fallback to any English Female voice
    const englishFemale = voices.find(v => v.lang.includes("en") && (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("google uk english female") || v.name.toLowerCase().includes("zira")));
    if (englishFemale) return englishFemale;

    // 4. Fallback to Google UK English Female if specific name exists
    const googleUKFemale = voices.find(v => v.name.includes("Google UK English Female"));
    if (googleUKFemale) return googleUKFemale;

    return voices[0] || null;
  }

  // --- STT (Speech-to-Text) ---

  public startListening(onResult: (text: string, isFinal: boolean) => void, onError: (err: string) => void) {
    if (!this.recognition) {
      onError("Speech recognition not supported in this browser.");
      return;
    }

    if (this.isListening) return;

    this.recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        onResult(finalTranscript, true);
      } else if (interimTranscript) {
        onResult(interimTranscript, false);
      }
    };

    this.recognition.onerror = (event: any) => {
      onError(event.error);
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    if (this.isListening) {
      console.warn("SpeechRecognition is already active.");
      return;
    }

    try {
      this.recognition.start();
      this.isListening = true;
    } catch (e) {
      console.error("Failed to start recognition", e);
      this.isListening = false;
    }

  }

  public stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }
}

export const speechManager = new SpeechManager();
