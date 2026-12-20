import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import { SYSTEM_PROMPT } from "@/lib/prompts";

const LOCAL_AGENT_URL = process.env.LOCAL_AGENT_URL || "http://127.0.0.1:8000";

// --- Tool Definitions ---

const GEMINI_TOOLS = {
  functionDeclarations: [
    {
      name: "search_web",
      description: "Search the internet for real-time information, weather, news, or general facts.",
      parameters: {
        type: "OBJECT",
        properties: {
          query: { type: "STRING", description: "The search query." },
        },
        required: ["query"],
      },
    },
    {
      name: "launch_app",
      description: "Launch a specific desktop application by name.",
      parameters: {
        type: "OBJECT",
        properties: {
          app_name: { type: "STRING", description: "Name of the app to launch (e.g., 'chrome', 'notepad')." },
        },
        required: ["app_name"],
      },
    },
    {
      name: "close_app",
      description: "Close a specific desktop application by name.",
      parameters: {
        type: "OBJECT",
        properties: {
          app_name: { type: "STRING", description: "Name of the app to close." },
        },
        required: ["app_name"],
      },
    },
    {
      name: "lock_system",
      description: "Locks the workstation workstation.",
      parameters: { type: "OBJECT", properties: {} },
    },
    {
      name: "type_text",
      description: "Type specific text using the keyboard.",
      parameters: {
        type: "OBJECT",
        properties: {
          text: { type: "STRING", description: "Text to type." },
        },
        required: ["text"],
      },
    },
    {
      name: "press_key",
      description: "Press a specific keyboard key.",
      parameters: {
        type: "OBJECT",
        properties: {
          key: { type: "STRING", description: "The key to press (e.g., 'enter', 'tab', 'f5')." },
        },
        required: ["key"],
      },
    },
    {
      name: "maximize_window",
      description: "Maximizes the currently active window.",
      parameters: { type: "OBJECT", properties: {} },
    },
    {
      name: "create_folder",
      description: "Create a new folder at the specified path.",
      parameters: {
        type: "OBJECT",
        properties: {
          path: { type: "STRING", description: "Full path for the new folder." },
        },
        required: ["path"],
      },
    },
  ],
};

const OPENAI_TOOLS: any[] = GEMINI_TOOLS.functionDeclarations.map(fd => ({
  type: "function",
  function: {
    name: fd.name,
    description: fd.description,
    parameters: {
      type: "object",
      properties: Object.fromEntries(
        Object.entries(fd.parameters.properties).map(([k, v]: [string, any]) => [
          k,
          { type: v.type.toLowerCase(), description: v.description }
        ])
      ),
      required: fd.parameters.required || [],
    },
  },
}));

// --- Helper Functions ---

async function callLocalAgent(action: string, params: any) {
  const endpointMap: Record<string, string> = {
    search_web: "/search",
    launch_app: "/app/launch",
    close_app: "/app/close",
    lock_system: "/system/lock",
    type_text: "/input/type",
    press_key: "/input/key",
    maximize_window: "/window/maximize",
    create_folder: "/file/create_folder",
  };

  const endpoint = endpointMap[action];
  if (!endpoint) throw new Error(`Unknown tool action: ${action}`);

  const resp = await fetch(`${LOCAL_AGENT_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, params }),
  });

  if (!resp.ok) {
    const errorData = await resp.json();
    throw new Error(errorData.detail || "Local agent failed");
  }

  return await resp.json();
}

// --- Provider Handlers ---

async function handleGemini(message: string, history: any[]) {
  const API_KEY = process.env.GOOGLE_API_KEY?.trim();
  if (!API_KEY) throw new Error("GOOGLE_API_KEY_MISSING");

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ 
    model: "gemini-flash-latest",
    systemInstruction: SYSTEM_PROMPT,
    tools: [GEMINI_TOOLS],
  });

  const chatHistory = history.map((m: any) => {
    if (m.role === "tool") {
      return {
        role: "function",
        parts: [{ functionResponse: { name: m.name, response: { content: m.content } } }],
      };
    }
    
    const parts: any[] = [];
    if (m.content) parts.push({ text: m.content });
    
    if (m.tool_calls && m.tool_calls.length > 0) {
      m.tool_calls.forEach((tc: any) => {
        parts.push({
          functionCall: {
            name: tc.function.name,
            args: JSON.parse(tc.function.arguments),
          },
        });
      });
    }

    return {
      role: m.role === "assistant" ? "model" : "user",
      parts: parts.length > 0 ? parts : [{ text: "" }],
    };
  });

  const firstUserIndex = chatHistory.findIndex(m => m.role === "user");
  const cleanedHistory = firstUserIndex !== -1 ? chatHistory.slice(firstUserIndex) : [];

  const chat = model.startChat({ history: cleanedHistory });
  const result = await chat.sendMessage(message);
  const response = result.response;
  const assistantMsgParts = response.candidates![0].content.parts;
  
  const call = assistantMsgParts.find((p) => p.functionCall);
  
  if (call) {
    const toolCall = call.functionCall!;
    const name = toolCall.name;
    const args = toolCall.args;

    console.log(`[JARVIS] Executing Gemini Tool: ${name}`, args);
    const toolResult = await callLocalAgent(name, args);
    
    const secondResult = await chat.sendMessage([
      {
        functionResponse: {
          name,
          response: { content: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult.result || toolResult) },
        },
      },
    ]);
    
    const finalContent = secondResult.response.text();
    const toolCallId = "gen_" + Math.random().toString(36).substring(7);
    
    return {
      content: finalContent,
      messages: [
        { 
          role: "assistant", 
          content: null, 
          tool_calls: [{
            id: toolCallId,
            type: "function",
            function: { name: toolCall.name, arguments: JSON.stringify(toolCall.args) }
          }] 
        },
        { 
          role: "tool", 
          name: toolCall.name, 
          tool_call_id: toolCallId, 
          content: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult.result || toolResult) 
        },
        { role: "assistant", content: finalContent }
      ],
    };
  }

  return {
    content: response.text(),
    messages: [{ role: "assistant", content: response.text() }],
  };
}

async function handleOpenAICompatible(message: string, history: any[], provider: "grok" | "groq") {
  const API_KEY = (provider === "grok" ? process.env.XAI_API_KEY : process.env.GROQ_API_KEY)?.trim();
  if (!API_KEY) throw new Error(`${provider.toUpperCase()}_API_KEY_MISSING`);

  const config = {
    grok: { baseURL: "https://api.x.ai/v1", model: "grok-4.3" },
    groq: { baseURL: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" }
  }[provider];

  const client = new OpenAI({
    apiKey: API_KEY,
    baseURL: config.baseURL,
  });

  const messages: any[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map(m => {
      const msg: any = { role: m.role, content: m.content || "" };
      if (m.tool_calls) msg.tool_calls = m.tool_calls;
      if (m.tool_call_id) msg.tool_call_id = m.tool_call_id;
      if (m.name) msg.name = m.name;
      return msg;
    }),
    { role: "user", content: message }
  ];

  const response = await client.chat.completions.create({
    model: config.model,
    messages,
    tools: OPENAI_TOOLS,
  });

  const assistantMessage = response.choices[0].message;

  if (assistantMessage.tool_calls) {
    const toolCall = assistantMessage.tool_calls[0];
    const name = toolCall.function.name;
    const args = JSON.parse(toolCall.function.arguments);

    console.log(`[JARVIS] Executing ${provider} Tool: ${name}`, args);
    const toolResult = await callLocalAgent(name, args);

    const secondResponse = await client.chat.completions.create({
      model: config.model,
      messages: [
        ...messages,
        assistantMessage,
        {
          role: "tool",
          tool_call_id: toolCall.id,
          name: name,
          content: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult.result || toolResult),
        }
      ],
    });

    const finalContent = secondResponse.choices[0].message.content;

    return {
      content: finalContent,
      messages: [
        assistantMessage,
        {
          role: "tool",
          tool_call_id: toolCall.id,
          name: name,
          content: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult.result || toolResult),
        },
        { role: "assistant", content: finalContent }
      ],
    };
  }

  return {
    content: assistantMessage.content,
    messages: [assistantMessage],
  };
}

// --- Main API Entry ---

export async function POST(req: Request) {
  try {
    const { message, history = [] } = await req.json();
    
    // Auto-detect provider
    let provider = process.env.LLM_PROVIDER;
    if (!provider) {
      if (process.env.XAI_API_KEY?.trim().startsWith("xai-")) provider = "grok";
      else if (process.env.XAI_API_KEY?.trim().startsWith("gsk_")) provider = "groq";
      else if (process.env.GROQ_API_KEY?.trim().startsWith("gsk_")) provider = "groq";
      else provider = "gemini";
    }
    
    let result;
    if (provider === "grok" || provider === "groq") {
      result = await handleOpenAICompatible(message, history, provider as any);
    } else {
      result = await handleGemini(message, history);
    }

    return NextResponse.json({
      ...result,
      model: provider === "grok" ? "Grok 4.3" : provider === "groq" ? "Groq Llama 3.3" : "Gemini 1.5 Flash"
    });

  } catch (error: any) {
    console.error("Assistant Error:", error);
    
    let errorMessage = "I encountered a slight anomaly in my cognitive processors, Sir. Please retransmit.";
    let details = error.message || "Unknown Error";
    
    if (error.message?.includes("MISSING")) {
      errorMessage = `Sir, the ${error.message.replace("_API_KEY_MISSING", "")} Neural Link is not configured. Please add your API key to the environment modules.`;
    } else if (error.status === 401 || error.message?.includes("API_KEY_INVALID") || error.message?.includes("Unauthorized")) {
      errorMessage = "Sir, the provider API key appears to be invalid or unauthorized. Please verify the environment modules.";
    }

    return NextResponse.json(
      { 
        content: errorMessage,
        diagnostics: details,
        error: error.stack 
      },
      { status: 500 }
    );
  }
}
