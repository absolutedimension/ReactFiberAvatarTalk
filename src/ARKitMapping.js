// ARKit 52 Blendshapes -> Character Creator (CC) Morph Targets
// This mapping bridges the standard ARKit names to the specific morphs in guruji.glb/anisha.glb

export const ARKIT_TO_CC_MAP = {
    // --- JAW ---
    'jawOpen': ['Jaw_Open'],
    'jawForward': ['Jaw_Forward'],
    'jawLeft': ['Jaw_L'], // Corrected from Jaw_Left
    'jawRight': ['Jaw_R'], // Corrected from Jaw_Right

    // --- MOUTH ---
    'mouthFunnel': ['Mouth_Funnel_Down_L', 'Mouth_Funnel_Down_R', 'Mouth_Funnel_Up_L', 'Mouth_Funnel_Up_R'],
    'mouthPucker': ['Mouth_Pucker_Down_L', 'Mouth_Pucker_Down_R', 'Mouth_Pucker_Up_L', 'Mouth_Pucker_Up_R'],
    'mouthLeft': ['Mouth_L'], // Corrected
    'mouthRight': ['Mouth_R'], // Corrected
    'mouthSmileLeft': ['Mouth_Smile_L'],
    'mouthSmileRight': ['Mouth_Smile_R'],
    'mouthFrownLeft': ['Mouth_Frown_L'],
    'mouthFrownRight': ['Mouth_Frown_R'],
    'mouthDimpleLeft': ['Mouth_Dimple_L'],
    'mouthDimpleRight': ['Mouth_Dimple_R'],
    'mouthStretchLeft': ['Mouth_Stretch_L'],
    'mouthStretchRight': ['Mouth_Stretch_R'],
    'mouthRollLower': ['Mouth_Roll_In_Lower_L', 'Mouth_Roll_In_Lower_R'],
    'mouthRollUpper': ['Mouth_Roll_In_Upper_L', 'Mouth_Roll_In_Upper_R'],
    'mouthShrugLower': ['Mouth_Shrug_Lower'],
    'mouthShrugUpper': ['Mouth_Shrug_Upper'],
    'mouthClose': ['Mouth_Close'], // Corrected
    'mouthPressLeft': ['Mouth_Press_L'],
    'mouthPressRight': ['Mouth_Press_R'],
    'mouthLowerDownLeft': ['Mouth_Down_Lower_L'], // Corrected
    'mouthLowerDownRight': ['Mouth_Down_Lower_R'], // Corrected
    'mouthUpperUpLeft': ['Mouth_Up_Upper_L'], // Corrected
    'mouthUpperUpRight': ['Mouth_Up_Upper_R'], // Corrected

    // --- CHEEK ---
    'cheekPuff': ['Cheek_Puff_L', 'Cheek_Puff_R'],
    'cheekSquintLeft': ['Cheek_Squint_L'], // Not in list? Using closest or ignoring if missing. 'Cheek_Suck_L'? No.
    'cheekSquintRight': ['Cheek_Squint_R'], // Missing in list provided? Wait, Cheek_Raise is there.
    // 'Cheek_Raise_L' is likely cheekSquint equivalent in some contexts or just cheekRaise.
    // ARKit has cheekSquint. CC has Cheek_Raise. Let's map cheekSquint to Cheek_Raise for now as it lifts cheeks.
    'cheekSquintLeft': ['Cheek_Raise_L'],
    'cheekSquintRight': ['Cheek_Raise_R'],

    // --- NOSE ---
    'noseSneerLeft': ['Nose_Sneer_L'],
    'noseSneerRight': ['Nose_Sneer_R'],

    // --- TONGUE ---
    'tongueOut': ['Tongue_Out'],

    // --- EYE ---
    'eyeBlinkLeft': ['Eye_Blink_L'],
    'eyeBlinkRight': ['Eye_Blink_R'],
    'eyeSquintLeft': ['Eye_Squint_L'],
    'eyeSquintRight': ['Eye_Squint_R'],
    'eyeWideLeft': ['Eye_Wide_L'],
    'eyeWideRight': ['Eye_Wide_R'],
    'eyeLookDownLeft': ['Eye_L_Look_Down'], // Corrected
    'eyeLookDownRight': ['Eye_R_Look_Down'], // Corrected
    'eyeLookInLeft': ['Eye_L_Look_R'], // Left eye looking right (in)
    'eyeLookInRight': ['Eye_R_Look_L'], // Right eye looking left (in)
    'eyeLookOutLeft': ['Eye_L_Look_L'], // Left eye looking left (out)
    'eyeLookOutRight': ['Eye_R_Look_R'], // Right eye looking right (out)
    'eyeLookUpLeft': ['Eye_L_Look_Up'], // Corrected
    'eyeLookUpRight': ['Eye_R_Look_Up'], // Corrected

    // --- BROW ---
    'browDownLeft': ['Brow_Drop_L'],
    'browDownRight': ['Brow_Drop_R'],
    'browInnerUp': ['Brow_Raise_Inner_L', 'Brow_Raise_Inner_R'],
    'browOuterUpLeft': ['Brow_Raise_Outer_L'],
    'browOuterUpRight': ['Brow_Raise_Outer_R'],
};

// Helper to get default ARKit blendshapes object (all 0)
export const getDefaultBlendShapes = () => {
    const shapes = {};
    Object.keys(ARKIT_TO_CC_MAP).forEach(key => {
        shapes[key] = 0;
    });
    return shapes;
};
