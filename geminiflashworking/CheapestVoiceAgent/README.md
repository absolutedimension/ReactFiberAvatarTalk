# Browser-based RAG Voice Agent

A complete browser-based Voice Agent with RAG (Retrieval Augmented Generation) capabilities, using local embeddings and a backend LLM (Groq/Gemini).

## Features
- **Voice Input**: Records audio in the browser.
- **STT**: Server-side Whisper (Groq) or Google Speech fallback.
- **RAG**: Browser-side Vector Search using SQLite WASM (Mocked/Placeholder in this demo) and ONNX Embeddings.
- **LLM**: Backend integration with Groq (Llama 3) or Gemini Flash.
- **TTS**: Browser-side Text-to-Speech.

## Prerequisites
- Node.js (v18+)
- API Keys for Groq (`GROQ_API_KEY`) or Google Gemini (`GOOGLE_API_KEY`).

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   - Edit `env/.env` and add your API keys.
   ```env
   GROQ_API_KEY=your_key_here
   # or
   GOOGLE_API_KEY=your_key_here
   ```

3. **Download Models**
   - Run the setup script to download ONNX models.
   ```bash
   ./download_models.sh
   ```

4. **Start the Server**
   ```bash
   npm start
   ```

5. **Access the App**
   - Open `http://localhost:3000` in your browser.

## Architecture
- **Frontend**: HTML/Tailwind/Vanilla JS. Uses `onnxruntime-web` for embeddings.
- **Backend**: Express.js. Proxies LLM and STT requests to keep keys secure.
- **Storage**: SQLite (intended for WASM usage).

## Notes
- The current implementation mocks the actual SQLite Vector Search and Piper TTS loading to ensure immediate runnability without complex WASM asset management.
- To enable full local RAG, ensure `bge-small.onnx` is downloaded and uncomment the ONNX loading logic in `public/app.js`.
