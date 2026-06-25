import React, { useEffect, useState, useRef } from 'react'
import AvatarCanvas from './AvatarCanvas'
import NewAvatarCanvas, { DEFAULT_VISEME_MAP } from './NewAvatarCanvas'
import TalkingHeadCanvas from './TalkingHeadCanvas'
import { getDefaultBlendShapes } from './ARKitMapping'
import { getArkitBlendShapesForViseme } from './VisemeToARKit'
import PoseControls from './PoseControls'
import PhonemeEditor from './PhonemeEditor'
import { initDb, loadAllRows, computeSimilaritySearch } from './sqliteClient'
import { askGemini, askLocalGemini } from './geminiClient'
import { startRecognition, cancelSpeech } from './audioManager'
import { speak } from './utils/ttsEngine'
import { predictVisemes } from './lipSync'
import { useVoiceSettings } from './context/VoiceSettingsContext'
import { AZURE_VISEME_MAP } from './utils/azureVisemeMap'
import LiveKitAgent from './components/LiveKitAgent'

class ModelErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Avatar Model failed to load:", error, errorInfo);
        if (this.props.onError) {
            this.props.onError();
        }
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback || null;
        }
        return this.props.children;
    }
}

export default function AvatarInterface() {
    const { useOnlineTTS, setUseOnlineTTS, ttsProvider, setTtsProvider } = useVoiceSettings();
    const [dbReady, setDbReady] = useState(false)
    const [rows, setRows] = useState([])
    const [isListening, setIsListening] = useState(false)
    const [conversation, setConversation] = useState([])
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [currentViseme, setCurrentViseme] = useState(null)
    const [liveToken, setLiveToken] = useState(null); // Auto-connect OLD removed
    const currentVisemeRef = useRef(null); // Use Ref for high-frequency updates

    // Animation loop for visemes (plays a sequence for a single word) - OFFLINE ONLY
    const playVisemes = (wordVisemes) => {
        const startTime = Date.now();
        if (visemeTimerRef.current) cancelAnimationFrame(visemeTimerRef.current);

        const tick = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const totalDuration = wordVisemes.reduce((acc, v) => acc + v.duration, 0);

            if (elapsed > totalDuration) return;

            let currentStart = 0;
            const current = wordVisemes.find(v => {
                const end = currentStart + v.duration;
                const isMatch = elapsed >= currentStart && elapsed < end;
                currentStart = end;
                return isMatch;
            });

            if (current) {
                setCurrentViseme(current.viseme); // Keep state for offline
                currentVisemeRef.current = current.viseme; // Update ref
            }

            visemeTimerRef.current = requestAnimationFrame(tick);
        };
        tick();
    }


    const [language, setLanguage] = useState('English')
    const [useLocalModel, setUseLocalModel] = useState(false); // Local Gemini Toggle
    const [sentiment, setSentiment] = useState('NEUTRAL'); // HAPPY, SAD, ANGRY, SURPRISED, NEUTRAL

    // Model Selection State (Default to 'female', fallback to 'classic')
    const [activeModel, setActiveModel] = useState('female'); // 'female' or 'classic'

    // Lip Sync Tuning State
    const [visemeMap, setVisemeMap] = useState(DEFAULT_VISEME_MAP)
    const [availableMorphs, setAvailableMorphs] = useState([])
    const [testViseme, setTestViseme] = useState(null)

    // Talking Head State (ARKit)
    const [blendShapes, setBlendShapes] = useState(getDefaultBlendShapes())

    const recognitionRef = useRef(null)
    const visemeTimerRef = useRef(null)
    // Ref to track which word's visemes to play next during speech
    const wordIndexRef = useRef(0)


    const LANGUAGES = {
        'English': 'en-US',
        'Hindi': 'hi-IN',
        'Spanish': 'es-ES',
        'French': 'fr-FR',
        'German': 'de-DE',
        'Japanese': 'ja-JP'
    }

    // Pose Control State
    const [manualMode, setManualMode] = useState(false)
    const [manualPose, setManualPose] = useState({
        rArmX: 0.8, rArmZ: -0.3, rForeArmZ: -1.5, rHandZ: -0.2,
        lArmX: 0.8, lArmZ: 0.3, lForeArmZ: 1.5, lHandZ: 0.2,
        neckX: -0.85, neckY: 0,
        blinkIntensity: 0, smileIntensity: 0
    })

    useEffect(() => {
        (async () => {
            try {
                await initDb('/ngo_database.sqlite')
                const r = await loadAllRows()
                setRows(r)
                setDbReady(true)
                console.log('DB rows loaded', r.length)
            } catch (e) {
                console.error("Failed to load DB", e)
            }
        })()
    }, [])



    async function onUserText(text) {
        // 1. Retrieval
        const top = computeSimilaritySearch(text, rows, 3)
        const context = top.map(t => `- ${t.text} `).join('\n')

        // 2. Prompt (Handled inside askGemini now with system instruction)
        // We just pass the user query + context if needed, but for now let's keep it simple
        // and rely on the updated askGemini to handle the language instruction.

        const prompt = `Context: \n${context} \n\nUser: ${text} `;

        setConversation(prev => [...prev, { role: 'user', text }, { role: 'assistant', text: '...' }])

        // 3. Gemini Call (Cloud or Local)
        let answer;
        if (useLocalModel) {
            answer = await askLocalGemini(text); // Local model might not support system prompts yet
        } else {
            answer = await askGemini(prompt, language);
        }

        setConversation(prev => {
            const newConv = [...prev];
            newConv[newConv.length - 1].text = answer;
            return newConv;
        });

        // 4. Speak & Animate
        // If Online (Azure), we use real-time viseme events.
        // If Offline, we use local prediction + boundary events.

        // 4. Speak & Animate
        // Hybrid Approach: Use local prediction for Visemes (shapes),
        // but use Azure/Browser events for Timing.

        const prediction = predictVisemes(answer, language);
        const wordList = prediction.words;
        // Reset word index for new utterance
        wordIndexRef.current = 0;

        const langCode = LANGUAGES[language];
        let firstBoundaryEvent = true;

        speak(answer, {
            useOnline: useOnlineTTS,
            language: langCode,
            onStart: () => {
                setIsSpeaking(true);
            },
            onEnd: () => {
                setIsSpeaking(false);
                if (visemeTimerRef.current) cancelAnimationFrame(visemeTimerRef.current);
                setCurrentViseme(null);
            },
            onViseme: (visemeId) => {
                // Optional: Log Azure Visemes for debug, but don't drive animation
                // const visemeKey = AZURE_VISEME_MAP[visemeId];
                // console.log("Azure Viseme (Ignored):", visemeId, visemeKey);
            },
            onBoundary: (event) => {
                // Unified Boundary Handling
                // event.charIndex comes from both Azure and Offline engines
                console.log("Boundary Event:", event.charIndex);

                if (firstBoundaryEvent) {
                    console.log("Word List for current speech:", wordList);
                    firstBoundaryEvent = false;
                }

                const wordData = wordList.find(w => Math.abs(w.startCharIndex - event.charIndex) <= 2); // Increased tolerance

                if (wordData) {
                    console.log("Playing Visemes for word:", wordData.word);
                    playVisemes(wordData.visemes);
                } else {
                    console.warn("No matching word found for index:", event.charIndex);
                }
            }
        });
    }

    async function onStartListening() {
        if (isListening) {
            recognitionRef.current?.stop()
            setIsListening(false)
            return
        }

        cancelSpeech(); // Stop speaking if user interrupts

        try {
            const langCode = LANGUAGES[language];
            const recognizer = await startRecognition(async (text) => {
                setIsListening(false); // Stop listening after one sentence (turn-based)
                await onUserText(text);
            }, (interim) => {
                // Optional: show interim text
            }, langCode);
            recognitionRef.current = recognizer
            setIsListening(true)
        } catch (e) {
            alert("Microphone access denied or not supported.")
        }
    }

    // Handle ARKit Slider Change
    const handleBlendShapeChange = (key, value) => {
        setBlendShapes(prev => ({
            ...prev,
            [key]: parseFloat(value)
        }))
    }

    // Handle testing a viseme from the editor
    const handleTestViseme = (viseme) => {
        console.log(`App: handleTestViseme called with '${viseme}'`);
        setTestViseme(viseme)
        setTimeout(() => setTestViseme(null), 500) // Reset after 0.5s
    }

    // Override currentViseme if testing
    const effectiveViseme = testViseme || currentViseme
    const effectiveIsSpeaking = isSpeaking || !!testViseme

    // Drive ARKit from Visemes
    useEffect(() => {
        // console.log(`App: useEffect triggered. Tab=${activeModel}, Viseme=${effectiveViseme}`);
        if (activeModel === 'talking' && effectiveViseme) { // Kept 'talking' logic just in case, though we are using 'female' or 'classic'
            // ... existing logic if needed, but we are simplifying to just 2 models
        }
    }, [effectiveViseme, activeModel, effectiveIsSpeaking])

    const handleModelError = () => {
        console.warn("Female model failed to load. Falling back to Classic model.");
        setActiveModel('classic');
    };

    return (
        <div style={{ display: 'flex', height: '100%', width: '100%', flexDirection: 'row', background: 'transparent', color: '#fff' }}>
            {/* LEFT PANEL: AVATAR (Larger Area) */}
            <div style={{ flex: 2, position: 'relative', borderRight: '1px solid rgba(255,255,255,0.1)' }}>

                <div style={{ flex: 1, height: '100%' }}>
                    {liveToken ? (
                        <LiveKitAgent
                            token={liveToken}
                            onDisconnect={() => setLiveToken(null)}
                        />
                    ) : (
                        activeModel === 'female' ? (
                            <ModelErrorBoundary onError={handleModelError} fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>Loading Fallback...</div>}>
                                <NewAvatarCanvas
                                    currentViseme={effectiveViseme}
                                    currentVisemeRef={currentVisemeRef} // Pass Ref
                                    isSpeaking={effectiveIsSpeaking}
                                    manualMode={manualMode}
                                    poseData={manualPose}
                                    visemeMap={visemeMap}
                                    onMorphsLoaded={setAvailableMorphs}
                                    modelUrl={'/new_head.glb'}
                                    cameraPosition={[0.20, -0.10, 1.20]}
                                    cameraRotation={[0, 0, 0]}
                                    fov={50}
                                    sentiment={sentiment}
                                />
                            </ModelErrorBoundary>
                        ) : (
                            <AvatarCanvas
                                currentViseme={effectiveViseme}
                                isSpeaking={effectiveIsSpeaking}
                                manualMode={manualMode}
                                poseData={manualPose}
                            />
                        )
                    )}
                </div>
            </div>

            {/* RIGHT PANEL: CONVERSATION CONTROL */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0, 0, 0, 0.2)', backdropFilter: 'blur(10px)', maxWidth: '400px', borderLeft: '1px solid rgba(255,255,255,0.1)', padding: 20 }}>
                {liveToken ? (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: 15, height: 15, borderRadius: '50%', background: '#00ff00', margin: '0 auto 15px', boxShadow: '0 0 10px #00ff00' }}></div>
                        <h3 style={{ margin: 0, fontSize: 18, fontWeight: '500' }}>Live Agent Active</h3>
                        <p style={{ fontSize: 13, color: '#ccc', marginTop: 10, lineHeight: '1.5' }}>
                            The avatar is listening.<br />Speak naturally.
                        </p>
                        <button
                            onClick={() => setLiveToken(null)}
                            style={{ marginTop: 30, padding: '10px 25px', background: 'rgba(255, 68, 68, 0.2)', color: '#ff4444', border: '1px solid #ff4444', borderRadius: 20, cursor: 'pointer', fontSize: 13, transition: 'all 0.2s' }}
                        >
                            End Conversation
                        </button>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: 20, fontWeight: '600', marginBottom: 10 }}>Start Conversation</h3>
                        <p style={{ fontSize: 13, color: '#aaa', marginBottom: 30 }}>
                            Connect to the AI brain to start talking.
                        </p>

                        <button
                            onClick={async () => {
                                try {
                                    const response = await fetch('http://localhost:8081/token');
                                    const data = await response.json();
                                    if (data.token) {
                                        setLiveToken(data.token);
                                    } else {
                                        alert("Failed to get token: " + data.error);
                                    }
                                } catch (e) {
                                    alert("Could not reach Token Server. Is 'python token_server.py' running?");
                                    console.error(e);
                                }
                            }}
                            style={{
                                background: 'linear-gradient(135deg, #007bff, #00d2ff)',
                                color: 'white',
                                border: 'none',
                                padding: '15px 40px',
                                borderRadius: 30,
                                fontSize: 16,
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                boxShadow: '0 5px 20px rgba(0, 123, 255, 0.4)',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            Talk to Avatar
                        </button>
                    </div>
                )}
            </div>
        </div >
    )
}
