
# Voice Agent Avatar SDK

A reusable React component for rendering a 3D Avatar (GLTF/GLB) driven by Blendshapes (Morph Targets), typically for LiveKit agents or Audio2Face backends.

## Dependencies

Ensure your project has the following installed:

```bash
npm install three @react-three/fiber @react-three/drei
```

## Setup

1. Copy the `VoiceAgentAvatarSDK` folder into your `src` directory.
2. Ensure you have a `.glb` avatar model in your `public` folder (e.g., `public/avatar.glb`).

## Usage

```jsx
import Avatar from './VoiceAgentAvatarSDK/Avatar';

function App() {
  // Example: Blendshapes received from your backend/LiveKit
  const [blendshapes, setBlendshapes] = useState({ jawOpen: 0 });

  return (
    <div style={{ width: 500, height: 500 }}>
       <Avatar 
          modelUrl="/avatar.glb" 
          blendshapes={blendshapes} 
          
          // Adjust these if your model is too small/big or misaligned
          scale={7.0} 
          position={[0, -0.9, 0]}
          debug={false} // Set true to see bounds and scale
       />
    </div>
  );
}
```

## Props

- **modelUrl**: String. Path from the public folder (e.g., `/model.glb`).
- **blendshapes**: Object. Key-value pair of morph target names and values (0.0 to 1.0).
- **scale**: Number. Scale factor. (Default `7.0` for Standard CC/RPM models exported in meters).
- **position**: Array `[x, y, z]`. (Default `[0, -0.9, 0]`).
- **debug**: Boolean. Shows bounding box stats and a reference sphere.

## Notes on Models

- **Export Format**: GLTF/GLB.
- **Morph Targets**: The model MUST have morph targets (Apple ARKit 52 compatible names preferred) for lip sync to work.
- **Scale Issues**: If the avatar is invisible, try increasing `scale` or enabling `debug={true}`.
