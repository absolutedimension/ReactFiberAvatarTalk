export function startRecognition(onFinal, onInterim, language = 'en-US') {
    return new Promise((resolve, reject) => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return reject(new Error('SpeechRecognition not supported'));

        const recognition = new SpeechRecognition();
        recognition.lang = language;
        recognition.interimResults = true;
        recognition.continuous = false;

        recognition.onresult = (ev) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = ev.resultIndex; i < ev.results.length; ++i) {
                if (ev.results[i].isFinal) {
                    finalTranscript += ev.results[i][0].transcript;
                } else {
                    interimTranscript += ev.results[i][0].transcript;
                }
            }

            if (finalTranscript) onFinal(finalTranscript);
            if (interimTranscript && onInterim) onInterim(interimTranscript);
        };

        recognition.onerror = (e) => { console.error('STT error', e); };
        recognition.onend = () => { /* ended */ };

        recognition.start();
        resolve(recognition);
    });
}

// Simple TTS Queue
let ttsQueue = [];
let isSpeaking = false;

export function speakText(text, languageCode = 'en-US', onStart, onEnd, onBoundary) {
    // Cancel current speech if any
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(text);

    // Select Voice based on Language
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = voices.find(v => v.lang === languageCode);

    // Fallback: Try matching just the language part (e.g., 'hi' for 'hi-IN')
    if (!selectedVoice) {
        const shortLang = languageCode.split('-')[0];
        selectedVoice = voices.find(v => v.lang.startsWith(shortLang));
    }

    // Fallback: Default voice
    if (!selectedVoice) {
        console.warn(`Voice for ${languageCode} not found, using default.`);
    } else {
        utter.voice = selectedVoice;
    }

    // Tuning
    utter.rate = 1.0;
    utter.pitch = 1.0;

    utter.onstart = () => {
        isSpeaking = true;
        if (onStart) onStart();
    };
    utter.onend = () => {
        isSpeaking = false;
        if (onEnd) onEnd();
    };

    // Boundary event for Lip Sync
    utter.onboundary = (event) => {
        if (onBoundary) onBoundary(event);
    };

    window.speechSynthesis.speak(utter);
}

export function cancelSpeech() {
    window.speechSynthesis.cancel();
    isSpeaking = false;
}
