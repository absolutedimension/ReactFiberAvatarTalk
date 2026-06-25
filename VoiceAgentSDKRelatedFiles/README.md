# Voice Agent SDK

A complete, plug-and-play Voice Agent SDK for React applications, powered by LiveKit, Deepgram, Gemini, and Cartesia. 

This SDK allows you to drop a fully functional voice AI assistant into your existing web application in minutes.

## 📁 Structure

-   `frontend-sdk/`: React components and hooks for your UI.
-   `backend-sdk/`: Python worker and token server logic.

---

## 🚀 Quick Start Guide

### Part 1: Backend Setup
The backend handles the AI logic and issues access tokens for the frontend.

1.  **Navigate to the backend folder**:
    ```bash
    cd VoiceAgentSDKRelatedFiles/backend-sdk
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file in `backend-sdk/` with your keys:
    ```ini
    LIVEKIT_URL=wss://your-project.livekit.cloud
    LIVEKIT_API_KEY=your_api_key
    LIVEKIT_API_SECRET=your_api_secret
    DEEPGRAM_API_KEY=your_deepgram_key
    GOOGLE_API_KEY=your_gemini_key
    CARTESIA_API_KEY=your_cartesia_key
    ```

4.  **Run the Token Server**:
    start the API that the frontend talks to.
    ```bash
    python main.py
    # Runs on http://localhost:8000
    ```

5.  **Run the Voice Agent Worker**:
    In a separate terminal, start the AI worker process.
    ```bash
    python worker.py dev
    ```

---

### Part 2: Frontend Integration
Now add the voice assistant to your React application.

1.  **Copy the SDK**:
    Copy the `VoiceAgentSDKRelatedFiles/frontend-sdk` folder into your project (e.g., `src/sdk`).

2.  **Install Peer Dependencies**:
    Your app needs LiveKit and Framer Motion.
    ```bash
    npm install livekit-client @livekit/components-react framer-motion lucide-react
    ```

3.  **Use the Component**:
    Import and use `<VoiceAgent />` in any page.

    ```tsx
    import { VoiceAgent } from "./sdk/frontend-sdk/src/components/VoiceAgent";

    export default function App() {
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <VoiceAgent 
                tokenEndpoint="http://localhost:8000/token"
                title="My Custom Agent"
                subtitle="Powered by Voice SDK"
                theme="light"
            />
        </div>
      );
    }
    ```

## 🛠 Customization

### Backend Customization
Edit `worker.py` to change the AI's personality or tools.
-   **System Prompt**: Modify the messages list in `entrypoint`.
-   **Voice**: Change `voice_id` in `CartesiaTTSService`.

### Frontend Customization
The `<VoiceAgent />` component accepts standard props:
-   `className`: Add Tailwind classes for positioning/sizing.
-   `theme`: Switch between 'light' and 'dark' presets.
