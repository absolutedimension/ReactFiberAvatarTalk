const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const router = express.Router();

// Configure multer for memory storage (or disk if preferred, memory is simpler for forwarding)
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.single('audio'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No audio file uploaded' });
    }

    try {
        if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here') {
            // Groq Whisper
            const formData = new FormData();
            formData.append('file', req.file.buffer, { filename: 'audio.wav', contentType: 'audio/wav' });
            formData.append('model', 'whisper-large-v3');

            const response = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', formData, {
                headers: {
                    'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                    ...formData.getHeaders()
                }
            });
            return res.json({ text: response.data.text });
        } else if (process.env.GOOGLE_API_KEY && process.env.GOOGLE_API_KEY !== 'your_google_api_key_here') {
            // Fallback to Gemini 2.0 Flash for STT
            console.log('Using Gemini 2.0 Flash for STT...');
            const audioBase64 = req.file.buffer.toString('base64');

            try {
                const response = await axios.post(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GOOGLE_API_KEY}`,
                    {
                        contents: [{
                            parts: [
                                { text: "Transcribe this audio verbatim. Output ONLY the transcription." },
                                {
                                    inline_data: {
                                        mime_type: "audio/wav",
                                        data: audioBase64
                                    }
                                }
                            ]
                        }]
                    }
                );

                if (response.data.candidates && response.data.candidates[0].content) {
                    const transcription = response.data.candidates[0].content.parts[0].text;
                    console.log('Transcription:', transcription);
                    return res.json({ text: transcription.trim() });
                } else {
                    console.error('Gemini STT Unexpected Response:', JSON.stringify(response.data));
                    return res.json({ text: "" });
                }
            } catch (geminiError) {
                console.error('Gemini STT API Error:', geminiError.response ? geminiError.response.data : geminiError.message);
                return res.json({ text: "" });
            }

        } else {
            console.warn('No valid API key for STT (Groq or Google), returning empty.');
            return res.json({ text: "" });
        }
    } catch (error) {
        console.error('STT API Error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to transcribe audio' });
    }
});

module.exports = router;
