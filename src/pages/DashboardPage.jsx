import React from 'react';
import { useAuth } from '../context/AuthContext';
import AvatarInterface from '../AvatarInterface'; // Replaced VoiceAgent
import { NavigationBar } from '../components/NavigationBar';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const account = user;

    if (!user) {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <NavigationBar
                navigation={[]}
                onCTA={() => { }}
                isAuthenticated={true}
                user={user}
                onSignOut={() => {
                    signOut();
                    // After sign-out, go back to the landing page
                    navigate("/");
                }}
            />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Welcome, {account?.name}</h1>
                    <p className="text-gray-600">This is your protected dashboard.</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-xl font-semibold mb-4">Voice Agent</h2>
                    <div className="h-[600px] relative rounded-lg overflow-hidden bg-gray-100">
                        {/* REPLACED VoiceAgent with AvatarInterface */}
                        <AvatarInterface />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DashboardPage;
