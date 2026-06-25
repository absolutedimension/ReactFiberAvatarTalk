// Simple heuristic to map text to ReadyPlayerMe visemes
// Visemes: viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U, viseme_CH, viseme_DD, viseme_kk, viseme_nn, viseme_PP, viseme_RR, viseme_sil, viseme_SS, viseme_TH

const VISEMES = {
    a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O', u: 'viseme_U',
    b: 'viseme_PP', p: 'viseme_PP', m: 'viseme_PP',
    f: 'viseme_FF', v: 'viseme_FF',
    th: 'viseme_TH',
    d: 'viseme_DD', t: 'viseme_DD',
    k: 'viseme_kk', g: 'viseme_kk',
    s: 'viseme_SS', z: 'viseme_SS',
    ch: 'viseme_CH', j: 'viseme_CH', sh: 'viseme_CH',
    r: 'viseme_RR',
    n: 'viseme_nn',
    sil: 'viseme_sil'
};

const HINDI_VISEMES = {
    'अ': 'viseme_aa', 'आ': 'viseme_aa',
    'इ': 'viseme_I', 'ई': 'viseme_I',
    'उ': 'viseme_U', 'ऊ': 'viseme_U',
    'ए': 'viseme_E', 'ऐ': 'viseme_E',
    'ओ': 'viseme_O', 'औ': 'viseme_O',
    'प': 'viseme_PP', 'फ': 'viseme_FF', 'ब': 'viseme_PP', 'भ': 'viseme_PP', 'म': 'viseme_PP',
    'त': 'viseme_DD', 'थ': 'viseme_TH', 'द': 'viseme_DD', 'ध': 'viseme_DD', 'न': 'viseme_nn',
    'क': 'viseme_kk', 'ख': 'viseme_kk', 'ग': 'viseme_kk', 'घ': 'viseme_kk',
    'च': 'viseme_CH', 'छ': 'viseme_CH', 'ज': 'viseme_CH', 'झ': 'viseme_CH',
    'ट': 'viseme_DD', 'ठ': 'viseme_DD', 'ड': 'viseme_DD', 'ढ': 'viseme_DD', 'ण': 'viseme_nn',
    'य': 'viseme_I', 'र': 'viseme_RR', 'ल': 'viseme_nn', 'व': 'viseme_FF',
    'श': 'viseme_SS', 'ष': 'viseme_SS', 'स': 'viseme_SS', 'ह': 'viseme_aa'
};

// Japanese Vowel Mapping (Hiragana/Katakana)
// Maps to dominant vowel sound
const JAPANESE_VOWELS = {
    'a': 'viseme_aa', 'i': 'viseme_I', 'u': 'viseme_U', 'e': 'viseme_E', 'o': 'viseme_O',
    'n': 'viseme_nn'
};

function getJapaneseViseme(char) {
    // Simple heuristic: check last romanized char or map common ranges
    // For now, we'll use a simplified mapping based on row
    if (/[あかさたなはまやらわアカサタナハマヤラワ]/.test(char)) return 'viseme_aa';
    if (/[いきしちにひみりイキシチニヒミリ]/.test(char)) return 'viseme_I';
    if (/[うくすつぬふむゆるウクスツヌフムユル]/.test(char)) return 'viseme_U';
    if (/[えけせてねへめれエケセテネヘメレ]/.test(char)) return 'viseme_E';
    if (/[おこそとのほもよろをオコソトノホモヨロヲ]/.test(char)) return 'viseme_O';
    if (/[んン]/.test(char)) return 'viseme_nn';
    return null;
}

export function predictVisemes(text, language = 'English') {
    const words = [];
    const SECONDS_PER_CHAR = 0.06;

    // Normalize for European languages (remove accents)
    // For Hindi/Japanese, we don't want to decompose too much if we map specific chars
    const normalizedText = ['Hindi', 'Japanese'].includes(language) ? text : text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // UNIFIED APPROACH: Split by space for ALL languages (Hindi uses spaces).
    // For Japanese, this might result in one long word, but `onboundary` might still fire for phrases.
    // If `onboundary` fires for sub-parts of a Japanese string, we might miss them if we only have one big word.
    // BUT, for "movement like English", we want sequences.

    let currentIndex = 0;
    const rawWords = normalizedText.split(' ');

    rawWords.forEach(rawWord => {
        // Clean word for Latin, keep as is for others
        const isLatin = !['Hindi', 'Japanese'].includes(language);
        const cleanWord = isLatin ? rawWord.toLowerCase().replace(/[^a-z0-9]/g, '') : rawWord;

        const wordVisemes = [];

        for (let i = 0; i < cleanWord.length; i++) {
            const char = cleanWord[i];
            let viseme = null;

            if (language === 'Hindi') {
                viseme = HINDI_VISEMES[char];
            } else if (language === 'Japanese') {
                viseme = getJapaneseViseme(char);
            } else {
                // English/European
                viseme = VISEMES[char];
                // Digraph check
                if (i < cleanWord.length - 1) {
                    const next = cleanWord[i + 1];
                    const di = char + next;
                    if (VISEMES[di]) {
                        viseme = VISEMES[di];
                        i++;
                    }
                }
            }

            // Fallback
            if (!viseme) {
                if (language === 'Hindi' || language === 'Japanese') {
                    // For unknown Asian chars, default to 'aa' to keep moving
                    viseme = 'viseme_aa';
                } else {
                    if ("aeiou".includes(char)) viseme = 'viseme_aa';
                    else viseme = 'viseme_sil';
                }
            }

            wordVisemes.push({
                viseme: viseme || 'viseme_aa',
                duration: SECONDS_PER_CHAR
            });
        }

        // Add silence at end of word
        wordVisemes.push({ viseme: 'viseme_sil', duration: 0.05 });

        words.push({
            word: rawWord,
            startCharIndex: currentIndex,
            visemes: wordVisemes
        });

        currentIndex += rawWord.length + 1; // +1 for space
    });

    return { words };
}
