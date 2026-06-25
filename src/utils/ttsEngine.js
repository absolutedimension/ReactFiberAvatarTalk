import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';

// Azure Configuration
const AZURE_KEY = import.meta.env.VITE_AZURE_SPEECH_KEY || "";
const AZURE_REGION = "eastus2";

let synthesizer = null;
let player = null;

// Map language codes to specific Azure Neural Voices
const AZURE_VOICE_MAP = {
    'en-US': 'en-US-AriaNeural',
    'es-ES': 'es-ES-ElviraNeural',
    'fr-FR': 'fr-FR-DeniseNeural',
    'de-DE': 'de-DE-KatjaNeural',
    'ja-JP': 'ja-JP-NanamiNeural',
    'hi-IN': 'hi-IN-SwaraNeural',
    'zh-CN': 'zh-CN-XiaoxiaoNeural',
};

export function cancelTTS() {
    if (synthesizer) {
        synthesizer.close();
        synthesizer = null;
    }
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
}

export async function speak(text, options = {}) {
    const {
        useOnline = false,
        language = 'en-US',
        onStart,
        onEnd,
        onBoundary,
        onViseme // New callback
    } = options;

    cancelTTS(); // Stop previous speech

    if (useOnline) {
        await speakAzure(text, language, onStart, onEnd, onBoundary, onViseme);
    } else {
        speakOffline(text, language, onStart, onEnd, onBoundary);
    }
}

function speakOffline(text, language, onStart, onEnd, onBoundary) {
    if (!window.speechSynthesis) {
        console.error("Offline TTS not supported");
        return;
    }

    const utter = new SpeechSynthesisUtterance(text);

    // Select Voice
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = voices.find(v => v.lang === language);
    if (!selectedVoice) {
        const shortLang = language.split('-')[0];
        selectedVoice = voices.find(v => v.lang.startsWith(shortLang));
    }
    if (selectedVoice) utter.voice = selectedVoice;

    utter.rate = 1.0;
    utter.pitch = 1.0;

    utter.onstart = () => { if (onStart) onStart(); };
    utter.onend = () => { if (onEnd) onEnd(); };
    utter.onerror = (e) => { console.error("Offline TTS Error", e); if (onEnd) onEnd(); };

    utter.onboundary = (event) => {
        if (onBoundary) {
            // Normalize event to just pass charIndex
            onBoundary({ charIndex: event.charIndex });
        }
    };

    window.speechSynthesis.speak(utter);
}

async function speakAzure(text, language, onStart, onEnd, onBoundary, onViseme) {
    const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(AZURE_KEY, AZURE_REGION);
    speechConfig.speechSynthesisLanguage = language;

    const voiceName = AZURE_VOICE_MAP[language] || 'en-US-AriaNeural';
    speechConfig.speechSynthesisVoiceName = voiceName;

    // Create a player to handle audio output
    player = new SpeechSDK.SpeakerAudioDestination();
    const audioConfig = SpeechSDK.AudioConfig.fromSpeakerOutput(player);

    synthesizer = new SpeechSDK.SpeechSynthesizer(speechConfig, audioConfig);

    // Hook up events
    synthesizer.wordBoundary = (s, e) => {
        if (onBoundary) {
            // Azure returns text offset in e.textOffset
            // We map it to charIndex to match offline TTS behavior
            onBoundary({ charIndex: e.textOffset });
        }
    };

    // NEW: Handle Viseme Events
    synthesizer.visemeReceived = (s, e) => {
        // e.visemeId is the Azure Viseme ID (0-21)
        // e.audioOffset is the time offset in ticks (1 tick = 100ns)
        console.log("Azure Viseme:", e.visemeId);
        if (onViseme) {
            onViseme(e.visemeId);
        }
    };

    synthesizer.synthesisStarted = () => {
        if (onStart) onStart();
    };

    synthesizer.synthesisCompleted = () => {
        if (onEnd) onEnd();
        synthesizer.close();
        synthesizer = null;
    };

    synthesizer.synthesisCanceled = (s, e) => {
        console.warn("Azure TTS Canceled", e);
        if (onEnd) onEnd();
        synthesizer.close();
        synthesizer = null;
    };

    // Start speaking
    synthesizer.speakTextAsync(
        text,
        result => {
            if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
                // Success
            } else {
                console.error("Azure TTS Error", result.errorDetails);
                if (onEnd) onEnd();
            }
        },
        error => {
            console.error("Azure TTS Fatal Error", error);
            if (onEnd) onEnd();
            synthesizer.close();
            synthesizer = null;
        }
    );
}
