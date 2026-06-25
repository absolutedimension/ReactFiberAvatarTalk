#!/bin/bash

# Create directories if they don't exist
mkdir -p public/models
mkdir -p public/db

echo "Downloading models... (This may take a while)"

# 1. BGE Small Embedding Model (Quantized for Web)
echo "Downloading BGE-Small (Quantized)..."
curl -L -o public/models/bge-small.onnx https://huggingface.co/Xenova/bge-small-en-v1.5/resolve/main/onnx/model_quantized.onnx

# 2. Tiny Whisper (Optional, for browser STT experiment)
# echo "Downloading Whisper Tiny..."
# curl -L -o public/models/tiny-whisper.onnx https://huggingface.co/Xenova/whisper-tiny/resolve/main/onnx/model_quantized.onnx

# 3. SQLite WASM (Using a CDN version for simplicity, usually you'd npm install @sqlite.org/sqlite-wasm)
# We will rely on the CDN in index.html or download it here if we want local serving.
# For this demo, we'll skip downloading SQLite WASM binary as we might use CDN in app.js or index.html, 
# but let's download a dummy file to ensure directory exists.
touch public/db/rag.sqlite

# 4. Piper TTS Models (High Quality Local Neural TTS)
echo "Downloading Piper Voice Models..."

# English (HFC Female Medium)
echo "Downloading English Voice..."
curl -L -o public/models/en_US-hfc_female-medium.onnx "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx?download=true"
curl -L -o public/models/en_US-hfc_female-medium.onnx.json "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx.json?download=true"

# Hindi (Rohan Medium)
echo "Downloading Hindi Voice..."
curl -L -o public/models/hi_IN-rohan-medium.onnx "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx?download=true"
curl -L -o public/models/hi_IN-rohan-medium.onnx.json "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx.json?download=true"

echo "Downloading Piper WASM dependencies (via CDN in app, but placeholders here if needed)..."
# We will load WASM from CDN in the app for simplicity, or we could download them here.
# For "Cheapest" & "Local", let's rely on the library's CDN for the engine, but serve models locally.

echo "Download complete!"
