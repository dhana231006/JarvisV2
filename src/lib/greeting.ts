import { GREETING_TEMPLATES } from "./prompts";
import { useJarvisStore } from "@/store/useJarvisStore";

export function getGreeting() {
  const { settings } = useJarvisStore.getState();
  const hour = new Date().getHours();
  let category: keyof typeof GREETING_TEMPLATES;

  if (hour >= 5 && hour < 12) {
    category = "morning";
  } else if (hour >= 12 && hour < 17) {
    category = "afternoon";
  } else if (hour >= 17 && hour < 21) {
    category = "evening";
  } else {
    category = "lateNight";
  }

  const templates = GREETING_TEMPLATES[category] || GREETING_TEMPLATES.fallback;
  const rawTemplate = Array.isArray(templates) 
    ? templates[Math.floor(Math.random() * templates.length)] 
    : templates;

  // Replace "boss" placeholder with custom user title if available
  return rawTemplate.replace(/boss/gi, settings.userTitle || "boss");
}
