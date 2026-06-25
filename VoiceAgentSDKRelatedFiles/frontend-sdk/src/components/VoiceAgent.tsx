import React, { useState } from "react";
import { LiveKitRoom, RoomAudioRenderer, useVoiceAssistant, useLocalParticipant, useConnectionState, useRoomContext } from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import { Mic, MicOff, Play, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useVoiceAgent } from "../hooks/useVoiceAgent";
import "@livekit/components-styles";

export interface VoiceAgentProps {
    tokenEndpoint: string;
    className?: string;
    mode?: string;
    title?: string;
    subtitle?: string;
    theme?: "light" | "dark";
}

export function VoiceAgent({
    tokenEndpoint,
    className,
    mode = "normal",
    title = "Voice AI Agent",
    subtitle = "Interactive Voice Assistant",
    theme = "light"
}: VoiceAgentProps) {
    const { connect, disconnect, isConnecting, error, token, url, isAuthenticated } = useVoiceAgent({
        tokenEndpoint,
        defaultMode: mode
    });

    if (error) {
        return (
            <div className="flex items-center justify-center p-8 bg-red-50 rounded-xl border border-red-100 text-red-600">
                <p>Error: {error.message}</p>
            </div>
        );
    }

    return (
        <div className={`relative flex flex-col h-[600px] w-full max-w-md mx-auto overflow-hidden rounded-[2rem] bg-white/40 shadow-2xl border border-white/50 backdrop-blur-2xl ring-1 ring-white/60 transition-all font-sans ${className}`}>
            {/* Background Effects */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

            <AnimatePresence mode="wait">
                {!isAuthenticated ? (
                    <IntroScreen
                        title={title}
                        subtitle={subtitle}
                        onStart={() => connect()}
                        isLoading={isConnecting}
                    />
                ) : (
                    <LiveKitRoom
                        token={token}
                        serverUrl={url}
                        connect={true}
                        audio={true}
                        video={false}
                        className="flex flex-col h-full w-full bg-transparent"
                        onDisconnected={disconnect}
                    >
                        <ActiveSession onEnd={disconnect} title={title} />
                        <RoomAudioRenderer />
                    </LiveKitRoom>
                )}
            </AnimatePresence>
        </div>
    );
}

function IntroScreen({ title, subtitle, onStart, isLoading }: any) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center"
        >
            <div className="space-y-4 mb-8">
                <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{subtitle}</p>
            </div>

            <button
                onClick={onStart}
                disabled={isLoading}
                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gray-900 hover:bg-black text-white rounded-full transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Connecting...</span>
                    </>
                ) : (
                    <>
                        <Play className="w-5 h-5 fill-current" />
                        <span className="font-bold">Start Talking</span>
                    </>
                )}
            </button>
        </motion.div>
    );
}

function ActiveSession({ onEnd, title }: { onEnd: () => void, title: string }) {
    const { state } = useVoiceAssistant();
    const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();
    const room = useRoomContext();
    const isConnected = useConnectionState() === ConnectionState.Connected;

    const isListening = state === 'listening';
    const isSpeaking = state === 'speaking';
    const isThinking = state === 'thinking';

    return (
        <div className="flex flex-col h-full w-full bg-white/30 backdrop-blur-sm relative rounded-[2rem] overflow-hidden">
            {/* Header */}
            <header className="flex-none px-6 py-4 flex items-center justify-between border-b border-white/20 bg-white/20 backdrop-blur-md z-10">
                <div className="flex items-center gap-3">
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`} />
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-700">{title}</span>
                </div>
                <button onClick={() => { room?.disconnect(); onEnd(); }} className="p-2 hover:bg-red-50 hover:text-red-600 rounded-full transition-colors">
                    <X className="w-4 h-4" />
                </button>
            </header>

            {/* Visualizer Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-8">
                <div className="relative w-48 h-48 flex items-center justify-center">
                    {/* Simple Animated Orb based on state */}
                    <motion.div
                        className={`w-32 h-32 rounded-full flex items-center justify-center transition-colors duration-500
                    ${isSpeaking ? 'bg-purple-100 shadow-[0_0_40px_rgba(168,85,247,0.4)]' :
                                isListening ? 'bg-blue-100 shadow-[0_0_40px_rgba(59,130,246,0.4)]' :
                                    'bg-gray-100'}`}
                        animate={isSpeaking ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    >
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center
                    ${isSpeaking ? 'bg-purple-500 text-white' :
                                isListening ? 'bg-blue-500 text-white' :
                                    'bg-gray-800 text-white'}`}>
                            {isSpeaking ? (
                                <div className="flex gap-1">
                                    {[1, 2, 3].map(i => <motion.div key={i} className="w-1 bg-white rounded-full" animate={{ height: [10, 20, 10] }} transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }} />)}
                                </div>
                            ) : <Mic className="w-8 h-8" />}
                        </div>
                    </motion.div>
                </div>

                <p className="text-center font-medium text-gray-600 h-6">
                    {isListening ? "Listening..." : isThinking ? "Thinking..." : isSpeaking ? "Speaking..." : "Ready"}
                </p>
            </div>

            {/* Controls */}
            <div className="flex-none p-6 pt-2 bg-white/40 backdrop-blur-xl border-t border-white/30 flex items-center justify-center gap-6">
                <button
                    onClick={() => localParticipant?.setMicrophoneEnabled(!isMicrophoneEnabled)}
                    className={`p-4 rounded-full transition-all shadow-lg ${!isMicrophoneEnabled ? 'bg-red-500 text-white' : 'bg-gray-900 text-white'}`}
                >
                    {isMicrophoneEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                </button>
            </div>
        </div>
    );
}
