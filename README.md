# JarvisV2

A voice-enabled AI assistant cockpit built with **Next.js** (React, TypeScript, Tailwind CSS, Framer Motion, Zustand) and an optional **FastAPI** local system agent for desktop automation and web search.

## Features

- **HUD / Cockpit Interface**: Tactical HUD components including intelligence core, boot sequence, telemetry sidebar, transcript panel, diagnostic/performance/system panels, and audit log (`src/components/cockpit/`, `src/components/hud/`).
- **Voice & Wake Word Support**: Speech recognition (`src/hooks/useSpeechRecognition.ts`), speech synthesis (`src/lib/speech.ts`), and wake-word handling (`src/lib/wake.ts`).
- **Multi-Provider LLM Support**: Configurable between Google Gemini (`@google/generative-ai`) and Grok/OpenAI-compatible providers (`openai`) via `LLM_PROVIDER`.
- **Local System Agent (`backend/main.py`)**: FastAPI server running on `http://127.0.0.1:8000` providing:
  - System health & telemetry (`/health`, `/system/status`)
  - Application launch & termination (`/app/launch`, `/app/close`)
  - Window & input automation (`/window/maximize`, `/input/type`, `/input/key`)
  - System controls (`/system/lock`, `/system/volume`)
  - Safe folder creation with path blacklisting (`/file/create_folder`)
  - Web search via DuckDuckGo (`/search`)

## Project Structure

```text
JarvisV2/
├── backend/
│   └── main.py              # FastAPI local agent
├── src/
│   ├── app/                 # Next.js App Router pages & API routes (/api/assistant, /api/realtime)
│   ├── components/          # Cockpit, core, HUD, and telemetry UI components
│   ├── hooks/               # Custom React hooks (speech recognition)
│   ├── lib/                 # Assistant, router, prompts, speech, tools, and local agent client
│   └── store/               # Zustand state store (useJarvisStore)
├── .env.example             # Environment variable template
├── next.config.js
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## Getting Started

### 1. Environment Configuration

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

Environment variables:
- `LLM_PROVIDER` — `gemini` (default) or `grok`
- `GOOGLE_API_KEY` — Google Gemini API key
- `XAI_API_KEY` — xAI Grok / Groq API key
- `LOCAL_AGENT_URL` — Local agent base URL (default: `http://127.0.0.1:8000`)
- `ASSISTANT_NAME` — Assistant name (default: `JARVIS`)
- `PREFERRED_VOICE_LANG` — Speech locale (default: `en-GB`)
- `USER_TITLE` — User form of address (default: `boss`)

### 2. Run the Frontend (Next.js)

```bash
npm install
npm run dev
```

Available npm scripts:
- `npm run dev` — Start the Next.js development server
- `npm run build` — Build for production
- `npm run start` — Start the production server
- `npm run lint` — Run Next.js linter

### 3. Run the Local Agent (Optional, Python)

Install the required Python packages (`fastapi`, `uvicorn`, `pyautogui`, `pywinctl`, `psutil`, `duckduckgo-search`, `pydantic`) and start the agent:

```bash
python backend/main.py
```

The local agent listens on `http://127.0.0.1:8000`.
