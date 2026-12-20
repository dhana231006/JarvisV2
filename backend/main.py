from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import subprocess
import pyautogui
import pywinctl as pwc
import psutil
import time
from duckduckgo_search import DDGS
from typing import List, Optional
from pydantic import BaseModel

app = FastAPI(title="JarvisV2 Local Agent")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the Next.js origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Safety Blacklist
BLACKLISTED_PATHS = [
    os.path.expanduser("~/.ssh"),
    os.path.expanduser("~/AppData/Local/Google/Chrome/User Data"),
    "C:\\Windows\\System32",
]

# --- Models ---

class CommandRequest(BaseModel):
    action: str
    params: dict = {}

class SystemStatus(BaseModel):
    status: str
    cpu_percent: float
    memory_percent: float
    agent_version: str = "2.0.0"

# --- Utils ---

def is_path_safe(path: str) -> bool:
    abs_path = os.path.abspath(path)
    for blacklisted in BLACKLISTED_PATHS:
        if abs_path.startswith(blacklisted):
            return False
    return True

# --- Endpoints ---

@app.get("/health")
async def health_check():
    return {"status": "online", "timestamp": time.time()}

@app.get("/system/status")
async def get_system_status():
    return {
        "status": "operational",
        "cpu_percent": psutil.cpu_percent(),
        "memory_percent": psutil.virtual_memory().percent,
        "platform": os.name,
        "uptime": time.time() - psutil.boot_time()
    }

@app.post("/app/launch")
async def launch_app(req: CommandRequest):
    app_name = req.params.get("app_name")
    if not app_name:
        raise HTTPException(status_code=400, detail="app_name is required")
    
    try:
        # Basic Windows start command
        subprocess.Popen(f"start {app_name}", shell=True)
        return {"result": f"Launched {app_name}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/app/close")
async def close_app(req: CommandRequest):
    process_name = req.params.get("process_name")
    if not process_name:
        raise HTTPException(status_code=400, detail="process_name is required")
    
    for proc in psutil.process_iter(['name']):
        if proc.info['name'].lower() == process_name.lower():
            proc.terminate()
            return {"result": f"Terminated {process_name}"}
    
    raise HTTPException(status_code=404, detail=f"Process {process_name} not found")

@app.post("/system/volume")
async def set_volume(req: CommandRequest):
    # This is a placeholder as volume control varies by OS
    # On Windows, we'd use pycaw or similar, but for now let's mock it
    level = req.params.get("level", 50)
    return {"result": f"Volume set to {level}%"}

@app.post("/system/lock")
async def lock_screen():
    if os.name == 'nt':
        os.system("rundll32.exe user32.dll,LockWorkStation")
    else:
        # Mac/Linux logic
        pass
    return {"result": "System locked"}

@app.post("/input/type")
async def type_text(req: CommandRequest):
    text = req.params.get("text")
    if not text:
        raise HTTPException(status_code=400, detail="text is required")
    pyautogui.write(text, interval=0.01)
    return {"result": "Text typed successfully"}

@app.post("/input/key")
async def press_key(req: CommandRequest):
    key = req.params.get("key")
    if not key:
        raise HTTPException(status_code=400, detail="key is required")
    pyautogui.press(key)
    return {"result": f"Key {key} pressed"}

@app.post("/window/maximize")
async def maximize_window():
    win = pwc.getActiveWindow()
    if win:
        win.maximize()
        return {"result": f"Window {win.title} maximized"}
    return {"result": "No active window found"}

@app.post("/file/create_folder")
async def create_folder(req: CommandRequest):
    path = req.params.get("path")
    if not path:
        raise HTTPException(status_code=400, detail="path is required")
    
    if not is_path_safe(path):
        raise HTTPException(status_code=403, detail="Access to this path is restricted")
    
    os.makedirs(path, exist_ok=True)
    return {"result": f"Folder created at {path}"}

@app.post("/search")
async def search_web(req: CommandRequest):
    query = req.params.get("query")
    if not query:
        raise HTTPException(status_code=400, detail="query is required")
    
    try:
        results_text = ""
        with DDGS() as ddgs:
            res = ddgs.text(query, max_results=5)
            for i, r in enumerate(res):
                results_text += f"\nResult {i+1}: {r.get('title')}\nSource: {r.get('href')}\nContent: {r.get('body')}\n"
        
        if not results_text:
            return {"result": "No relevant data found."}
            
        return {"result": results_text}
    except Exception as e:

        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":

    uvicorn.run(app, host="127.0.0.1", port=8000)
