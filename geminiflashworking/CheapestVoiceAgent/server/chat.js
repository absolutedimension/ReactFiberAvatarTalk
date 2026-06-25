const express = require('express');
const axios = require('axios');
const router = express.Router();

router.post('/', async (req, res) => {
    const { query, context, language } = req.body;
    const langCode = language || 'en';

    const langMap = {
        'en': 'English',
        'hi': 'Hindi',
        'es': 'Spanish',
        'fr': 'French',
        'de': 'German',
        'zh': 'Chinese'
    };

    const targetLanguage = langMap[langCode] || 'English';

    if (!query) {
        return res.status(400).json({ error: 'Query is required' });
    }

    console.log('Received Chat Request:', { query, context, language: langCode });
    console.log('API Keys Status:', {
        GROQ: !!process.env.GROQ_API_KEY,
        GOOGLE: !!process.env.GOOGLE_API_KEY
    });


    const prompt = `
SYSTEM INSTRUCTION: You are a helpful voice assistant.
1. Answer in **${targetLanguage}** (Language Code: ${langCode}).
2. Keep answers CONCISE and conversational (spoken style).
3. DO NOT use Markdown formatting (no bold, no italics, no lists, no #). Use natural language for structure.
4. Do not read out special characters.
5. If listing items, just say them naturally like "First... Second...".

USER QUESTION: ${query}
CONTEXT: ${context || 'No context provided.'}

Answer:
    `.trim();

    try {
        // Default to Groq (Llama 3.1) if key exists, otherwise Gemini
        if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here') {
            const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
                model: 'llama-3.1-70b-versatile', // or llama-3.1-8b-instant
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7
            }, {
                headers: {
                    'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            });
            return res.json({ text: response.data.choices[0].message.content });
        } else if (process.env.GOOGLE_API_KEY && process.env.GOOGLE_API_KEY !== 'your_google_api_key_here') {
            // Gemini Flash 1.5 implementation
            try {
                const response = await axios.post(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GOOGLE_API_KEY}`,
                    { contents: [{ parts: [{ text: prompt }] }] }
                );
                return res.json({ text: response.data.candidates[0].content.parts[0].text });
            } catch (primaryError) {
                console.warn('Primary Google Key failed, trying fallback...');

                if (process.env.GOOGLE_API_KEY_FALLBACK) {
                    const response = await axios.post(
                        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GOOGLE_API_KEY_FALLBACK}`,
                        { contents: [{ parts: [{ text: prompt }] }] }
                    );
                    return res.json({ text: response.data.candidates[0].content.parts[0].text });
                } else {
                    throw primaryError;
                }
            }
        } else {
            console.warn('No valid API keys. Returning mock response.');
            return res.json({
                text: `I found several NGOs matching your criteria. Here are the top results:\n\n${context}\n\nPlease configure your API keys in env/.env to get real AI responses.`
            });
        }
    } catch (error) {
        console.error('LLM API Error:', error.response ? error.response.data : error.message);
        // Return the actual error message for debugging
        res.status(500).json({
            error: 'Failed to fetch LLM response',
            details: error.response ? JSON.stringify(error.response.data) : error.message
        });
    }
});

module.exports = router;
