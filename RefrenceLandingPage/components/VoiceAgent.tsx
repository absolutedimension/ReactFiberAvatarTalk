import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, MicOff, Send, Paperclip, User, Loader2 } from "lucide-react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import GroundingFileView from "@/components/ui/grounding-file-view";
import StatusMessage from "@/components/ui/status-message";

import { GroundingFile } from "@/types";
import { NGOCard, NGOData } from "./NGOCard";
import AvatarView, { AvatarViewHandle } from "./AvatarView";

import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  BarVisualizer,
  useRoomContext,
  useChat,
} from "@livekit/components-react";
import { RoomEvent } from "livekit-client";
import "@livekit/components-styles";

// Use environment variable or fallback to the one provided in chat
const LIVEKIT_URL = "wss://hearmenow-9840ngsp.livekit.cloud";

interface VoiceAgentProps {
    className?: string;
}

type AgentMode = 'voice' | 'avatar';

export function VoiceAgent({ className }: VoiceAgentProps) {
    const [token, setToken] = useState<string>("");
    const [mode, setMode] = useState<AgentMode>('voice');

    useEffect(() => {
        const fetchToken = async () => {
            try {
                const uniqueId = "user-" + Math.random().toString(36).substring(7);
                const response = await fetch(`/api/token?name=${uniqueId}&room=default-room`);
                const data = await response.json();
                setToken(data.token);
            } catch (error) {
                console.error("Failed to fetch token:", error);
            }
        };
        fetchToken();
    }, []);

    if (!token) {
        return (
            <div className={`flex items-center justify-center h-full ${className}`}>
                <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
            </div>
        );
    }

    return (
        <LiveKitRoom
            token={token}
            serverUrl={LIVEKIT_URL}
            connect={true}
            audio={true}
            video={false}
            className={`flex flex-col h-full bg-transparent overflow-hidden ${className}`}
        >
            <SimpleVoiceAssistant mode={mode} setMode={setMode} />
            <RoomAudioRenderer />
        </LiveKitRoom>
    );
}

function SimpleVoiceAssistant({ mode, setMode }: { mode: AgentMode, setMode: (m: AgentMode) => void }) {
    const { state, audioTrack } = useVoiceAssistant();
    const { chatMessages, send: sendChatMessage } = useChat();
    const room = useRoomContext();
    
    const [inputValue, setInputValue] = useState("");
    const [ngoCards, setNgoCards] = useState<NGOData[]>([]);
    const [groundingFiles, setGroundingFiles] = useState<GroundingFile[]>([]);
    const [selectedFile, setSelectedFile] = useState<GroundingFile | null>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const avatarViewRef = useRef<AvatarViewHandle>(null);
    const sentenceBuffer = useRef("");
    const lastProcessedMessageId = useRef<string | null>(null);
    const lastProcessedTextLength = useRef(0);

    const [avatarToken, setAvatarToken] = useState<any>(null);

    // Pre-fetch avatar token
    useEffect(() => {
        const fetchToken = async () => {
            try {
                const response = await fetch('/api/avatar/token');
                if (response.ok) {
                    const data = await response.json();
                    setAvatarToken(data);
                }
            } catch (error) {
                console.error("Failed to pre-fetch avatar token:", error);
            }
        };
        fetchToken();
    }, []);

    // Scroll to bottom
    useEffect(() => {
        if (mode === 'voice') {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }, [chatMessages, mode, ngoCards]);

    // Resume AudioContext on user interaction
    useEffect(() => {
        const resumeAudio = async () => {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }
        };

        const handleInteraction = () => {
            resumeAudio();
            // Also try to resume any AudioElements
            document.querySelectorAll('audio').forEach(el => el.play().catch(() => {}));
        };

        window.addEventListener('click', handleInteraction);
        window.addEventListener('touchstart', handleInteraction);
        
        return () => {
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('touchstart', handleInteraction);
        };
    }, []);

    // Handle Data Messages (NGO Cards & Grounding)
    useEffect(() => {
        const handleData = (payload: Uint8Array) => {
            try {
                const str = new TextDecoder().decode(payload);
                const data = JSON.parse(str);
                
                // Check if it's a tool result structure we expect
                if (data.client_data) {
                    if (Array.isArray(data.client_data)) {
                        // Assume it's NGO cards
                        setNgoCards(data.client_data);
                    } else if (data.client_data.sources) {
                        // Assume it's grounding
                        const files: GroundingFile[] = data.client_data.sources.map((x: any) => ({
                            id: x.chunk_id,
                            name: x.title,
                            content: x.chunk
                        }));
                        setGroundingFiles(prev => [...prev, ...files]);
                    }
                }
            } catch (e) {
                // Ignore non-JSON data
            }
        };

        room.on(RoomEvent.DataReceived, handleData);
        return () => {
            room.off(RoomEvent.DataReceived, handleData);
        };
    }, [room]);

    // Handle Avatar Speech from Chat Messages
    useEffect(() => {
        if (mode !== 'avatar' || !avatarViewRef.current) return;

        const lastMsg = chatMessages[chatMessages.length - 1];
        if (!lastMsg || lastMsg.from?.identity === room.localParticipant.identity) return;

        // If it's a new message, reset length tracker
        if (lastMsg.id !== lastProcessedMessageId.current) {
            lastProcessedMessageId.current = lastMsg.id;
            lastProcessedTextLength.current = 0;
            sentenceBuffer.current = "";
        }

        const newText = lastMsg.message.substring(lastProcessedTextLength.current);
        if (!newText) return;

        lastProcessedTextLength.current = lastMsg.message.length;
        sentenceBuffer.current += newText;

        // Check for sentence completion
        const sentenceMatch = sentenceBuffer.current.match(/([.?!])\s+/);
        if (sentenceMatch && sentenceMatch.index !== undefined) {
            const splitIndex = sentenceMatch.index + sentenceMatch[0].length;
            const completeSentence = sentenceBuffer.current.substring(0, splitIndex);
            const remaining = sentenceBuffer.current.substring(splitIndex);

            if (completeSentence.trim()) {
                avatarViewRef.current.speak(completeSentence);
            }
            sentenceBuffer.current = remaining;
        }

    }, [chatMessages, mode]);

    const handleSendMessage = () => {
        if (!inputValue.trim()) return;
        sendChatMessage(inputValue);
        setInputValue("");
        setNgoCards([]); // Clear cards on new query
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const isRecording = state === "listening";

    return (
        <>
            {/* Header Section */}
            <div className="flex flex-col items-center gap-3 w-full pt-6 pb-2 z-20 shrink-0">
                <div className="text-center animate-in fade-in slide-in-from-top-4 duration-700">
                    <p className="text-xs font-medium text-brand-dark/70 bg-white/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 shadow-sm flex items-center gap-2">
                        <span className="text-base">🌍</span> 
                        <span>Speak in any language • LiveKit Connected</span>
                    </p>
                </div>

                <div className="bg-gray-100/50 backdrop-blur-md rounded-full p-1 border border-white/20 shadow-inner">
                    <div className="flex items-center relative">
                        <div 
                            className={`absolute inset-y-1 rounded-full bg-white shadow-sm transition-all duration-300 ease-out ${
                                mode === 'voice' ? 'left-1 w-[calc(50%-4px)]' : 'left-[calc(50%)] w-[calc(50%-4px)]'
                            }`}
                        />
                        <button
                            onClick={() => setMode('voice')}
                            className={`relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-colors duration-300 ${
                                mode === 'voice' ? 'text-brand-primary' : 'text-brand-dark/60 hover:text-brand-dark'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <Mic className="w-4 h-4" />
                                <span>Voice Only</span>
                            </div>
                        </button>
                        <button
                            onClick={() => setMode('avatar')}
                            className={`relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-colors duration-300 ${
                                mode === 'avatar' ? 'text-brand-primary' : 'text-brand-dark/60 hover:text-brand-dark'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4" />
                                <span>Avatar</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="relative w-full flex-1 flex flex-col overflow-hidden min-h-0 rounded-t-3xl bg-white/5 border-t border-white/10">
                
                {/* Avatar View */}
                {mode === 'avatar' && (
                    <div className="absolute inset-0 z-0 flex items-center justify-center bg-gradient-to-b from-sky-100/50 via-sky-50/30 to-white/80">
                        <AvatarView 
                            ref={avatarViewRef} 
                            className={`w-full h-full object-cover ${isRecording ? 'listening' : ''}`}
                            tokenData={avatarToken}
                        />
                    </div>
                )}

                {/* Chat Overlay */}
                <div className={`absolute inset-0 z-10 overflow-y-auto p-4 space-y-4 scrollbar-hide pb-24 ${mode === 'avatar' ? 'bg-transparent' : ''}`}>
                    {mode === 'voice' && (
                        <>
                            {chatMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-100 transition-all duration-500">
                                     <img src="/logo/logo-noback.png" alt="HearMeNow" className="h-10 w-auto mb-1 drop-shadow-sm" />
                                     <div className="space-y-1">
                                        <h3 className="text-xl font-display font-medium text-brand-dark tracking-tight">
                                            Ask me anything
                                        </h3>
                                     </div>
                                     {/* Visualizer */}
                                     <div className="h-16 flex items-center justify-center">
                                         <BarVisualizer
                                            state={state}
                                            barCount={5}
                                            trackRef={audioTrack}
                                            className="flex gap-1 h-full"
                                            style={{ height: '40px' }}
                                         />
                                     </div>
                                </div>
                            ) : (
                                <>
                                    {chatMessages.map((msg) => (
                                        <div key={msg.id} className={`flex ${msg.from?.identity !== room.localParticipant.identity ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                            <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm shadow-sm ${
                                                msg.from?.identity === room.localParticipant.identity
                                                    ? 'bg-brand-primary text-white rounded-br-none' 
                                                    : 'bg-white/80 backdrop-blur-md text-brand-dark rounded-bl-none border border-white/40 shadow-sm'
                                            }`}>
                                                {msg.message}
                                            </div>
                                        </div>
                                    ))}
                                </>
                            )}
                        </>
                    )}
                    
                    {/* NGO Cards */}
                    {mode === 'voice' && ngoCards.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {ngoCards.map((ngo) => (
                                <NGOCard key={ngo.id} ngo={ngo} />
                            ))}
                        </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                </div>

                {/* Bottom Input Area */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white/90 via-white/50 to-transparent z-20 pb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="max-w-3xl mx-auto flex items-center gap-3">
                        {mode === 'avatar' && (
                            <button
                                onClick={() => avatarViewRef.current?.reset()}
                                className="p-3 rounded-full bg-white/60 backdrop-blur-md border border-white/40 text-brand-grey500 hover:text-brand-primary hover:bg-white transition-all shadow-sm hover:shadow-md"
                                title="Reset Avatar Session"
                            >
                                <ArrowPathIcon className="h-5 w-5" />
                            </button>
                        )}

                        <div className="flex-1 relative group">
                            <div className="absolute inset-0 bg-white/40 backdrop-blur-xl rounded-full border border-white/40 shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:bg-white/60"></div>
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={isRecording ? "Listening..." : "Ask me anything..."}
                                className="relative w-full pl-5 pr-12 py-4 bg-transparent border-none focus:ring-0 text-brand-dark placeholder:text-brand-dark/40 rounded-full"
                                disabled={isRecording}
                            />
                            <button
                                onClick={handleSendMessage}
                                disabled={!inputValue.trim() || isRecording}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-brand-primary text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-secondary transition-all shadow-sm hover:scale-105 z-10"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                        </div>
                        
                        <MicButton />
                    </div>
                </div>
                
                <div className="h-6 mt-2 flex items-center justify-center">
                    <StatusMessage isRecording={isRecording} />
                </div>
            </div>

            {/* Grounding Files */}
             {groundingFiles.length > 0 && (
                <div className="absolute top-20 right-4 z-20">
                    <Button 
                        size="sm" 
                        variant="outline" 
                        className="bg-white/90 backdrop-blur shadow-sm text-xs gap-2 border-white/40 hover:bg-white"
                        onClick={() => setSelectedFile(groundingFiles[groundingFiles.length - 1])}
                    >
                        <Paperclip className="h-3 w-3" />
                        {groundingFiles.length} References
                    </Button>
                </div>
            )}

            <GroundingFileView groundingFile={selectedFile} onClosed={() => setSelectedFile(null)} />
        </>
    );
}

function MicButton() {
    const room = useRoomContext();
    const [isMicOn, setIsMicOn] = useState(false);

    const toggleMic = useCallback(async () => {
        const newState = !isMicOn;
        await room.localParticipant.setMicrophoneEnabled(newState);
        setIsMicOn(newState);
    }, [isMicOn, room]);

    // Sync with room state
    useEffect(() => {
        setIsMicOn(room.localParticipant.isMicrophoneEnabled);
    }, [room.localParticipant.isMicrophoneEnabled]);

    return (
        <div className="relative group">
            <button
                onClick={toggleMic}
                className={`p-4 rounded-full transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 ${
                    isMicOn
                        ? 'bg-red-50 text-red-500 border border-red-100 animate-pulse'
                        : 'bg-white/60 backdrop-blur-md text-brand-primary border border-white/40 hover:bg-white'
                }`}
            >
                {isMicOn ? (
                    <MicOff className="h-6 w-6" />
                ) : (
                    <Mic className="h-6 w-6" />
                )}
            </button>
        </div>
    );
}
