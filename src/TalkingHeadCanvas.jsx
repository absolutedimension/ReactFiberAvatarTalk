import React, { Suspense, useRef, useEffect, useState } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { ARKIT_TO_CC_MAP } from './ARKitMapping'

function TalkingHeadModel({ blendShapes, modelUrl = '/guruji.glb', onMorphsLoaded }) {
    const group = useRef()
    const gltf = useLoader(GLTFLoader, modelUrl)
    const { scene } = gltf

    const meshes = useRef([])
    const bones = useRef({})

    // Animation Refs
    const blinkTimer = useRef(0)
    const isBlinking = useRef(0)

    useEffect(() => {
        if (!scene) return;

        meshes.current = []
        bones.current = {}
        const availableMorphs = new Set();
        console.log(`--- TALKING HEAD (${modelUrl}) SETUP ---`)

        scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                // Ensure materials are ready
                if (child.material) {
                    child.material.transparent = false;
                    child.material.side = THREE.DoubleSide;
                }

                if (child.morphTargetDictionary) {
                    meshes.current.push(child)
                    Object.keys(child.morphTargetDictionary).forEach(key => availableMorphs.add(key));
                }
            }
            if (child.isBone) {
                bones.current[child.name] = child;
            }
        })

        const sortedMorphs = Array.from(availableMorphs).sort();
        console.log("--- AVAILABLE MORPH TARGETS ---");
        console.log(JSON.stringify(sortedMorphs, null, 2));

        if (onMorphsLoaded) {
            onMorphsLoaded(sortedMorphs);
        }

        scene.scale.set(1, 1, 1)
        scene.position.y = -1.5
    }, [scene, modelUrl])

    useFrame((state, dt) => {
        if (!meshes.current.length) return;
        const time = state.clock.elapsedTime;

        // Debug Log (throttled)
        if (Math.random() < 0.01) {
            console.log("TalkingHeadCanvas: Applying blendShapes", blendShapes);
        }

        // --- 0. AUTOMATIC BLINKING (Layered on top if eyeBlink is 0) ---
        blinkTimer.current -= dt;
        if (blinkTimer.current <= 0) {
            isBlinking.current = !isBlinking.current;
            blinkTimer.current = isBlinking.current ? 0.1 : (2 + Math.random() * 3);
        }
        const autoBlinkValue = isBlinking.current ? 1 : 0;

        // --- 1. APPLY ARKIT BLENDSHAPES ---
        meshes.current.forEach(mesh => {
            if (!mesh.morphTargetInfluences) return;

            // Reset all morphs first (optional, but good for cleanliness)
            // for (let i = 0; i < mesh.morphTargetInfluences.length; i++) {
            //     mesh.morphTargetInfluences[i] = 0;
            // }

            // Apply ARKit weights
            if (blendShapes) {
                Object.entries(blendShapes).forEach(([arkitName, weight]) => {
                    const targetNames = ARKIT_TO_CC_MAP[arkitName];
                    if (targetNames && weight > 0) {
                        targetNames.forEach(targetName => {
                            const index = mesh.morphTargetDictionary[targetName];
                            if (index !== undefined) {
                                // Direct application or Lerp? Direct is more responsive for ARKit
                                mesh.morphTargetInfluences[index] = THREE.MathUtils.lerp(
                                    mesh.morphTargetInfluences[index],
                                    weight,
                                    0.5 // Fast lerp for responsiveness
                                );
                            }
                        });
                    }
                });
            }

            // --- 2. IDLE ANIMATIONS (Subtle) ---
            // Only apply auto-blink if ARKit isn't controlling eyes
            const blinkL = mesh.morphTargetDictionary['Eye_Blink_L'];
            const blinkR = mesh.morphTargetDictionary['Eye_Blink_R'];

            // Check if ARKit is driving blink
            const arkitBlinkL = blendShapes?.eyeBlinkLeft || 0;
            const arkitBlinkR = blendShapes?.eyeBlinkRight || 0;

            if (arkitBlinkL < 0.1 && blinkL !== undefined) {
                mesh.morphTargetInfluences[blinkL] = Math.max(mesh.morphTargetInfluences[blinkL], autoBlinkValue);
            }
            if (arkitBlinkR < 0.1 && blinkR !== undefined) {
                mesh.morphTargetInfluences[blinkR] = Math.max(mesh.morphTargetInfluences[blinkR], autoBlinkValue);
            }
        })

        // --- 3. BONE CONTROL (IDLE HEAD MOVEMENT) ---
        const head = bones.current['CC_Base_Head'] || bones.current['Head'];
        const neck = bones.current['CC_Base_NeckTwist01'] || bones.current['Neck'];

        let targetNeckX = -0.1 + Math.sin(time * 1.5) * 0.02;
        let targetNeckY = Math.cos(time * 0.7) * 0.02;

        if (head) {
            head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, targetNeckX, 0.1);
            head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, targetNeckY, 0.1);
        }
    })

    return <primitive ref={group} object={scene} />
}

export default function TalkingHeadCanvas({ blendShapes, modelUrl, onMorphsLoaded }) {
    return (
        <Canvas camera={{ position: [0, 0.5, 1.5], fov: 45 }}>
            <ambientLight intensity={1.5} />
            <directionalLight position={[5, 10, 5]} intensity={1.5} />
            {/* <Environment preset="city" /> */}
            <Suspense fallback={null}>
                <TalkingHeadModel
                    blendShapes={blendShapes}
                    modelUrl={modelUrl}
                    onMorphsLoaded={onMorphsLoaded}
                />
                {/* <ContactShadows opacity={0.4} scale={10} blur={2.5} far={4} resolution={256} color="#000000" /> */}
            </Suspense>
        </Canvas>
    )
}
