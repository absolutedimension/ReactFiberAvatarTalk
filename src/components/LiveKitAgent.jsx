
import React, { useEffect, useState, useRef } from 'react';
import {
    LiveKitRoom,
    useTracks,
    useToken,
    useRoomContext,
    ControlBar,
    TrackLoop,
    AudioTrack,
    RoomAudioRenderer,
} from '@livekit/components-react';
import { Room, RoomEvent, Track } from 'livekit-client';
import NewAvatarCanvas from '../NewAvatarCanvas';

const serverUrl = import.meta.env.VITE_LIVEKIT_URL || "wss://your-livekit-url"; // Fallback or env

function AgentContent({ onBlendshapes }) {
    const room = useRoomContext();

    // Listen for data packets (blendshapes)
    useEffect(() => {
        if (!room) return;

        const onData = (payload, participant, kind) => {
            const str = new TextDecoder().decode(payload);
            try {
                const json = JSON.parse(str);
                if (json.type === 'blendshapes') {
                    console.log("LIVEKIT: RX Blendshapes", json.data); // User requested proof
                    onBlendshapes(json.data);
                }
            } catch (e) {
                console.error("Failed to parse data packet", e);
            }
        };

        room.on(RoomEvent.DataReceived, onData);
        return () => {
            room.off(RoomEvent.DataReceived, onData);
        };
    }, [room, onBlendshapes]);

    // Render Audio
    const tracks = useTracks([Track.Source.Microphone, Track.Source.Unknown]); // Listen to agent

    return (
        <div style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0 }}>
            {/* Render all audio tracks in the room */}
            {tracks.filter(t => t.kind === Track.Kind.Audio).map(trackRef => (
                <AudioTrack key={trackRef.publication.trackSid} trackRef={trackRef} />
            ))}
        </div>
    );
}

export default function LiveKitAgent({ token, onDisconnect }) {
    const [blendshapes, setBlendshapes] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [connectionError, setConnectionError] = useState(null);

    // Detect speaking based on blendshapes magnitude or just raw data presence
    useEffect(() => {
        if (blendshapes) {
            setIsSpeaking(true);
            const t = setTimeout(() => setIsSpeaking(false), 200);
            return () => clearTimeout(t);
        }
    }, [blendshapes]);

    const handleDisconnect = (reason) => {
        console.warn("LiveKit Disconnected:", reason);
        setConnectionError("Disconnected from Agent. Check backend terminal.");
        // Do NOT call onDisconnect() immediately to prevent flash/loop
    };

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>

            {/* The AVATAR - Match Props from AvatarInterface for seamless transition */}
            <NewAvatarCanvas
                poseData={null}
                visemeMap={null}
                manualMode={true}
                isSpeaking={isSpeaking}
                blendshapes={blendshapes}
                modelUrl={'/new_head.glb'}
                cameraPosition={[0.20, -0.10, 1.20]} // MATCHED
                cameraRotation={[0, 0, 0]}
                fov={50}
                sentiment={'NEUTRAL'}
            />

            <LiveKitRoom
                serverUrl={serverUrl}
                token={token}
                connect={true}
                onDisconnected={handleDisconnect}
                onError={(err) => setConnectionError(err.message)}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            >
                <AgentContent onBlendshapes={setBlendshapes} />
                <RoomAudioRenderer />
            </LiveKitRoom>

            {/* Status / Error Overlay */}
            <div style={{ position: 'absolute', top: 20, right: 20, textAlign: 'right', pointerEvents: 'auto' }}>
                {connectionError ? (
                    <div style={{ background: 'rgba(255, 0, 0, 0.8)', padding: 15, borderRadius: 8, color: 'white' }}>
                        <strong>Connection Lost</strong><br />
                        <span style={{ fontSize: 12 }}>{connectionError}</span>
                        <br />
                        <button
                            onClick={onDisconnect}
                            style={{ marginTop: 10, background: 'white', color: 'red', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: 4 }}
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <div style={{ background: 'rgba(0,0,0,0.5)', color: 'white', padding: 10, borderRadius: 8 }}>
                        <div style={{ display: 'inline-block', width: 8, height: 8, background: '#0f0', borderRadius: '50%', marginRight: 5 }}></div>
                        Live Agent Active
                    </div>
                )}
            </div>
        </div>
    );
}
