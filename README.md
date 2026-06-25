# ReactFiberAvatarTalk

Real-time **lip-synced 3D avatar** with voice AI — speak to it, it speaks back with synchronized mouth animation. Built with React Three Fiber, LiveKit WebRTC, and Azure/Gemini TTS.

Core component powering the avatar layer in [HearMeNowVoiceAgent](https://github.com/absolutedimension/HearMeNowVoiceAgent) and [ApnaVoiceChat](https://github.com/absolutedimension/ApnaVoiceChat).

---

## What It Does

```
User speaks → Whisper/Deepgram STT → LLM (GPT-4o / Gemini) → TTS (Azure Neural)
                                                                      │
                                              Viseme stream → ARKit blendshapes
                                                                      │
                                                           React Three Fiber avatar
                                                           (real-time mouth sync)
```

- Load a `.glb` avatar (Ready Player Me, custom Blender rig, or Guruji avatar)
- Stream TTS audio + Azure viseme events simultaneously
- Map visemes → ARKit blendshapes → Three.js morph targets in real time
- LiveKit WebRTC room for low-latency audio transport
- Token server for LiveKit authentication

---

## Stack

| Layer | Tech |
|-------|------|
| 3D rendering | React Three Fiber · Three.js · `@react-three/drei` |
| Avatar format | GLB (Ready Player Me / custom Blender) |
| Lip sync | Azure Speech SDK visemes → ARKit blendshape map |
| Voice transport | LiveKit WebRTC |
| STT | Deepgram / Azure Speech |
| LLM | GPT-4o · Gemini Flash |
| TTS | Azure Neural Voices · Cartesia |
| Frontend | React · TypeScript · Vite · Tailwind CSS |

---

## Quick Start

```bash
git clone https://github.com/absolutedimension/ReactFiberAvatarTalk
cd ReactFiberAvatarTalk
npm install

# Copy env and fill keys
cp .env.example .env
```

```env
VITE_AZURE_SPEECH_KEY=your_azure_speech_key
VITE_LIVEKIT_URL=wss://your-livekit-instance.livekit.cloud
VITE_OPEN_AI_KEY=your_openai_key
VITE_GEMINI_KEY=your_gemini_key
```

```bash
# Start token server (LiveKit auth)
python token_server.py

# Start frontend (separate terminal)
npm run dev
```

---

## Project Structure

```
├── src/
│   ├── App.jsx                  # Main app + avatar selection
│   ├── AvatarCanvas.jsx         # Three.js canvas + avatar loader
│   ├── TalkingHeadCanvas.jsx    # Talking head variant
│   ├── ARKitMapping.js          # Viseme → ARKit blendshape map
│   ├── lipSync.js               # Blendshape animation controller
│   ├── audioManager.js          # TTS audio stream handler
│   ├── components/
│   │   ├── LiveKitAgent.jsx     # LiveKit room + voice pipeline
│   │   └── VoiceAgent.tsx       # Full voice agent component
│   └── utils/
│       ├── ttsEngine.js         # Azure Neural TTS + viseme stream
│       └── azureVisemeMap.js    # Azure viseme ID → mouth shape
├── VoiceAgentAvatarSDK/         # Reusable SDK wrapper
│   ├── Avatar.jsx
│   └── utils/visemeMap.js
├── token_server.py              # FastAPI LiveKit token endpoint
└── public/                      # Avatar GLB files
```

---

## Lip Sync Pipeline

Azure Speech SDK fires `visemeReceived` events alongside audio output. Each event carries a viseme ID (0–21) that maps to an ARKit blendshape name (e.g. `viseme_AA`, `viseme_CH`). The `lipSync.js` controller lerps morph target influences on the Three.js mesh at 60fps, producing smooth mouth movement synchronized to the audio stream.

---

## Avatars

Drop any `.glb` file with ARKit-compatible blendshape names into `public/` and select it from the UI. Ships with `personal_voice_avatar.glb` (custom Blender rig).

---

## Related Projects

| Repo | How it uses this |
|------|-----------------|
| [HearMeNowVoiceAgent](https://github.com/absolutedimension/HearMeNowVoiceAgent) | Avatar UI layer for the accessibility voice agent |
| [ApnaVoiceChat](https://github.com/absolutedimension/ApnaVoiceChat) | Multilingual voice chat with this avatar component |
| [CheapestVoiceAgent](https://github.com/absolutedimension/CheapestVoiceAgent) | Browser-only variant (no Three.js, minimal deps) |

---

## Author

**Deepak Kumar** — Founder-CTO, TrigunAI Innovations · NVIDIA Inception Member  
[github.com/absolutedimension](https://github.com/absolutedimension) · dkrai.action@gmail.com
