import React, { Suspense, useRef, useEffect } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import * as THREE from 'three'

const VISEME_INTENSITY = {
    'viseme_aa': 1.4, 'viseme_E': 0.8, 'viseme_I': 0.6, 'viseme_O': 1.2, 'viseme_U': 0.8,
    'viseme_PP': 0.2, 'viseme_FF': 0.4, 'viseme_TH': 0.4,
    'viseme_DD': 0.5, 'viseme_kk': 0.7, 'viseme_SS': 0.5,
    'viseme_CH': 0.7, 'viseme_RR': 0.6, 'viseme_nn': 0.5,
    'viseme_sil': 0.0
};

function AvatarModel({ currentViseme, isSpeaking, manualMode, poseData }) {
    const group = useRef()
    const gltf = useLoader(GLTFLoader, '/avatar.glb')
    const { scene } = gltf

    // Find ALL meshes with morph targets and specific bones
    const meshes = useRef([])
    const rightArm = useRef()
    const leftArm = useRef()
    const rightForeArm = useRef()
    const leftForeArm = useRef()
    const rightHand = useRef()
    const leftHand = useRef()
    const head = useRef()
    const neck = useRef()

    // Eye Meshes for Scale-Based Blink
    const leftEyeMesh = useRef()
    const rightEyeMesh = useRef()

    useEffect(() => {
        meshes.current = []
        scene.traverse((child) => {
            if (child.isMesh && child.morphTargetDictionary) {
                meshes.current.push(child)
            }

            // Capture Eye Meshes
            if (child.isMesh) {
                if (child.name === 'EyeLeft') leftEyeMesh.current = child;
                if (child.name === 'EyeRight') rightEyeMesh.current = child;
            }

            // Find bones for gestures
            if (child.isBone) {
                if (child.name === 'RightArm' || child.name === 'RightArm') rightArm.current = child;
                if (child.name === 'LeftArm' || child.name === 'LeftArm') leftArm.current = child;
                if (child.name === 'RightForeArm') rightForeArm.current = child;
                if (child.name === 'LeftForeArm') leftForeArm.current = child;
                if (child.name === 'RightHand') rightHand.current = child;
                if (child.name === 'LeftHand') leftHand.current = child;
                if (child.name === 'Head') head.current = child;
                if (child.name === 'Neck') neck.current = child;
            }
        })
    }, [scene])

    useEffect(() => {
        // Reset all morphs on all meshes
        meshes.current.forEach(mesh => {
            if (mesh.morphTargetInfluences) {
                for (let i = 0; i < mesh.morphTargetInfluences.length; i++) {
                    mesh.morphTargetInfluences[i] = 0;
                }
            }
        })
    }, [currentViseme])

    // Blinking State
    const blinkTimer = useRef(0)
    const isBlinking = useRef(false)

    // Store original material properties to restore after blink
    const originalLeftEyeMap = useRef(null)
    const originalRightEyeMap = useRef(null)
    const originalLeftEyeColor = useRef(null)
    const originalRightEyeColor = useRef(null)

    const SKIN_COLOR = new THREE.Color('#F5D0B0'); // Approximate skin tone

    // Smiling State
    const smileTimer = useRef(2)
    const isSmiling = useRef(false)
    const smileIntensity = useRef(0)

    // Nodding State (Active Listening)
    const nodTimer = useRef(0)
    const isNodding = useRef(false)
    const nodPhase = useRef(0)

    // Gesture Sequence State
    const gestureTimer = useRef(0)

    useFrame((state, dt) => {
        if (group.current) {
            // Idle animation (breathing)
            group.current.rotation.y = Math.sin(state.clock.elapsedTime / 2) * 0.05
            group.current.position.y = -1.5 + Math.sin(state.clock.elapsedTime) * 0.005;

            // --- BLINKING LOGIC ---
            blinkTimer.current -= dt;
            if (blinkTimer.current <= 0 && !isBlinking.current) {
                isBlinking.current = true;
                blinkTimer.current = 0.15; // Blink duration slightly longer
            } else if (blinkTimer.current <= 0 && isBlinking.current) {
                isBlinking.current = false;
                blinkTimer.current = 2 + Math.random() * 5; // Next blink in 2-7s
            }

            // --- SCALE-BASED BLINK IMPLEMENTATION ---
            // User requested: 0.2 for closing, 0.3 for opening.
            const CLOSED_SCALE = 0.2;
            const OPEN_SCALE = 0.3; // User specified 0.3 for opening

            let targetScale = isBlinking.current ? CLOSED_SCALE : OPEN_SCALE;

            if (manualMode && poseData) {
                // In manual mode, map blinkIntensity (0-1) to (OPEN_SCALE - CLOSED_SCALE)
                // 0 intensity = OPEN_SCALE, 1 intensity = CLOSED_SCALE
                targetScale = THREE.MathUtils.lerp(OPEN_SCALE, CLOSED_SCALE, poseData.blinkIntensity);
            }

            // Apply Scale and Color Logic
            const updateEye = (mesh, originalMapRef, originalColorRef) => {
                if (!mesh) return;

                // Init refs once
                if (!originalMapRef.current && mesh.material) {
                    originalMapRef.current = mesh.material.map;
                    originalColorRef.current = mesh.material.color.clone();
                }

                // Smoothly interpolate scale
                mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, targetScale, 0.5);

                // Color/Material Switch
                // If scale is close to CLOSED_SCALE, switch to skin color to simulate lid
                // Threshold: halfway between open and closed
                const threshold = (OPEN_SCALE + CLOSED_SCALE) / 2;

                if (mesh.scale.y <= threshold) {
                    // "Closed" state - show skin color
                    if (mesh.material) {
                        mesh.material.map = null;
                        mesh.material.color.copy(SKIN_COLOR);
                    }
                } else {
                    // "Open" state - restore original eye
                    if (mesh.material && originalMapRef.current) {
                        mesh.material.map = originalMapRef.current;
                        mesh.material.color.copy(originalColorRef.current);
                    }
                }
            };

            updateEye(leftEyeMesh.current, originalLeftEyeMap, originalLeftEyeColor);
            updateEye(rightEyeMesh.current, originalRightEyeMap, originalRightEyeColor);


            // --- SMILING LOGIC ---
            smileTimer.current -= dt;
            if (smileTimer.current <= 0 && !isSmiling.current) {
                isSmiling.current = true;
                smileTimer.current = 1 + Math.random() * 2; // Smile duration 1-3s
                smileIntensity.current = 0.3 + Math.random() * 0.4;
            } else if (smileTimer.current <= 0 && isSmiling.current) {
                isSmiling.current = false;
                smileTimer.current = 3 + Math.random() * 7; // Next smile in 3-10s
            }

            // --- NODDING LOGIC (Active Listening) ---
            nodTimer.current -= dt;
            if (nodTimer.current <= 0 && !isNodding.current) {
                isNodding.current = true;
                nodTimer.current = 1.0 + Math.random() * 0.5; // Slower, graceful nod (1.0-1.5s)
                nodPhase.current = 0;
            } else if (nodTimer.current <= 0 && isNodding.current) {
                isNodding.current = false;
                nodTimer.current = 2.0 + Math.random() * 3; // Wait 2-5s
            }

            // --- GESTURES & IDLE POSE LOGIC ---
            const time = state.clock.elapsedTime;

            if (rightArm.current && leftArm.current) {
                // --- IDLE POSE (Base Values) ---
                let rArmX = 1.2;
                let rArmZ = -0.6;
                let rForeArmZ = 0.4;
                let rHandZ = -0.1;

                let lArmX = 1.1;
                let lArmZ = 0;
                let lForeArmZ = 0.9;
                let lHandZ = -0.1;

                // Dynamic Idle Neck (Alive feel)
                // Combine multiple frequencies for organic movement
                let neckX = 0.35 + Math.sin(time * 0.5) * 0.05 + Math.sin(time * 1.2) * 0.02; // Base subtle movement
                let neckY = 0.05 + Math.sin(time * 0.3) * 0.05 + Math.sin(time * 0.8) * 0.02; // Swaying

                // Apply Active Nodding (Graceful)
                if (isNodding.current) {
                    nodPhase.current += dt * 5; // Slower speed for grace
                    // Smooth sine wave nod
                    const nodOffset = Math.sin(nodPhase.current) * 0.15;
                    neckX += nodOffset;
                }

                if (manualMode && poseData) {
                    // --- MANUAL MODE ---
                    rArmX = poseData.rArmX;
                    rArmZ = poseData.rArmZ;
                    rForeArmZ = poseData.rForeArmZ;
                    rHandZ = poseData.rHandZ;

                    lArmX = poseData.lArmX;
                    lArmZ = poseData.lArmZ;
                    lForeArmZ = poseData.lForeArmZ;
                    lHandZ = poseData.lHandZ;

                    neckX = poseData.neckX;
                    neckY = poseData.neckY;

                } else if (isSpeaking) {
                    // --- SPEAKING GESTURES (Sequential & Minimal) ---
                    gestureTimer.current += dt;
                    const cycle = gestureTimer.current % 6; // 6 second cycle

                    // MINIMAL ELBOW/SHOULDER MOVEMENT
                    // Almost static, just breathing
                    rForeArmZ = 0.4 + Math.sin(time * 2) * 0.02;
                    lForeArmZ = 0.9 + Math.sin(time * 2 + 1) * 0.02;

                    // SEQUENTIAL HAND MOVEMENT
                    // 0-2s: Left Hand moves
                    // 2-3s: Pause
                    // 3-5s: Right Hand moves
                    // 5-6s: Pause

                    if (cycle < 2) {
                        // Left Hand Active
                        lHandZ = -0.1 + Math.sin(time * 8) * 0.15; // Fast flicker
                        rHandZ = -0.1; // Right static
                    } else if (cycle >= 3 && cycle < 5) {
                        // Right Hand Active
                        rHandZ = -0.1 + Math.sin(time * 8) * 0.15; // Fast flicker
                        lHandZ = -0.1; // Left static
                    } else {
                        // Pause (Both static)
                        rHandZ = -0.1;
                        lHandZ = -0.1;
                    }

                    // Neck Movement (Active)
                    neckX = THREE.MathUtils.lerp(0.35, 0.45, (Math.sin(time * 3) + 1) / 2);
                    neckY = THREE.MathUtils.lerp(0.05, 0.1, Math.sin(time * 1.5) * 0.5 + 0.5);

                    // Trigger Smile
                    if (!isSmiling.current && Math.random() > 0.99) {
                        isSmiling.current = true;
                        smileTimer.current = 2;
                        smileIntensity.current = 0.5;
                    }

                    // SHOULDER MOVEMENT (Added)
                    // Visible sway/shrug during speech
                    rArmX += Math.sin(time * 3) * 0.05;
                    lArmX += Math.cos(time * 3) * 0.05;

                }
                // Else: Stay at Idle Pose (Dynamic values defined at top)

                // Apply Rotations
                const lerpFactor = manualMode ? 0.2 : 0.1;

                rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, rArmZ, lerpFactor);
                rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, rArmX, lerpFactor);

                leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, lArmZ, lerpFactor);
                leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, lArmX, lerpFactor);

                if (rightForeArm.current) rightForeArm.current.rotation.z = THREE.MathUtils.lerp(rightForeArm.current.rotation.z, rForeArmZ, lerpFactor);
                if (leftForeArm.current) leftForeArm.current.rotation.z = THREE.MathUtils.lerp(leftForeArm.current.rotation.z, lForeArmZ, lerpFactor);

                if (rightHand.current) rightHand.current.rotation.z = THREE.MathUtils.lerp(rightHand.current.rotation.z, rHandZ, lerpFactor);
                if (leftHand.current) leftHand.current.rotation.z = THREE.MathUtils.lerp(leftHand.current.rotation.z, lHandZ, lerpFactor);

                if (neck.current) {
                    neck.current.rotation.y = THREE.MathUtils.lerp(neck.current.rotation.y, neckY, lerpFactor);
                    neck.current.rotation.x = THREE.MathUtils.lerp(neck.current.rotation.x, neckX, lerpFactor);
                }
            }


            meshes.current.forEach(mesh => {
                const morphs = mesh.morphTargetDictionary
                if (!morphs) return

                // Decay all morphs
                for (let i = 0; i < mesh.morphTargetInfluences.length; i++) {
                    mesh.morphTargetInfluences[i] = THREE.MathUtils.lerp(mesh.morphTargetInfluences[i], 0, 0.1)
                }

                // Apply Blinking (REMOVED MORPH LOGIC, HANDLED BY SCALE ABOVE)
                /*
                const eyesClosedIndex = morphs['eyesClosed'] || morphs['eyeBlinkLeft']; // Fallback
                if (eyesClosedIndex !== undefined) {
                    let blinkValue = isBlinking.current ? 1 : 0;
                    if (manualMode && poseData) {
                        blinkValue = poseData.blinkIntensity;
                    }

                    mesh.morphTargetInfluences[eyesClosedIndex] = THREE.MathUtils.lerp(
                        mesh.morphTargetInfluences[eyesClosedIndex],
                        blinkValue,
                        0.5
                    );
                }
                */

                // Apply Smiling
                const smileIndex = morphs['mouthSmile'] || morphs['mouthSmileLeft']; // Fallback
                if (smileIndex !== undefined) {
                    let targetSmile = isSmiling.current ? smileIntensity.current : 0;

                    // Add fluctuating base smile for "alive" feel
                    const time = state.clock.elapsedTime;
                    const baseSmile = 0.1 + Math.sin(time * 0.8) * 0.05; // Fluctuates between 0.05 and 0.15
                    targetSmile += baseSmile;

                    if (manualMode && poseData) {
                        targetSmile = poseData.smileIntensity;
                    }

                    mesh.morphTargetInfluences[smileIndex] = THREE.MathUtils.lerp(
                        mesh.morphTargetInfluences[smileIndex],
                        targetSmile,
                        0.05 // Smooth smile
                    );
                }

                // Optimized Lip Sync Logic
                if (isSpeaking && currentViseme) {
                    const mouthOpenIndex = morphs['mouthOpen'];
                    if (mouthOpenIndex !== undefined) {
                        // Get intensity for current viseme, default to 0.3 if unknown
                        const intensity = VISEME_INTENSITY[currentViseme] !== undefined ? VISEME_INTENSITY[currentViseme] : 0.3;

                        // Apply with lerp for smoothness
                        mesh.morphTargetInfluences[mouthOpenIndex] = THREE.MathUtils.lerp(
                            mesh.morphTargetInfluences[mouthOpenIndex],
                            intensity,
                            0.4
                        );
                    }
                } else {
                    const mouthOpenIndex = morphs['mouthOpen'];
                    if (mouthOpenIndex !== undefined) {
                        mesh.morphTargetInfluences[mouthOpenIndex] = THREE.MathUtils.lerp(mesh.morphTargetInfluences[mouthOpenIndex], 0, 0.2);
                    }
                }
            })
        }
    })

    return <primitive ref={group} object={scene} />
}

export default function AvatarCanvas({ currentViseme, isSpeaking, manualMode, poseData }) {
    return (
        <Canvas camera={{ position: [0, -0.15, 2.25], fov: 35 }}>
            <ambientLight intensity={1.5} />
            <directionalLight position={[5, 10, 5]} intensity={1.5} />
            <Suspense fallback={null}>
                <AvatarModel
                    currentViseme={currentViseme}
                    isSpeaking={isSpeaking}
                    manualMode={manualMode}
                    poseData={poseData}
                />
            </Suspense>
        </Canvas>
    )
}
