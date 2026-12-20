/**
 * src/lib/localAgent.ts
 * Bridge service for communicating with the local Python desktop agent.
 */

const LOCAL_AGENT_URL = "http://127.0.0.1:8000";

export const localAgent = {
  async checkHealth(): Promise<boolean> {
    try {
      const resp = await fetch(`${LOCAL_AGENT_URL}/health`, { 
        method: "GET",
        signal: AbortSignal.timeout(2000) 
      });
      return resp.ok;
    } catch {
      return false;
    }
  },

  async execute(action: string, params: any = {}): Promise<any> {
    // Determine endpoint based on action
    let endpoint = "";
    if (action.startsWith("app_")) endpoint = "/app/" + action.replace("app_", "");
    else if (action.startsWith("system_")) endpoint = "/system/" + action.replace("system_", "");
    else if (action.startsWith("input_")) endpoint = "/input/" + action.replace("input_", "");
    else if (action.startsWith("window_")) endpoint = "/window/" + action.replace("window_", "");
    else if (action.startsWith("file_")) endpoint = "/file/" + action.replace("file_", "");
    else {
        // Generic mapping if prefix doesn't match
        if (["launch", "close"].includes(action)) endpoint = "/app/" + action;
        else if (["lock", "volume"].includes(action)) endpoint = "/system/" + action;
        else endpoint = "/" + action;
    }

    try {
      const resp = await fetch(`${LOCAL_AGENT_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, params }),
      });
      
      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.detail || "Agent execution failed");
      }
      return await resp.json();
    } catch (error) {
      console.error(`Local Agent Error [${action}]:`, error);
      throw error;
    }
  }
};
