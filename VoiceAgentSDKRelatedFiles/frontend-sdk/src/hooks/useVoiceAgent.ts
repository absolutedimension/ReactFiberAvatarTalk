import { useState, useCallback } from 'react';
import { ConnectionState } from 'livekit-client';
import { useConnectionState, useVoiceAssistant } from '@livekit/components-react';

export interface UseVoiceAgentOptions {
    tokenEndpoint: string;
    defaultMode?: string;
    onConnect?: () => void;
    onDisconnect?: () => void;
    onError?: (error: Error) => void;
}

export function useVoiceAgent({
    tokenEndpoint,
    defaultMode = 'normal',
    onConnect,
    onDisconnect,
    onError
}: UseVoiceAgentOptions) {
    const [token, setToken] = useState<string>("");
    const [url, setUrl] = useState<string>("");
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const connect = useCallback(async (userId?: string, mode?: string) => {
        setIsConnecting(true);
        setError(null);
        try {
            const targetMode = mode || defaultMode;
            const targetUserId = userId || "guest_" + Math.random().toString(36).substring(7);

            const response = await fetch(`${tokenEndpoint}?user_id=${targetUserId}&mode=${targetMode}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });

            if (!response.ok) throw new Error("Failed to fetch connection token");

            const data = await response.json();
            setToken(data.token);
            setUrl(data.url);
            onConnect?.();
        } catch (e: any) {
            setError(e);
            onError?.(e);
        } finally {
            setIsConnecting(false);
        }
    }, [tokenEndpoint, defaultMode, onConnect, onError]);

    const disconnect = useCallback(() => {
        setToken("");
        setUrl("");
        onDisconnect?.();
    }, [onDisconnect]);

    return {
        connect,
        disconnect,
        isConnecting,
        error,
        token,
        url,
        isAuthenticated: !!token && !!url
    };
}
