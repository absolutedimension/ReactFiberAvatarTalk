
import React, { Suspense, useRef, useEffect, useState } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { OrbitControls, useGLTF, Text } from '@react-three/drei'
import * as THREE from 'three'
import { DEFAULT_VISEME_MAP } from './utils/visemeMap'

/**
 * AvatarComponent
 * 
 * Main 3D Model Logic.
 * Loads the GLB, applies blendshapes (morph targets), and handles idle animations.
 */
function AvatarModel({
    modelUrl,
    blendshapes,
    visemeMap = DEFAULT_VISEME_MAP,
    scale = 7.0,
    position = [0, -0.9, 0],
    debug = false,
    sentiment = 'NEUTRAL',
    manualPose = null
}) {
    const group = useRef()

    // safe load
    const { scene } = useGLTF(modelUrl);

    const meshes = useRef([])
    const bones = useRef({})

    // Animation Refs
    const blinkTimer = useRef(0)
    const isBlinking = useRef(0)
    const [debugInfo, setDebugInfo] = useState("");

    useEffect(() => {
        if (!scene) return;

        // --- Setup Meshes & Bones ---
        meshes.current = []
        bones.current = {}

        scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                if (child.morphTargetDictionary) {
                    meshes.current.push(child)
                }
            }
            if (child.isBone) {
                bones.current[child.name] = child;
            }
        })

        // --- Apply Transforms ---
        scene.scale.set(scale, scale, scale);
        scene.position.set(...position);

        // --- Debug Info ---
        if (debug) {
            const box = new THREE.Box3().setFromObject(scene);
            const size = new THREE.Vector3(); box.getSize(size);
            const center = new THREE.Vector3(); box.getCenter(center);
            setDebugInfo(`Scale: ${scale}x\nBounds H: ${size.y.toFixed(2)}\nCenter Y: ${center.y.toFixed(2)}`);
        }

    }, [scene, modelUrl, scale, position, debug])

    useFrame((state, dt) => {
        if (!meshes.current.length) return;
        const time = state.clock.elapsedTime;

        // --- 1. Automatic Blinking ---
        blinkTimer.current -= dt;
        if (blinkTimer.current <= 0) {
            isBlinking.current = !isBlinking.current;
            blinkTimer.current = isBlinking.current ? 0.1 : (2 + Math.random() * 3);
        }
        const autoBlinkValue = isBlinking.current ? 1 : 0;

        // --- 2. Apply Morph Targets ---
        meshes.current.forEach(mesh => {
            if (!mesh.morphTargetInfluences) return;

            // A. Reset / Decay
            for (let i = 0; i < mesh.morphTargetInfluences.length; i++) {
                mesh.morphTargetInfluences[i] = THREE.MathUtils.lerp(mesh.morphTargetInfluences[i], 0, 0.15);
            }

            // B. Idle Expression (Subtle)
            // ... (Simplified for SDK: Just blink and slight smile)
            const blinkL = mesh.morphTargetDictionary['Eye_Blink_L'];
            const blinkR = mesh.morphTargetDictionary['Eye_Blink_R'];
            if (blinkL !== undefined) mesh.morphTargetInfluences[blinkL] = autoBlinkValue;
            if (blinkR !== undefined) mesh.morphTargetInfluences[blinkR] = autoBlinkValue;

            // C. LiveKit Blendshapes (The Driver)
            if (blendshapes) {
                Object.entries(blendshapes).forEach(([name, value]) => {
                    const index = mesh.morphTargetDictionary[name];
                    if (index !== undefined) {
                        mesh.morphTargetInfluences[index] = value;
                    }
                });
            }
        })

        // --- 3. Bone Head Movement (Idle) ---
        const head = bones.current['CC_Base_Head'] || bones.current['Head'];
        if (head) {
            // Subtle "breathing" movement
            const swayX = Math.sin(time * 1.5) * 0.02;
            const swayY = Math.cos(time * 0.7) * 0.02;
            head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, swayX, 0.1);
            head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, swayY, 0.1);
        }

        // Jaw Movement (Bone-based) if Morph not available
        const jaw = bones.current['CC_Base_JawRoot'] || bones.current['Jaw'];
        if (jaw && blendshapes) {
            const jawOpen = blendshapes['jawOpen'] || blendshapes['Jaw_Open'] || 0;
            jaw.rotation.x = THREE.MathUtils.lerp(jaw.rotation.x, jawOpen * 0.2, 0.2);
        }
    })

    return (
        <group>
            <primitive ref={group} object={scene} />
            {debug && (
                <>
                    <mesh position={[0, 0.6, 0]}>
                        <sphereGeometry args={[0.05]} />
                        <meshStandardMaterial color="green" />
                    </mesh>
                    <Text position={[0, 0.8, 0]} fontSize={0.15} color="black" anchorX="center" anchorY="middle">
                        {debugInfo}
                    </Text>
                </>
            )}
        </group>
    )
}

/**
 * Avatar (Main Export)
 * 
 * Use this component to render the avatar.
 * 
 * Props:
 * - blendshapes: JSON object { "jawOpen": 0.5, ... } (from LiveKit or backend)
 * - modelUrl: Path to .glb file
 * - scale: Model scale (default 7.0 for CC models detected as tiny units)
 * - position: [x,y,z] (default [0, -0.9, 0])
 * - headOnly: If true, attempts to hide body (optional implementation)
 */
export default function Avatar({
    blendshapes,
    modelUrl = '/new_head.glb',
    scale = 7.0,
    position = [0, -0.9, 0],
    debug = false
}) {
    return (
        <div style={{ width: '100%', height: '100%' }}>
            <Canvas camera={{ position: [0, 0.5, 1.5], fov: 35 }}>
                <ambientLight intensity={1.5} />
                <directionalLight position={[5, 10, 5]} intensity={1.5} />
                <Suspense fallback={null}>
                    <AvatarModel
                        modelUrl={modelUrl}
                        blendshapes={blendshapes}
                        scale={scale}
                        position={position}
                        debug={debug}
                    />
                </Suspense>

                {/* Controls - Disabed Zoom/Pan for production? Optional */}
                <OrbitControls target={[0, 0, 0]} enableZoom={true} />
            </Canvas>
        </div>
    )
}
