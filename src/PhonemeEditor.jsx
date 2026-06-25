import React, { useState, useEffect } from 'react';

const VISEMES = [
    'viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U',
    'viseme_PP', 'viseme_FF', 'viseme_TH', 'viseme_DD', 'viseme_kk',
    'viseme_SS', 'viseme_CH', 'viseme_RR', 'viseme_nn', 'viseme_sil'
];

export default function PhonemeEditor({ visemeMap, setVisemeMap, availableMorphs, onTestViseme }) {
    const [selectedViseme, setSelectedViseme] = useState('viseme_aa');
    const [selectedMorphToAdd, setSelectedMorphToAdd] = useState('');

    const currentMorphs = visemeMap[selectedViseme] || [];

    const handleValueChange = (morphName, newValue) => {
        const updatedMorphs = currentMorphs.map(m =>
            m.name === morphName ? { ...m, value: parseFloat(newValue) } : m
        );
        updateMap(updatedMorphs);
    };

    const handleAddMorph = () => {
        if (!selectedMorphToAdd) return;
        if (currentMorphs.find(m => m.name === selectedMorphToAdd)) return;

        const updatedMorphs = [...currentMorphs, { name: selectedMorphToAdd, value: 0.5 }];
        updateMap(updatedMorphs);
        setSelectedMorphToAdd('');
    };

    const handleRemoveMorph = (morphName) => {
        const updatedMorphs = currentMorphs.filter(m => m.name !== morphName);
        updateMap(updatedMorphs);
    };

    const updateMap = (newMorphs) => {
        setVisemeMap(prev => ({
            ...prev,
            [selectedViseme]: newMorphs
        }));
    };

    return (
        <div style={{
            position: 'absolute',
            top: 60,
            right: 20,
            width: 320,
            maxHeight: '80vh',
            overflowY: 'auto',
            background: 'rgba(20, 20, 20, 0.95)',
            color: 'white',
            padding: 15,
            borderRadius: 8,
            border: '1px solid #444',
            fontSize: '12px',
            zIndex: 1000
        }}>
            <h3 style={{ marginTop: 0 }}>Lip Sync Tuning</h3>

            <div style={{ marginBottom: 15 }}>
                <label>Select Phoneme:</label>
                <select
                    value={selectedViseme}
                    onChange={(e) => setSelectedViseme(e.target.value)}
                    style={{ width: '100%', padding: 5, marginTop: 5, background: '#333', color: 'white', border: 'none' }}
                >
                    {VISEMES.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
            </div>

            <div style={{ marginBottom: 15 }}>
                <button
                    onClick={() => onTestViseme(selectedViseme)}
                    style={{ width: '100%', padding: 8, background: '#007bff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                >
                    Test "{selectedViseme}" Animation
                </button>
            </div>

            <div style={{ borderTop: '1px solid #444', paddingTop: 10 }}>
                <h4 style={{ margin: '0 0 10px 0' }}>Active Morphs</h4>
                {currentMorphs.map((morph, idx) => (
                    <div key={idx} style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>{morph.name}</span>
                                <span>{morph.value.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="1.5"
                                step="0.05"
                                value={morph.value}
                                onChange={(e) => handleValueChange(morph.name, e.target.value)}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <button
                            onClick={() => handleRemoveMorph(morph.name)}
                            style={{ background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer' }}
                        >
                            x
                        </button>
                    </div>
                ))}
            </div>

            <div style={{ borderTop: '1px solid #444', paddingTop: 10, marginTop: 10 }}>
                <label>Add Morph:</label>
                <div style={{ display: 'flex', gap: 5, marginTop: 5 }}>
                    <select
                        value={selectedMorphToAdd}
                        onChange={(e) => setSelectedMorphToAdd(e.target.value)}
                        style={{ flex: 1, padding: 5, background: '#333', color: 'white', border: 'none' }}
                    >
                        <option value="">Select Morph...</option>
                        {availableMorphs.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <button
                        onClick={handleAddMorph}
                        style={{ padding: '5px 10px', background: '#28a745', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                    >
                        Add
                    </button>
                </div>
            </div>

            <div style={{ marginTop: 20, background: '#111', padding: 10, borderRadius: 4 }}>
                <p style={{ margin: '0 0 5px 0', color: '#888' }}>Current Config (Copy this):</p>
                <textarea
                    readOnly
                    value={JSON.stringify(visemeMap, null, 2)}
                    style={{ width: '100%', height: 100, background: 'transparent', border: 'none', color: '#0f0', fontSize: '10px', fontFamily: 'monospace' }}
                />
            </div>
        </div>
    );
}
