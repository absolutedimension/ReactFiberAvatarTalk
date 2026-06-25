import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { countryCentroids } from '../data/countryCentroids';

// Helper to convert Lat/Lon to Vector3 on a sphere of radius R
function latLonToVector3(lat, lon, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);

    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = (radius * Math.sin(phi) * Math.sin(theta));
    const y = (radius * Math.cos(phi));

    return new THREE.Vector3(x, y, z);
}

export function Globe3D({ projects, activeSdg, onCountryClick }) {
    console.log("Globe3D Rendered. Projects:", projects.length);
    const { scene } = useGLTF('/earth.glb');
    const groupRef = useRef();
    const controlsRef = useRef();

    // Group projects by Country Code
    const countryData = useMemo(() => {
        const grouped = {};
        projects.forEach(p => {
            const cc = p.location.country; // Expecting Country Code (e.g. "US", "IN")
            if (!grouped[cc]) {
                grouped[cc] = { count: 0, projects: [], cc };
            }
            grouped[cc].count++;
            grouped[cc].projects.push(p);
        });
        console.log("Globe3D Country Data:", Object.keys(grouped));
        return Object.values(grouped);
    }, [projects]);

    // Animate globe rotation
    useFrame((state, delta) => {
        if (groupRef.current) {
            groupRef.current.rotation.y += delta * 0.05; // Slow rotation
        }
    });

    const handleMarkerClick = (cc, position) => {
        if (onCountryClick) onCountryClick(cc);

        // Zoom to location (Simple implementation)
        // Ideally use CameraControls for smooth transition
        // For now, we just stop rotation or highlight
    };

    return (
        <group>
            <ambientLight intensity={1.5} />
            <directionalLight position={[5, 3, 5]} intensity={2.0} />
            <pointLight position={[-5, -3, -5]} intensity={1.0} />

            {/* Debug Mesh - Red Box at center to verify rendering */}
            {/* <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[0.2, 0.2, 0.2]} />
                <meshStandardMaterial color="red" />
            </mesh> */}

            {/* Earth Model */}
            <primitive
                object={scene}
                ref={groupRef}
                scale={[2, 2, 2]} // Adjust scale as needed
            >
                {/* Markers */}
                {countryData.map((data) => {
                    const coords = countryCentroids[data.cc];
                    if (!coords) return null;

                    const position = latLonToVector3(coords[0], coords[1], 1.05); // Radius slightly > 1 to sit on surface (assuming earth radius is ~1 in local space)

                    return (
                        <mesh
                            key={data.cc}
                            position={position}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleMarkerClick(data.cc, position);
                            }}
                            onPointerOver={() => document.body.style.cursor = 'pointer'}
                            onPointerOut={() => document.body.style.cursor = 'auto'}
                        >
                            <sphereGeometry args={[0.02 + (data.count * 0.001), 16, 16]} />
                            <meshStandardMaterial color={activeSdg ? "#ff4444" : "#4488ff"} emissive="#222" />
                            <Html distanceFactor={10}>
                                <div className="bg-black/80 text-white text-xs px-2 py-1 rounded pointer-events-none whitespace-nowrap">
                                    {data.cc}: {data.count}
                                </div>
                            </Html>
                        </mesh>
                    );
                })}
            </primitive>

            <OrbitControls ref={controlsRef} enableZoom={true} enablePan={false} minDistance={3} maxDistance={10} />
        </group>
    );
}

// Preload the model
useGLTF.preload('/earth.glb');
