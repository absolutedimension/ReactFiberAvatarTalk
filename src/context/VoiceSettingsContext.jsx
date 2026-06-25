import React, { createContext, useContext, useState, useEffect } from 'react';

const VoiceSettingsContext = createContext();

export const useVoiceSettings = () => useContext(VoiceSettingsContext);

export const VoiceSettingsProvider = ({ children }) => {
    // Load settings from localStorage or default
    const [useOnlineTTS, setUseOnlineTTS] = useState(() => {
        const saved = localStorage.getItem('useOnlineTTS');
        return saved !== null ? JSON.parse(saved) : true;
    });

    const [ttsProvider, setTtsProvider] = useState(() => {
        return localStorage.getItem('ttsProvider') || 'azure';
    });

    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('ttsLanguage') || 'en-US';
    });

    // Save to localStorage whenever settings change
    useEffect(() => {
        localStorage.setItem('useOnlineTTS', JSON.stringify(useOnlineTTS));
    }, [useOnlineTTS]);

    useEffect(() => {
        localStorage.setItem('ttsProvider', ttsProvider);
    }, [ttsProvider]);

    useEffect(() => {
        localStorage.setItem('ttsLanguage', language);
    }, [language]);

    const value = {
        useOnlineTTS,
        setUseOnlineTTS,
        ttsProvider,
        setTtsProvider,
        language,
        setLanguage,
        availableLanguages: [
            { code: 'en-US', name: 'English (US)' },
            { code: 'es-ES', name: 'Spanish (Spain)' },
            { code: 'fr-FR', name: 'French (France)' },
            { code: 'de-DE', name: 'German (Germany)' },
            { code: 'ja-JP', name: 'Japanese (Japan)' },
            { code: 'hi-IN', name: 'Hindi (India)' },
            { code: 'zh-CN', name: 'Chinese (Mandarin)' },
        ]
    };

    return (
        <VoiceSettingsContext.Provider value={value}>
            {children}
        </VoiceSettingsContext.Provider>
    );
};
