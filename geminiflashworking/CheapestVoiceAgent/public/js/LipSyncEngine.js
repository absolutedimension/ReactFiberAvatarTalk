/**
 * LipSyncEngine.js
 * Analyzes audio frequency data to estimate vowel shapes (visemes) using Formant Analysis.
 */
export class LipSyncEngine {
    constructor() {
        // Viseme definitions (Morph Target Names)
        // Adjust these based on the specific avatar model (Ready Player Me / ARKit)
        this.visemes = {
            'viseme_aa': 0, // A (Jaw Open)
            'viseme_E': 0,  // E
            'viseme_I': 0,  // I
            'viseme_O': 0,  // O
            'viseme_U': 0,  // U
            'mouthSmile': 0, // Neutral/Smile
            'jawOpen': 0     // General loudness
        };

        // Smoothing factors
        this.smoothing = 0.5;
        this.minThreshold = 10; // Minimum volume to trigger animation
    }

    /**
     * Analyze frequency data and return target viseme weights
     * @param {Uint8Array} frequencyData - FFT data from AnalyserNode
     * @param {number} sampleRate - AudioContext sample rate (usually 44100 or 48000)
     * @returns {Object} - Map of viseme names to influence values (0.0 - 1.0)
     */
    analyze(frequencyData, sampleRate) {
        const binSize = sampleRate / (frequencyData.length * 2); // FFT size is 2x bin count usually, but analyser.frequencyBinCount is FFT/2
        // Actually frequencyBinCount = fftSize / 2. 
        // Resolution = sampleRate / fftSize = sampleRate / (frequencyBinCount * 2)
        // Wait, resolution is sampleRate / fftSize. 
        // frequencyBinCount is half of fftSize.
        // So resolution = sampleRate / (frequencyBinCount * 2). Correct.

        // Calculate energy in specific formant bands
        // Approximate Formant Ranges (Hz)
        // F1: 200-800 Hz (Jaw Openness)
        // F2: 800-2500 Hz (Lip Rounding/Spread)

        const f1_energy = this.getBandEnergy(frequencyData, 200, 800, binSize);
        const f2_energy = this.getBandEnergy(frequencyData, 800, 2500, binSize);
        const total_energy = this.getBandEnergy(frequencyData, 100, 8000, binSize);

        // Reset visemes
        for (let key in this.visemes) {
            this.visemes[key] *= this.smoothing; // Decay old values
        }

        if (total_energy < this.minThreshold) {
            return this.visemes; // Silence
        }

        // Normalize energies (heuristic)
        const f1_norm = Math.min(1, f1_energy / 150);
        const f2_norm = Math.min(1, f2_energy / 150);
        const volume = Math.min(1, total_energy / 200);

        // Vowel Logic (Simplified Formant Map)
        // AA: High F1, Low-Mid F2
        // EE: Low F1, High F2
        // OO: Mid F1, Low F2
        // UU: Low F1, Low F2

        // General Jaw Open (driven by volume & F1)
        this.visemes['jawOpen'] = Math.max(this.visemes['jawOpen'], volume);

        if (f1_norm > 0.4) {
            // High F1 -> Open Mouth (AA)
            this.visemes['viseme_aa'] = Math.max(this.visemes['viseme_aa'], f1_norm);
        } else {
            // Low F1 -> Closed/Mid Mouth
            if (f2_norm > 0.4) {
                // High F2 -> Spread Lips (EE, IH)
                this.visemes['viseme_E'] = Math.max(this.visemes['viseme_E'], f2_norm);
                this.visemes['viseme_I'] = Math.max(this.visemes['viseme_I'], f2_norm * 0.8);
                this.visemes['mouthSmile'] = Math.max(this.visemes['mouthSmile'], f2_norm * 0.3);
            } else {
                // Low F2 -> Rounded Lips (OO, UU)
                this.visemes['viseme_O'] = Math.max(this.visemes['viseme_O'], (1 - f2_norm) * volume);
                this.visemes['viseme_U'] = Math.max(this.visemes['viseme_U'], (1 - f2_norm) * volume * 0.8);
            }
        }

        // Clamp values 0-1
        for (let key in this.visemes) {
            this.visemes[key] = Math.min(1, Math.max(0, this.visemes[key]));
        }

        return this.visemes;
    }

    getBandEnergy(data, lowFreq, highFreq, binSize) {
        const startBin = Math.floor(lowFreq / binSize);
        const endBin = Math.floor(highFreq / binSize);
        let sum = 0;
        for (let i = startBin; i < endBin && i < data.length; i++) {
            sum += data[i];
        }
        return sum / (endBin - startBin + 1);
    }
}
