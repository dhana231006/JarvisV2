/**
 * lib/assistant.ts
 * Orchestrator for the JARVIS high-performance command center.
 */

import { useJarvisStore } from "@/store/useJarvisStore";
import { executeTool } from "./tools";
import { speechManager } from "./speech";
import { classifyIntent, trackLatency } from "./router";
import { localAgent } from "./localAgent";

export async function processCommand(input: string) {
  const store = useJarvisStore.getState();
  if (!input.trim()) return;

  const tTranscriptFinal = Date.now();
  store.setMetrics({ transcriptFinal: tTranscriptFinal, speechEnd: tTranscriptFinal - 500 });

  // 1. Add User Message
  store.addMessage({ role: "user", content: input });

  try {
    // 2. Classify Intent (Normalization happens inside)
    const intent = await classifyIntent(input);
    const tIntentClassified = Date.now();
    store.setMetrics({ intentClassified: tIntentClassified });
    trackLatency(tTranscriptFinal, tIntentClassified, "routing");

    // Only show thinking if it's not a fast path (Planner needs time)
    if (intent.type !== "fast_path") {
      store.setStatus("processing");
    }

    let response = "";
    
    // 3. Add to Audit Log
    const auditId = store.addAuditEntry({
      heard: input,
      normalizedInput: intent.normalizedInput,
      classified: intent.type,
      action: intent.action,
      params: intent.params,
      tier: intent.tier,
      status: intent.tier === "safe" ? "auto_run" : "pending",
      confidence: intent.confidence,
      reason: intent.reason
    });

    // 4. Execution Logic
    if (intent.type === "fast_path") {
      if (intent.tier === "safe") {
        store.setStatus("processing");
        const tToolStart = Date.now();
        store.setMetrics({ toolStart: tToolStart });

        try {
          let result;
          // Direct Tool Execution (Browser/Local)
          if (["getTime", "getDate", "getWeather", "openUrl", "whatCanYouDo"].includes(intent.action)) {
            // These are native browser tools or simple mocks
            result = await executeTool(intent.action, intent.params.url || intent.params);
          } else {
            // Send to local Python agent (Desktop Control)
            const agentResp = await localAgent.execute(intent.action, intent.params);
            result = agentResp.result;
          }

          const tToolCompleted = Date.now();
          store.setMetrics({ toolCompleted: tToolCompleted });
          trackLatency(tToolStart, tToolCompleted, "execution");
          
          store.updateAuditEntry(auditId, { status: "completed", result });
          response = result;
        } catch (err: any) {
          store.updateAuditEntry(auditId, { status: "failed", result: err.message });
          response = "I encountered an error executing that command, Sir.";
        }
      } else {
        // Requires Confirmation
        store.setStatus("ready");
        response = `Intent ${intent.action} recognized. Standing by for authorization, Sir.`;
      }
    } else {
      // PLANNER PATH: Logic for complex tasks
      store.setStatus("processing");
      
      const tPlannerStart = Date.now();
      try {
        const history = store.intel.history
          .filter(m => m.role !== "system")
          .slice(-10)
          .map(m => {
            const msg: any = { role: m.role, content: m.content || null };
            if (m.tool_calls) msg.tool_calls = m.tool_calls;
            if (m.tool_call_id) msg.tool_call_id = m.tool_call_id;
            if (m.name) msg.name = m.name;
            return msg;
          });



        
        const resp = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: input, history }),
        });

        if (!resp.ok) {
          const errData = await resp.json();
          console.error("Backend Diagnostics:", errData.diagnostics, errData.error);
          const errMsg = errData.content || "Cognitive array failure.";
          store.addMessage({ role: "assistant", content: errMsg });
          throw new Error(errMsg);
        }

        const data = await resp.json();

        if (data.model) {
          store.setModelName(data.model);
        }

        
        // Add all new messages from this turn (assistant, tools, final response)
        if (data.messages) {
          for (const m of data.messages) {
            store.addMessage({
              role: m.role,
              content: m.content || null,
              tool_calls: m.tool_calls,
              tool_call_id: m.tool_call_id,
              name: m.name
            });
          }
        }
        
        // Final text to speak
        response = data.content;


        
        const tPlannerEnd = Date.now();
        trackLatency(tPlannerStart, tPlannerEnd, "planning");
        store.updateAuditEntry(auditId, { status: "completed", result: "Heuristic analysis complete." });
      } catch (err: any) {
        console.error("Planner Error:", err);
        response = "I'm having trouble accessing my higher thinking functions at the moment, Sir.";
        store.updateAuditEntry(auditId, { status: "failed", result: err.message });
      }
    }


    // 5. Update Assistant State & Respond
    const tResponseStart = Date.now();
    store.setMetrics({ responseStart: tResponseStart });
    
    // Only manually add if not already handled by Planner Path
    if (intent.type === "fast_path") {
      store.addMessage({ role: "assistant", content: response });
    }
    
    store.setStatus("speaking");


    // 6. Speak the response
    if (!store.isMuted) {
      await speechManager.speak(response, {
        onEnd: () => {
          store.setStatus("idle");
        }
      });
    } else {
      store.setStatus("idle");
    }

  } catch (error) {
    console.error("Assistant processing error:", error);
    store.setStatus("error");
    store.addMessage({ role: "system", content: "Internal system error. Communication array failure." });
    setTimeout(() => store.setStatus("idle"), 3000);
  }
}
