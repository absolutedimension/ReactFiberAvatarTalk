import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';

interface AvatarViewProps {
    className?: string;
    onSessionStarted?: () => void;
    onSessionStopped?: () => void;
    tokenData?: any;
}

export interface AvatarViewHandle {
    speak: (text: string) => Promise<void>;
    stopSpeaking: () => Promise<void>;
    reset: () => Promise<void>;
}

const AvatarView = forwardRef<AvatarViewHandle, AvatarViewProps>(({ className, onSessionStarted, onSessionStopped, tokenData: preFetchedToken }, ref) => {
    const videoRef = useRef<HTMLDivElement>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [showPlaceholder, setShowPlaceholder] = useState(true);
    
    const avatarSynthesizerRef = useRef<SpeechSDK.AvatarSynthesizer | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    
    const speechQueue = useRef<string[]>([]);
    const processingQueue = useRef(false);

    // ... (processQueue and useImperativeHandle remain same) ...

    const processQueue = async () => {
        if (processingQueue.current || speechQueue.current.length === 0 || !avatarSynthesizerRef.current) {
            return;
        }

        processingQueue.current = true;
        const text = speechQueue.current.shift();

        try {
            const ssml = `
            <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='http://www.w3.org/2001/mstts' xml:lang='en-US'>
                <voice name='en-US-AvaMultilingualNeural'>
                    <mstts:leadingsilence-exact value='0'/>
                    ${text}
                </voice>
            </speak>`;
            
            
            await new Promise<void>((resolve, reject) => {
                if (!avatarSynthesizerRef.current) return resolve();
                
                avatarSynthesizerRef.current.speakSsmlAsync(ssml).then(
                    (result) => {
                        if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
                            resolve();
                        } else {
                            reject(result.errorDetails);
                        }
                    },
                    (error) => {
                        reject(error);
                    }
                );
            });

        } catch (error) {
            console.error("Error speaking:", error);
        } finally {
            processingQueue.current = false;
            // Process next item
            processQueue();
        }
    };

    // Expose methods to parent
    useImperativeHandle(ref, () => ({
        speak: async (text: string) => {
            speechQueue.current.push(text);
            processQueue();
        },
        stopSpeaking: async () => {
            speechQueue.current = []; // Clear queue
            if (avatarSynthesizerRef.current) {
                await avatarSynthesizerRef.current.stopSpeakingAsync();
            }
        },
        reset: async () => {
             // Force re-initialization
             if (avatarSynthesizerRef.current) {
                 await avatarSynthesizerRef.current.stopSpeakingAsync();
                 avatarSynthesizerRef.current.close();
                 avatarSynthesizerRef.current = null;
             }
             if (peerConnectionRef.current) {
                 peerConnectionRef.current.close();
                 peerConnectionRef.current = null;
             }
             setIsConnected(false);
             setShowPlaceholder(true);

             // Trigger re-run of useEffect
             window.location.reload(); 
        }
    }));

    useEffect(() => {
        let isActive = true;
        let sessionTimer: NodeJS.Timeout;

        const startSession = async (retryCount = 0) => {
            try {
                if (!isActive) return;
                
                console.log(`Starting avatar session (Attempt ${retryCount + 1})...`);

                // 1. Get Token
                let tokenData = preFetchedToken;
                
                if (!tokenData) {
                    console.log("Fetching avatar token...");
                    const response = await fetch('/api/avatar/token');
                    if (!isActive) return;
                    
                    if (!response.ok) {
                        throw new Error('Failed to get avatar token');
                    }
                    tokenData = await response.json();
                    console.log("Token received:", tokenData);
                } else {
                    console.log("Using pre-fetched token");
                }

                // 2. Create Speech Config
                console.log("Creating SpeechConfig...");
                const speechConfig = SpeechSDK.SpeechConfig.fromAuthorizationToken(
                    tokenData.token,
                    tokenData.region
                );
                speechConfig.speechSynthesisVoiceName = "en-US-AvaMultilingualNeural";

                // 3. Create Avatar Config
                console.log("Creating AvatarConfig...");
                const videoFormat = new SpeechSDK.AvatarVideoFormat();
                const avatarConfig = new SpeechSDK.AvatarConfig("Meg", "business", videoFormat);
                avatarConfig.customized = false;
                avatarConfig.useBuiltInVoice = true;
                avatarConfig.backgroundColor = "#FFFFFFFF"; // White background
                
                // Azure returns PascalCase keys: Urls, Username, Password
                const iceCreds = tokenData.ice_creds;
                const iceUrls = iceCreds?.Urls || iceCreds?.urls || [];
                
                // Create a list of ICE servers including both UDP and TCP options
                const iceServers = [];
                
                if (iceUrls.length > 0) {
                    // Add original URLs (usually UDP)
                    iceServers.push({
                        urls: iceUrls,
                        username: iceCreds.Username || iceCreds.username,
                        credential: iceCreds.Password || iceCreds.password
                    });

                    // Add TCP fallback for each URL
                    const tcpUrls = iceUrls.map((url: string) => {
                        if (url.includes(':3478')) {
                            return url.replace(':3478', ':443?transport=tcp');
                        }
                        return null;
                    }).filter((url: string | null) => url !== null) as string[];

                    if (tcpUrls.length > 0) {
                        iceServers.push({
                            urls: tcpUrls,
                            username: iceCreds.Username || iceCreds.username,
                            credential: iceCreds.Password || iceCreds.password
                        });
                    }
                }

                if (iceServers.length > 0) {
                    avatarConfig.remoteIceServers = iceServers;
                }

                // 4. Create Synthesizer
                console.log("Creating AvatarSynthesizer...");
                const avatarSynthesizer = new SpeechSDK.AvatarSynthesizer(speechConfig, avatarConfig);
                avatarSynthesizerRef.current = avatarSynthesizer;

                // 5. Setup WebRTC
                console.log("Setting up WebRTC with servers:", iceServers);
                
                const pc = new RTCPeerConnection({
                    iceServers: iceServers,
                    iceTransportPolicy: 'all',
                    bundlePolicy: 'max-bundle',
                    rtcpMuxPolicy: 'require'
                });
                peerConnectionRef.current = pc;

                pc.onicecandidate = (event) => {
                    if (event.candidate) {
                        console.log("ICE candidate generated:", event.candidate.protocol, event.candidate.type);
                    } else {
                        console.log("ICE gathering complete");
                    }
                };

                pc.oniceconnectionstatechange = () => {
                    console.log("ICE connection state:", pc.iceConnectionState);
                    if (pc.iceConnectionState === 'connected') {
                        console.log("WebRTC connected!");
                        if (isActive) {
                            setIsConnected(true);
                            onSessionStarted?.();
                        }
                    }
                    if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') {
                        if (isActive) {
                            console.warn("ICE connection failed or disconnected");
                            if (pc.iceConnectionState === 'failed') {
                                // Retry if failed and we haven't retried too many times
                                if (retryCount < 2) {
                                    console.log("Retrying connection...");
                                    // Clean up and retry
                                    avatarSynthesizer.close();
                                    pc.close();
                                    startSession(retryCount + 1);
                                } else {
                                    setIsConnected(false);
                                    onSessionStopped?.();
                                }
                            }
                        }
                    }
                };

                pc.ontrack = (event) => {
                    console.log("Track received:", event.track.kind);
                    
                    if (event.track.kind === 'audio') {
                        const remoteAudio = document.createElement('audio');
                        remoteAudio.srcObject = event.streams[0];
                        remoteAudio.autoplay = true;
                        remoteAudio.controls = false;
                        
                        remoteAudio.onloadeddata = () => {
                            console.log("Audio loaded, playing...");
                            remoteAudio.play().catch(e => console.error("Audio play failed", e));
                        };
                        
                        if (videoRef.current) {
                            videoRef.current.appendChild(remoteAudio);
                        }
                    }

                    if (event.track.kind === 'video' && videoRef.current) {
                        const remoteVideo = document.createElement('video');
                        remoteVideo.srcObject = event.streams[0];
                        remoteVideo.autoplay = true;
                        remoteVideo.playsInline = true;
                        remoteVideo.style.width = '100%';
                        remoteVideo.style.height = '100%';
                        remoteVideo.style.objectFit = 'cover';
                        
                        remoteVideo.onloadeddata = () => {
                            console.log("Video loaded, playing...");
                            remoteVideo.play().catch(e => console.error("Video play failed", e));
                            // Hide placeholder when video starts playing
                            setShowPlaceholder(false);
                        };
                        
                        const existingVideo = videoRef.current.querySelector('video');
                        if (existingVideo) {
                            existingVideo.remove();
                        }
                        
                        videoRef.current.appendChild(remoteVideo);
                    }
                };

                pc.addTransceiver('video', { direction: 'sendrecv' });
                pc.addTransceiver('audio', { direction: 'sendrecv' });

                // 6. Start Avatar
                console.log("Starting Avatar Async...");
                if (!isActive) return;

                const result = await avatarSynthesizer.startAvatarAsync(pc);
                
                if (!isActive) {
                    console.log("Session started but component unmounted, closing...");
                    avatarSynthesizer.close();
                    return;
                }

                if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
                    console.log("Avatar started successfully. Result ID:", result.resultId);
                } else {
                    console.error("Avatar failed to start", result);
                    if (retryCount < 2) {
                        console.log("Retrying startAvatarAsync...");
                        startSession(retryCount + 1);
                    } else {
                        onSessionStopped?.();
                    }
                }

            } catch (err) {
                if (!isActive) return;
                console.error("Failed to start avatar session", err);
                if (retryCount < 2) {
                     console.log("Retrying after error...");
                     startSession(retryCount + 1);
                } else {
                    onSessionStopped?.();
                }
            }
        };
        
        // Debounce the start to avoid double-initialization in React StrictMode
        sessionTimer = setTimeout(() => {
            startSession();
        }, 500);

        return () => {
            isActive = false;
            clearTimeout(sessionTimer);
            if (avatarSynthesizerRef.current) {
                console.log("Closing avatar synthesizer...");
                avatarSynthesizerRef.current.close();
                avatarSynthesizerRef.current = null;
            }
            if (peerConnectionRef.current) {
                console.log("Closing peer connection...");
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }
        };
    }, [preFetchedToken]);

    return (
        <div className={`relative bg-black/5 rounded-2xl overflow-hidden ${className}`}>
            <div ref={videoRef} className="w-full h-full flex items-center justify-center">
                {/* Video will be mounted here */}
            </div>
            
            {/* Placeholder Image - Shows instantly while video loads */}
            {showPlaceholder && (
                <div className="absolute inset-0 z-10 bg-white flex items-center justify-center transition-opacity duration-500">
                     {/* Using the uploaded image as a placeholder reference, but in prod we'd use a static asset.
                         For now, we'll use a generic avatar placeholder or the logo if no image is available.
                         Or better, we can use the logo as a placeholder.
                     */}
                     <div className="flex flex-col items-center gap-4">
                        <img src="/logo/logo-noback.png" alt="HearMeNow" className="h-16 w-auto opacity-50 animate-pulse" />
                        <p className="text-brand-grey400 text-sm font-medium">Connecting to Avatar...</p>
                     </div>
                </div>
            )}

            {!isConnected && !showPlaceholder && (
                <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
                    <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
        </div>
    );
});

AvatarView.displayName = 'AvatarView';

export default AvatarView;
