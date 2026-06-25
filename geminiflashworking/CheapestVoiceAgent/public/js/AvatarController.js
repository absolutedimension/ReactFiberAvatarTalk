import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/loaders/GLTFLoader.js';

export class AvatarController {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.avatar = null;
        this.mixer = null;
        this.clock = new THREE.Clock();
        this.morphTargetMesh = null;

        // Idle Animation State
        this.headBone = null;
        this.neckBone = null;
        this.eyeLeft = null;
        this.eyeRight = null;
        this.time = 0;

        this.init();
    }

    init() {
        // Scene
        this.scene = new THREE.Scene();

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 100);
        this.camera.position.set(0, 1.5, 1.5); // Standard Headshot

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.container.appendChild(this.renderer.domElement);

        // Lighting (Studio Setup)
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
        keyLight.position.set(1, 1, 2);
        this.scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
        fillLight.position.set(-1, 0.5, 2);
        this.scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
        rimLight.position.set(0, 2, -2);
        this.scene.add(rimLight);

        // Resize Listener
        window.addEventListener('resize', () => this.onResize());
    }

    async loadModel(url) {
        const loader = new GLTFLoader();
        try {
            const gltf = await loader.loadAsync(url);
            this.avatar = gltf.scene;

            // Traverse to find Head Mesh and Bones
            this.avatar.traverse((node) => {
                if (node.isMesh && node.morphTargetDictionary) {
                    // Prioritize Wolf3D_Head
                    if (node.name === 'Wolf3D_Head' || !this.morphTargetMesh) {
                        this.morphTargetMesh = node;
                        console.log('AvatarController: Connected to mesh', node.name);
                    }
                }
                if (node.isBone) {
                    if (node.name === 'Head') this.headBone = node;
                    if (node.name === 'Neck') this.neckBone = node;
                    if (node.name === 'LeftEye') this.eyeLeft = node;
                    if (node.name === 'RightEye') this.eyeRight = node;
                }
            });

            // Center and Scale
            const box = new THREE.Box3().setFromObject(this.avatar);
            const center = box.getCenter(new THREE.Vector3());
            this.avatar.position.y = -center.y * 0.5; // Adjust height

            this.scene.add(this.avatar);

            // Start Loop
            this.animate();
            return true;
        } catch (e) {
            console.error('AvatarController: Load Failed', e);
            return false;
        }
    }

    updateVisemes(visemeWeights) {
        if (!this.morphTargetMesh) return;

        const dict = this.morphTargetMesh.morphTargetDictionary;
        const influences = this.morphTargetMesh.morphTargetInfluences;

        // Map engine visemes to model morph targets
        // Ready Player Me ARKit standard
        const mapping = {
            'viseme_aa': ['viseme_aa', 'jawOpen', 'mouthOpen'],
            'viseme_E': ['viseme_E', 'viseme_CH'],
            'viseme_I': ['viseme_I'],
            'viseme_O': ['viseme_O'],
            'viseme_U': ['viseme_U'],
            'mouthSmile': ['mouthSmile'],
            'jawOpen': ['jawOpen', 'mouthOpen']
        };

        // Reset all relevant targets first (optional, but cleaner)
        // Ideally we just overwrite.

        for (const [engineKey, weight] of Object.entries(visemeWeights)) {
            const targets = mapping[engineKey];
            if (targets) {
                targets.forEach(targetName => {
                    if (dict[targetName] !== undefined) {
                        // Blend: simple max or additive
                        // Using max to prevent over-driving
                        influences[dict[targetName]] = weight;
                    }
                });
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        this.time += delta;

        // Idle Animation (Subtle breathing/sway)
        if (this.headBone) {
            this.headBone.rotation.y = Math.sin(this.time * 0.5) * 0.05;
            this.headBone.rotation.x = Math.sin(this.time * 0.2) * 0.02;
        }

        // Blinking
        if (this.morphTargetMesh) {
            const dict = this.morphTargetMesh.morphTargetDictionary;
            const influences = this.morphTargetMesh.morphTargetInfluences;

            // Random blink every 3-5 seconds
            if (Math.random() < 0.005) {
                if (dict['eyeBlinkLeft'] !== undefined) influences[dict['eyeBlinkLeft']] = 1;
                if (dict['eyeBlinkRight'] !== undefined) influences[dict['eyeBlinkRight']] = 1;

                setTimeout(() => {
                    if (dict['eyeBlinkLeft'] !== undefined) influences[dict['eyeBlinkLeft']] = 0;
                    if (dict['eyeBlinkRight'] !== undefined) influences[dict['eyeBlinkRight']] = 0;
                }, 100);
            }
        }

        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    onResize() {
        if (this.camera && this.renderer && this.container) {
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        }
    }
}
