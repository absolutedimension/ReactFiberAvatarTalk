import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';

import { VoiceSettingsProvider } from './context/VoiceSettingsContext';

export default function App() {
    return (
        <AuthProvider>
            <VoiceSettingsProvider>
                <Router>
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                    </Routes>
                </Router>
            </VoiceSettingsProvider>
        </AuthProvider>
    );
}
