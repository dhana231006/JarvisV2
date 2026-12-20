import { useJarvisStore } from "@/store/useJarvisStore";
import { getGreeting } from "./greeting";
import { processCommand } from "./assistant";
import { speechManager } from "./speech";

export type WakeMode = "app_load" | "click" | "keyboard" | "wake_word";

/**
 * WakeManager handles the activation flow of FRIDAY.
 * offline -> waking -> greeting -> ready -> listening
 */
export async function wakeAssistant(mode: WakeMode = "click") {
  const store = useJarvisStore.getState();
  
  if (store.voice.state !== "idle" && store.voice.state !== "offline") {
    console.log("Assistant is already active or busy.");
    return;
  }

  console.log(`Waking assistant via ${mode}...`);
  store.setStatus("processing");

  // 1. Cinematic pause for "waking" state visuals
  await new Promise(resolve => setTimeout(resolve, 800));

  // 2. Greeting phase
  store.setStatus("speaking");
  const greetingText = getGreeting();
  
  // Add greeting to transcript
  store.addMessage({ role: "assistant", content: greetingText });

  // 3. Speak the greeting
  if (!store.isMuted) {
    await speechManager.speak(greetingText, {
      onEnd: () => {
        // 4. Transition to listening state after greeting
        transitionToListening();
      }
    });
  } else {
    transitionToListening();
  }
}

function transitionToListening() {
  const store = useJarvisStore.getState();
  store.setStatus("armed");
  
  // Brief pause in 'ready' state for HUD to settle
  setTimeout(() => {
    store.setStatus("listening");
  }, 500);
}


/**
 * Placeholder for future wake-word integration.
 * This adapter can be connected to Porcupine, Snowboy, or any open-source wake-word engine.
 */
export const wakeWordAdapter = {
  isSupported: () => false,
  start: () => {
     console.log("Wake-word detection placeholder started. (Listening for 'Hey Friday'...)");
  },
  stop: () => {
     console.log("Wake-word detection placeholder stopped.");
  }
};
