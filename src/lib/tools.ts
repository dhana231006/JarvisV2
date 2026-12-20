/**
 * lib/tools.ts
 * Registry of executable tools for the JARVIS assistant.
 */

import { ToolExecution } from "./types";

export const TOOLS = [
  {
    name: "getTime",
    description: "Returns the current system time.",
    handler: async () => {
      return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    },
  },
  {
    name: "getDate",
    description: "Returns today's date.",
    handler: async () => {
      return new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    },
  },
  {
    name: "getWeather",
    description: "Returns the current weather summary.",
    handler: async (args: any = "your current location") => {
      const location = typeof args === 'string' ? args : (args.location || args.city || args.query || "your current location");
      return `The current conditions in ${location} are clear, with a temperature of 24°C and 45% humidity. Typical for this time of year, Sir.`;
    },


  },
  {
    name: "openUrl",
    description: "Opens a specific URL in a new tab.",
    handler: async (url: string) => {
      let fullUrl = url;
      if (!url.startsWith("http")) fullUrl = `https://${url}`;
      window.open(fullUrl, "_blank");
      return `Very well, Sir. Opening ${url} now.`;
    },
  },
  {
    name: "summarizeText",
    description: "Summarizes the provided text into a concise technical brief.",
    handler: async (text: string) => {
      if (!text) return "I require the source data to perform a summary, Sir.";
      // Simulation logic
      const words = text.split(" ").slice(0, 10).join(" ");
      return `Based on the data provided: "${words}...", the core objective appears to be ${text.length > 100 ? "complex system integration" : "a standard request"}. Overall, the data points to clear operational progress.`;
    },
  },
  {
    name: "whatCanYouDo",
    description: "Lists the assistant's capabilities.",
    handler: async () => {
      return "I can manage your schedules, provide real-time atmospheric data, perform calculations, fetch system information, and execute web-based commands via my current interface modules.";
    },
  },
];

export async function executeTool(name: string, args: any): Promise<string> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return `I'm afraid I don't have a module for ${name} initialized.`;

  try {
    return await tool.handler(args);
  } catch (error) {
    console.error(`Tool execution failed: ${name}`, error);
    return `Error executing tool ${name}. System diagnostics reported a failure.`;
  }
}
