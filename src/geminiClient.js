import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY

if (!GEMINI_KEY) console.warn('Set VITE_GEMINI_KEY in .env')

const genAI = new GoogleGenerativeAI(GEMINI_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export async function askGemini(prompt, language = 'English') {
    // Updated to gemini-2.0-flash as per user request
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;

    const systemInstruction = `You are a helpful AI assistant. Respond in ${language}. Keep answers short and conversational.`;

    const payload = {
        contents: [{
            parts: [{ text: systemInstruction + "\n\n" + prompt }]
        }]
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Gemini API Error: ${response.status} ${response.statusText}`, errorText);
            throw new Error(`Gemini API returned ${response.status}: ${errorText}`);
        }

        const data = await response.json();

        if (!data.candidates || data.candidates.length === 0) {
            console.error("Gemini API: No candidates returned", data);
            // Check for safety ratings or other blocks
            if (data.promptFeedback) {
                console.warn("Prompt Feedback:", data.promptFeedback);
            }
            return "I'm sorry, I couldn't generate a response.";
        }

        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Gemini API Exception:", error);
        return "Sorry, I am having trouble connecting to the brain.";
    }
}

export async function askLocalGemini(prompt) {
    try {
        if (!window.ai) {
            throw new Error("Browser AI not supported. Please enable Gemini Nano in Chrome flags.");
        }

        const canCreate = await window.ai.canCreateTextSession();
        if (canCreate !== 'readily') {
            throw new Error("Model is not ready yet. Chrome may be downloading it.");
        }

        const session = await window.ai.createTextSession();
        const result = await session.prompt(prompt);
        session.destroy();
        return result;
    } catch (error) {
        console.error("Local Gemini Error:", error);
        return `Local Brain Error: ${error.message}`;
    }
}

export async function askGeminiStream(prompt, onChunk) {
    // For now, we'll just use the non-streaming version and simulate a single chunk
    // implementing true streaming requires handling the async iterable
    try {
        const text = await askGemini(prompt);
        onChunk(text);
    } catch (e) {
        console.error('Gemini stream failed', e)
        onChunk("I'm sorry, I'm having trouble connecting to my brain right now.")
    }
}
