// Maps standard phonemes/visemes to ARKit 52 Blendshape weights
// Based on standard lip-sync shapes

export const VISEME_TO_ARKIT = {
    // --- VOWELS ---
    'aa': { // "Ah" - Open jaw, relaxed lips
        jawOpen: 0.6,
        mouthLowerDownLeft: 0.4,
        mouthLowerDownRight: 0.4,
        mouthFunnel: 0.1
    },
    'E': { // "Eh" - Slightly open, wide
        jawOpen: 0.3,
        mouthLowerDownLeft: 0.3,
        mouthLowerDownRight: 0.3,
        mouthStretchLeft: 0.4,
        mouthStretchRight: 0.4,
        mouthSmileLeft: 0.2,
        mouthSmileRight: 0.2
    },
    'I': { // "Ee" - Teeth clench, wide lips
        jawOpen: 0.15,
        mouthStretchLeft: 0.6,
        mouthStretchRight: 0.6,
        mouthSmileLeft: 0.4,
        mouthSmileRight: 0.4,
        cheekSquintLeft: 0.3,
        cheekSquintRight: 0.3
    },
    'O': { // "Oh" - Open jaw, rounded lips
        jawOpen: 0.45,
        mouthFunnel: 0.8,
        mouthPucker: 0.2
    },
    'U': { // "Ooh" - Tight pucker
        jawOpen: 0.1,
        mouthPucker: 0.9,
        mouthFunnel: 0.3
    },

    // --- CONSONANTS ---
    'PP': { // "B", "P", "M" - Lips pressed
        jawOpen: 0.05,
        mouthClose: 0.8,
        mouthPressLeft: 0.6,
        mouthPressRight: 0.6,
        mouthRollLower: 0.3,
        mouthRollUpper: 0.3
    },
    'FF': { // "F", "V" - Lower lip tucked
        jawOpen: 0.15,
        mouthShrugLower: 0.7,
        mouthLowerDownLeft: 0.2,
        mouthLowerDownRight: 0.2,
        mouthRollLower: 0.4
    },
    'TH': { // "Th" - Tongue out
        jawOpen: 0.2,
        tongueOut: 0.8,
        mouthFunnel: 0.3,
        mouthLowerDownLeft: 0.3,
        mouthLowerDownRight: 0.3
    },
    'DD': { // "D", "T", "S" - Teeth close
        jawOpen: 0.1,
        mouthShrugUpper: 0.3,
        mouthShrugLower: 0.3,
        mouthDimpleLeft: 0.2,
        mouthDimpleRight: 0.2
    },
    'kk': { // "K", "G" - Open, back of throat
        jawOpen: 0.3,
        mouthSmileLeft: 0.3,
        mouthSmileRight: 0.3,
        mouthDimpleLeft: 0.3,
        mouthDimpleRight: 0.3
    },
    'nn': { // "N", "L" - Tongue up
        jawOpen: 0.2,
        mouthStretchLeft: 0.3,
        mouthStretchRight: 0.3,
        mouthSmileLeft: 0.2,
        mouthSmileRight: 0.2
    },
    'RR': { // "R" - Pucker/Funnel mix
        jawOpen: 0.2,
        mouthPucker: 0.5,
        mouthFunnel: 0.3,
        mouthLowerDownLeft: 0.2,
        mouthLowerDownRight: 0.2
    },
    'SS': { // "S", "Z" - Teeth clenched
        jawOpen: 0.05,
        mouthStretchLeft: 0.5,
        mouthStretchRight: 0.5,
        mouthDimpleLeft: 0.3,
        mouthDimpleRight: 0.3
    },
    'CH': { // "Ch", "J", "Sh" - Funnel/Pucker mix
        jawOpen: 0.25,
        mouthFunnel: 0.5,
        mouthPucker: 0.5,
        mouthShrugUpper: 0.4,
        mouthShrugLower: 0.4
    },

    // --- SILENCE ---
    'sil': {
        jawOpen: 0,
        mouthClose: 0.05,
        mouthSmileLeft: 0.1, // Subtle idle smile
        mouthSmileRight: 0.1
    }
};

// Helper to get ARKit weights for a given viseme ID or string
export function getArkitBlendShapesForViseme(viseme) {
    if (!viseme) return {};

    // Normalize viseme string (remove 'viseme_' prefix if present)
    const cleanViseme = viseme.replace('viseme_', '');

    console.log(`VisemeToARKit: Input='${viseme}', Clean='${cleanViseme}'`);

    // Direct lookup
    if (VISEME_TO_ARKIT[cleanViseme]) {
        console.log(`VisemeToARKit: Match found!`, VISEME_TO_ARKIT[cleanViseme]);
        return VISEME_TO_ARKIT[cleanViseme];
    }

    console.warn(`VisemeToARKit: No match for '${cleanViseme}'`);
    // Fallback to silence or neutral
    return {};
}
