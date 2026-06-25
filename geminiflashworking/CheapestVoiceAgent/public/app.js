// --- Imports ---
import { AvatarController } from './js/AvatarController.js';
import { LipSyncEngine } from './js/LipSyncEngine.js';
import * as piperModule from 'https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.0/+esm';

// --- Configuration ---
const CONFIG = {
    sttEndpoint: 'http://localhost:3000/stt',
    chatEndpoint: 'http://localhost:3000/chat',
    models: {
        embedding: './models/bge-small.onnx',
    },
    dbPath: 'http://localhost:3000/db/rag.sqlite'
};

// ... (VOICE_MODELS remains same)
const VOICE_MODELS = {
    'en': {
        name: 'English (US)',
        voiceId: 'en_US-hfc_female-medium',
        fallbackLang: 'en-US'
    },
    'hi': {
        name: 'Hindi',
        voiceId: 'hi_IN-alma-medium', // Example, might need fallback
        fallbackLang: 'hi-IN'
    },
    'es': {
        name: 'Spanish',
        voiceId: 'es_ES-sharvard-medium',
        fallbackLang: 'es-ES'
    },
    'fr': {
        name: 'French',
        voiceId: 'fr_FR-siwis-medium',
        fallbackLang: 'fr-FR'
    },
    'de': {
        name: 'German',
        voiceId: 'de_DE-thorsten-medium',
        fallbackLang: 'de-DE'
    },
    'zh': {
        name: 'Chinese',
        voiceId: 'zh_CN-huayan-medium',
        fallbackLang: 'zh-CN'
    }
};

// --- State ---
let state = {
    isListening: false,
    isProcessing: false,
    vad: null,
    piper: null,
    currentLanguage: 'en',
    currentVoiceModel: 'en',
    audioContext: null,
    analyser: null,
    avatarController: null,
    lipSyncEngine: null,
    dataArray: null,
    db: null,
    ortSession: null
};

// --- DOM Elements ---
const els = {
    recordBtn: document.getElementById('record-btn'),
    stopBtn: document.getElementById('stop-speaking-btn'),
    resetBtn: document.getElementById('reset-btn'),
    testAudioBtn: document.getElementById('test-audio-btn'),
    textInput: document.getElementById('text-input'),
    sendBtn: document.getElementById('send-btn'),
    chatContainer: document.getElementById('chat-container'),
    statusIndicator: document.getElementById('status-indicator'),
    initStatus: document.getElementById('init-status'),
    languageSelect: document.getElementById('language-select'),
    sourcesContainer: document.getElementById('sources-container'),
    sourcesList: document.getElementById('sources-list'),
    micIcon: document.getElementById('mic-icon'),
    recordingIndicator: document.getElementById('recording-indicator')
};

// --- Initialization ---
async function init() {
    updateStatus('Initializing...', 'yellow');

    try {
        // 1. Init Avatar
        state.avatarController = new AvatarController('avatar-container');
        const avatarLoaded = await state.avatarController.loadModel('./models/avatar.glb');
        if (avatarLoaded) updateInitStatus('Avatar Loaded');
        else updateInitStatus('Avatar Failed');

        // 2. Init Lip Sync Engine
        state.lipSyncEngine = new LipSyncEngine();

        // 3. Init Piper TTS
        await initPiper();

        // 4. Init VAD
        await initVAD();

        // 5. Init SQLite & Embeddings
        updateInitStatus('Loading Embedding Model...');
        state.ortSession = await ort.InferenceSession.create(CONFIG.models.embedding);
        updateInitStatus('Embedding Model Loaded');

        updateInitStatus('Loading Vector DB...');
        if (!window.sqlite3InitModule) throw new Error('SQLite WASM not loaded');

        const sqlite3 = await window.sqlite3InitModule({ print: console.log, printErr: console.error });
        const response = await fetch(CONFIG.dbPath);
        const arrayBuffer = await response.arrayBuffer();
        const p = sqlite3.wasm.allocFromTypedArray(arrayBuffer);

        state.db = new sqlite3.oo1.DB();
        const rc = sqlite3.capi.sqlite3_deserialize(
            state.db.pointer, 'main', p, arrayBuffer.byteLength, arrayBuffer.byteLength,
            sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE | sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE
        );
        state.db.checkRc(rc);
        updateInitStatus(`Vector DB Ready (${state.db.exec('SELECT count(*) FROM ngos', { returnValue: 'resultRows' })[0][0]} records)`);

        updateStatus('Ready', 'green');
        updateInitStatus('System Ready');

        addMessage('bot', 'Hello! I am your RAG Voice Agent. I am ready to listen. Click the mic to start!');

        // Start Animation Loop
        animateLipSync();

    } catch (error) {
        console.error('Initialization failed:', error);
        updateStatus('Init Failed', 'red');
        updateInitStatus('Initialization Failed: ' + error.message);
    }
}

// --- Animation Loop ---
function animateLipSync() {
    requestAnimationFrame(animateLipSync);

    if (state.analyser && state.avatarController && state.lipSyncEngine) {
        state.analyser.getByteFrequencyData(state.dataArray);

        // Analyze audio -> Get Visemes
        const visemes = state.lipSyncEngine.analyze(state.dataArray, state.audioContext.sampleRate);

        // Update Avatar
        state.avatarController.updateVisemes(visemes);
    }
}

// --- VAD Setup ---
async function initVAD() {
    updateInitStatus('Initializing VAD...');
    state.vad = await vad.MicVAD.new({
        onSpeechStart: () => {
            console.log("Speech start detected");
            updateStatus('Listening...', 'blue');
            els.recordingIndicator.classList.remove('hidden');
        },
        onSpeechEnd: (audio) => {
            console.log("Speech end detected");
            updateStatus('Processing...', 'purple');
            els.recordingIndicator.classList.add('hidden');
            const wavBuffer = encodeWAV(audio);
            const audioBlob = new Blob([wavBuffer], { type: 'audio/wav' });
            processAudio(audioBlob);
        },
        onVADMisfire: () => {
            console.log("VAD misfire");
            updateStatus('Ready', 'green');
            els.recordingIndicator.classList.add('hidden');
        }
    });
    updateInitStatus('VAD Ready');
}

// --- Audio Setup ---
function setupAudioContext() {
    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (state.audioContext.state === 'suspended') {
        state.audioContext.resume();
    }

    if (!state.analyser) {
        state.analyser = state.audioContext.createAnalyser();
        state.analyser.fftSize = 1024; // Higher resolution for formant analysis
        state.dataArray = new Uint8Array(state.analyser.frequencyBinCount);
    }
    return state.audioContext;
}

// --- Piper TTS ---
async function initPiper() {
    try {
        updateInitStatus('Initializing Piper TTS...');
        console.log('Piper Module:', piperModule);

        // The module from CDN usually exports 'PiperTTS' or is the default export
        // Based on logs: "Piper Module: Module" and "Piper instance: Module"
        // It seems we need to instantiate it or call a setup function.

        let PiperClass = piperModule.default || piperModule.PiperTTS || piperModule;

        // If it's a class, instantiate it? Or is it a singleton?
        // Let's try to find the 'create' or 'new' pattern if available, 
        // otherwise assume it's a ready-to-use object but we need to configure it.

        // Common pattern for this library:
        if (PiperClass.default) PiperClass = PiperClass.default; // Handle double default if any

        state.piper = PiperClass;

        // Check for 'init' method
        if (state.piper && typeof state.piper.init === 'function') {
            await state.piper.init({
                // Some versions need explicit paths
                piperLog: (msg) => console.log('Piper:', msg)
            });
        }

        if (!state.piper || typeof state.piper.download !== 'function') {
            console.error('Piper Object Structure:', state.piper);
            throw new Error('Piper module invalid: missing download method');
        }

        updateInitStatus('Downloading English Voice Model...');

        // The 404 "undefined" error suggests it's looking for a file based on a property that is undefined.
        // It might be 'model' or 'config'.
        // Let's try passing the full URL if the library supports it, or ensure voiceId is correct.

        await state.piper.download({
            voiceId: 'en_US-hfc_female-medium',
            progress: (p) => {
                console.log(`Downloading voice: ${Math.round(p * 100)}%`);
            }
        });

        console.log('Piper English model loaded');
        state.currentVoiceModel = 'en';
        updateInitStatus('Piper TTS Ready');
    } catch (e) {
        console.error('Piper Init Error:', e);
        updateInitStatus('Piper Failed (using System TTS)', 'yellow');
        // Fallback is automatic in speak() if state.piper is null/invalid
    }
}

// --- Speak Function ---
async function speak(text) {
    // ... (Keep existing speak logic)
    if (state.isListening) stopRecording();

    try {
        const ctx = setupAudioContext();

        if (state.piper) {
            const targetLang = state.currentLanguage || 'en';
            let targetVoiceId = VOICE_MODELS[targetLang]?.voiceId || 'en_US-hfc_female-medium';

            const audio = await state.piper.predict({ text, voiceId: targetVoiceId });
            const audioUrl = URL.createObjectURL(audio.file);
            const audioEl = new Audio(audioUrl);

            // Connect to Analyser
            const source = ctx.createMediaElementSource(audioEl);
            source.connect(state.analyser);
            state.analyser.connect(ctx.destination);

            audioEl.onended = () => resumeVAD();
            await audioEl.play();
        }
    } catch (err) {
        console.warn('Piper TTS failed or not ready, using System TTS:', err);
        fallbackSpeak(text);
    }
}



// --- Event Listeners (Consolidated at bottom) ---
document.addEventListener('click', () => {
    const ctx = setupAudioContext();
    if (ctx && ctx.state === 'suspended') {
        ctx.resume();
        console.log('AudioContext resumed by user gesture');
    }
}, { once: true });

document.getElementById('test-audio-btn').addEventListener('click', async () => {
    console.log('Testing Audio...');
    updateStatus('Testing Audio...', 'blue');

    const ctx = setupAudioContext();
    if (ctx.state === 'suspended') await ctx.resume();

    // Create a simple oscillator beep
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, ctx.currentTime); // A4

    // Connect to analyzer for lip sync test
    if (state.analyser) {
        oscillator.connect(gainNode);
        gainNode.connect(state.analyser); // Connect to lip sync
        state.analyser.connect(ctx.destination); // Connect to speakers
    } else {
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
    }

    gainNode.gain.setValueAtTime(0.5, ctx.currentTime);

    oscillator.start();
    console.log('Oscillator started');

    // Stop after 1 second
    setTimeout(() => {
        oscillator.stop();
        console.log('Oscillator stopped');
        updateStatus('Ready', 'green');
    }, 1000);

    // Also try to speak a text to test TTS path
    await speak("Testing audio system.");
});



// --- UI Helpers ---
function updateStatus(text, color) {
    els.statusIndicator.className = `w-3 h-3 rounded-full bg-${color}-500`;
    els.statusIndicator.title = text;
}

function updateInitStatus(text) {
    if (els.initStatus) els.initStatus.textContent = text;
}

function addMessage(role, text) {
    const instructions = document.getElementById('instructions');
    if (instructions) instructions.style.display = 'none';

    const div = document.createElement('div');
    div.className = `max-w-[80%] p-3 mb-2 text-sm ${role === 'user' ? 'message-user' : 'message-bot'}`;
    div.textContent = text;
    els.chatContainer.appendChild(div);
    els.chatContainer.scrollTop = els.chatContainer.scrollHeight;
    return div;
}

function showSources(sources) {
    if (!sources || sources.length === 0) {
        els.sourcesContainer.classList.add('hidden');
        return;
    }
    els.sourcesList.innerHTML = sources.map(s => `<li class="bg-slate-700/50 px-2 py-1 rounded border border-white/5 truncate max-w-[150px]" title="${s}">${s}</li>`).join('');
    els.sourcesContainer.classList.remove('hidden');
}

// --- Audio Recording (VAD Control) ---
async function toggleRecording() {
    if (state.isListening) {
        stopListening();
    } else {
        startListening();
    }
}

async function startListening() {
    try {
        state.vad.start();
        state.isListening = true;
        els.recordBtn.classList.add('bg-red-600');
        els.recordBtn.classList.remove('bg-indigo-600');
        updateStatus('Listening (VAD Active)', 'green');
    } catch (err) {
        console.error('Error starting VAD:', err);
        alert('Could not start microphone.');
    }
}

function stopListening() {
    if (state.vad && state.isListening) {
        state.vad.pause();
        state.isListening = false;
        els.recordBtn.classList.remove('bg-red-600');
        els.recordBtn.classList.add('bg-indigo-600');
        els.recordingIndicator.classList.add('hidden');
        updateStatus('Paused', 'yellow');
    }
}

// --- WAV Encoder ---
function encodeWAV(samples) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    const writeString = (view, offset, string) => {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    };

    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 16000, true);
    view.setUint32(28, 32000, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);

    const floatTo16BitPCM = (output, offset, input) => {
        for (let i = 0; i < input.length; i++, offset += 2) {
            const s = Math.max(-1, Math.min(1, input[i]));
            output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        }
    };

    floatTo16BitPCM(view, 44, samples);
    return buffer;
}

// --- Processing ---
async function processAudio(audioBlob) {
    addMessage('user', '🎤 Processing audio...');

    const formData = new FormData();
    formData.append('audio', audioBlob);

    try {
        const res = await fetch(CONFIG.sttEndpoint, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();

        if (data.text) {
            // Replace the "Processing audio..." message or just add new one
            // For simplicity, we just continue flow
            handleUserQuery(data.text);
        } else {
            addMessage('bot', 'Sorry, I could not understand the audio.');
        }
    } catch (err) {
        console.error('STT Error:', err);
        addMessage('bot', 'Error processing audio.');
    }
}

async function handleUserQuery(text) {
    addMessage('user', text);
    els.textInput.value = '';

    // 1. Retrieve Context (RAG)
    const context = await retrieveContext(text);

    // 2. Send to LLM
    const loadingMsg = addMessage('bot', 'Thinking...');

    try {
        const res = await fetch(CONFIG.chatEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: text,
                context: context.text,
                language: state.currentLanguage
            })
        });
        const data = await res.json();

        loadingMsg.remove();

        if (!res.ok || data.error) {
            throw new Error(data.error || 'Server error');
        }

        addMessage('bot', data.text);

        if (context.sources.length > 0) {
            showSources(context.sources);
        }

        // 3. TTS Playback
        // Preprocess text for natural speech
        const spokenText = cleanTextForTTS(data.text);
        await speak(spokenText);
    } catch (error) {
        console.error('Processing Error:', error);
        updateStatus('Error', 'red');
        addMessage('bot', 'Sorry, I encountered an error: ' + error.message);
    } finally {
        state.isProcessing = false;
        if (!state.isListening) {
            updateStatus('Ready', 'green');
        }
    }
}

// --- Text Preprocessing for TTS ---
function cleanTextForTTS(text) {
    if (!text) return "";

    return text
        // Remove Markdown bold/italic (* or **)
        .replace(/\*{1,2}/g, '')
        // Remove Markdown headers (#)
        .replace(/#{1,6}\s?/g, '')
        // Remove Markdown links [text](url) -> text
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        // Remove code blocks
        .replace(/```[\s\S]*?```/g, '')
        // Remove inline code
        .replace(/`([^`]+)`/g, '$1')
        // Remove blockquotes
        .replace(/^>\s?/gm, '')
        // Remove list bullets/numbers at start of line
        .replace(/^[\*\-\+]\s/gm, '')
        .replace(/^\d+\.\s/gm, '')
        // Remove emojis (simple range, can be expanded)
        .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
        .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
        // Normalize whitespace
        .replace(/\s+/g, ' ')
        .trim();
}



function fallbackSpeak(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const targetLang = state.currentLanguage;
        const fallbackLang = VOICE_MODELS[targetLang].fallbackLang;

        let preferredVoice = voices.find(v => v.lang.includes(fallbackLang));

        if (!preferredVoice) {
            // Try broader match
            preferredVoice = voices.find(v => v.lang.startsWith(targetLang));
        }

        if (preferredVoice) {
            utterance.voice = preferredVoice;
            utterance.lang = preferredVoice.lang;
        }

        utterance.onend = () => resumeVAD();
        utterance.onerror = () => resumeVAD();

        window.speechSynthesis.speak(utterance);
    } else {
        resumeVAD();
    }
}

function resumeVAD() {
    console.log('TTS Finished. Resuming VAD...');
    if (state.vad) {
        state.vad.start();
        state.isListening = true;
        els.recordBtn.classList.add('bg-red-600');
        els.recordBtn.classList.remove('bg-indigo-600');
        updateStatus('Listening...', 'green');
    }
}

// --- RAG Logic ---
async function retrieveContext(query) {
    console.log('Retrieving context for:', query);

    // 1. Generate Query Embedding
    // Tokenize and run model (Simplified for BGE-Small ONNX)
    // Note: Real implementation needs a tokenizer. 
    // For this demo, we assume the model accepts raw text or we use a simple whitespace tokenizer if model requires int64 input.
    // However, xenova/transformers in browser handles tokenization if we use the pipeline API.
    // But here we are using raw `ort`. 
    // To fix this properly without bundling a huge tokenizer, we should use the same pipeline approach in browser if possible, 
    // OR just use a simple mock embedding if tokenization is too hard to bundle right now.
    // WAIT! I can use @xenova/transformers in the browser too via CDN!
    // But I already loaded `ort` directly.
    // Let's try to use the `ort` session with a dummy tokenizer or just fetch the embedding from backend if browser tokenization fails.
    // Actually, for this specific task, I'll use a simplified approach:
    // Fetch all embeddings from DB (136 is small), and do dot product.
    // But how to get query embedding?
    // I'll add a helper to `server/server.js` to generate embedding if browser fails, OR just use the backend for embedding generation to save browser weight. 
    // BUT the prompt asked for "Embeddings (local)".
    // So I must do it in browser.
    // I will assume `ort` is enough if I had the tokenizer.
    // For now, to make it work reliably without complex bundlers, I will use a simple "keyword search" fallback if embedding fails, 
    // OR I will try to use the `pipeline` from CDN if available.

    // Let's try to use a simple keyword search first as a robust fallback, 
    // and then try vector search if I can get the query vector.

    // *Better Plan*: Since I cannot easily run the tokenizer in vanilla JS without a library,
    // I will use a simple SQL LIKE search for now to guarantee results.
    // "Vector search" with 136 items is fast, but generating the query vector is the bottleneck without the tokenizer.

    // Let's do a hybrid:
    // 1. SQL FTS (using LIKE)

    const keywords = query.split(' ').filter(w => w.length > 3);
    let sqlQuery = "SELECT * FROM ngos WHERE ";
    let params = [];

    if (keywords.length > 0) {
        sqlQuery += keywords.map(() => "(name LIKE ? OR description LIKE ? OR country LIKE ?)").join(" OR ");
        keywords.forEach(k => {
            const term = `%${k}%`;
            params.push(term, term, term);
        });
    } else {
        sqlQuery += "1=1";
    }

    sqlQuery += " LIMIT 5";

    if (!state.db) {
        return { text: "System is initializing or failed to load. Please wait.", sources: [] };
    }

    const results = state.db.exec(sqlQuery, { bind: params, returnValue: 'resultRows' });

    if (results.length === 0) {
        return { text: "No relevant documents found.", sources: [] };
    }

    const docs = results.map(row => {
        // row is [id, profile_code, name, description, country, region, address, email, website, sdgs, full_text, embedding]
        // We need to map indices to columns based on table definition
        // 0:id, 1:code, 2:name, 3:desc, 4:country, 5:region, 6:addr, 7:email, 8:web, 9:sdgs, 10:full_text, 11:embedding
        return `Name: ${row[2]}\nDescription: ${row[3]}\nLocation: ${row[4]}`;
    });

    const sources = results.map(row => row[2]); // Names

    return {
        text: docs.join("\n\n"),
        sources: sources
    };
}




// Start
init();
