import React from 'react';

export default function PoseControls({ pose, setPose, manualMode, setManualMode }) {
    const handleChange = (key, value) => {
        setPose(prev => ({ ...prev, [key]: parseFloat(value) }));
    };

    const controlStyle = {
        marginBottom: 10,
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 12
    };

    const inputStyle = {
        width: '60%'
    };

    if (!manualMode) {
        return (
            <div style={{ background: 'rgba(0,0,0,0.7)', padding: 10, borderRadius: 8, color: 'white' }}>
                <label>
                    <input type="checkbox" checked={manualMode} onChange={(e) => setManualMode(e.target.checked)} />
                    Enable Manual Pose Control
                </label>
            </div>
        );
    }

    return (
        <div style={{
            background: 'rgba(30, 30, 30, 0.9)', // Changed background
            padding: 15,
            color: 'white',
            fontFamily: 'sans-serif', // Added font-family
            borderBottom: '1px solid #444' // Added borderBottom
        }}>
            <div style={{ marginBottom: 15, borderBottom: '1px solid #444', paddingBottom: 10 }}>
                <label style={{ fontWeight: 'bold' }}>
                    <input type="checkbox" checked={manualMode} onChange={(e) => setManualMode(e.target.checked)} />
                    Manual Mode Active
                </label>
            </div>

            <h4 style={{ margin: '0 0 10px 0' }}>Right Arm</h4>
            <div style={controlStyle}>
                <label>Shoulder X ({pose.rArmX})</label>
                <input type="range" min="0.5" max="3" step="0.5" value={pose.rArmX} onChange={(e) => handleChange('rArmX', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Shoulder Z ({pose.rArmZ})</label>
                <input type="range" min="-3" max="3" step="0.1" value={pose.rArmZ} onChange={(e) => handleChange('rArmZ', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Elbow Z ({pose.rForeArmZ})</label>
                <input type="range" min="-3" max="3" step="0.1" value={pose.rForeArmZ} onChange={(e) => handleChange('rForeArmZ', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Hand Z ({pose.rHandZ})</label>
                <input type="range" min="-3" max="3" step="0.1" value={pose.rHandZ} onChange={(e) => handleChange('rHandZ', e.target.value)} style={inputStyle} />
            </div>


            <h4 style={{ margin: '10px 0 10px 0' }}>Left Arm</h4>
            <div style={controlStyle}>
                <label>Shoulder X ({pose.lArmX})</label>
                <input type="range" min="-3" max="3" step="0.5" value={pose.lArmX} onChange={(e) => handleChange('lArmX', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Shoulder Z ({pose.lArmZ})</label>
                <input type="range" min="-3" max="3" step="0.1" value={pose.lArmZ} onChange={(e) => handleChange('lArmZ', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Elbow Z ({pose.lForeArmZ})</label>
                <input type="range" min="-3" max="3" step="0.1" value={pose.lForeArmZ} onChange={(e) => handleChange('lForeArmZ', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Hand Z ({pose.lHandZ})</label>
                <input type="range" min="-3" max="3" step="0.1" value={pose.lHandZ} onChange={(e) => handleChange('lHandZ', e.target.value)} style={inputStyle} />
            </div>

            <h4 style={{ margin: '10px 0 10px 0' }}>Head & Neck</h4>
            <div style={controlStyle}>
                <label>Neck X ({pose.neckX})</label>
                <input type="range" min="-1" max="1" step="0.05" value={pose.neckX} onChange={(e) => handleChange('neckX', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Neck Y ({pose.neckY})</label>
                <input type="range" min="-1" max="1" step="0.05" value={pose.neckY} onChange={(e) => handleChange('neckY', e.target.value)} style={inputStyle} />
            </div>

            <h4 style={{ margin: '10px 0 10px 0' }}>Face</h4>
            <div style={controlStyle}>
                <label>Blink ({pose.blinkIntensity})</label>
                <input type="range" min="0" max="1" step="0.1" value={pose.blinkIntensity} onChange={(e) => handleChange('blinkIntensity', e.target.value)} style={inputStyle} />
            </div>
            <div style={controlStyle}>
                <label>Smile ({pose.smileIntensity})</label>
                <input type="range" min="0" max="1" step="0.1" value={pose.smileIntensity} onChange={(e) => handleChange('smileIntensity', e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginTop: 20, background: '#222', padding: 10, borderRadius: 5 }}>
                <p style={{ margin: '0 0 5px 0', fontSize: 10, color: '#aaa' }}>Current Values (Copy this):</p>
                <textarea
                    readOnly
                    value={JSON.stringify(pose, null, 2)}
                    style={{ width: '100%', height: 100, background: 'transparent', border: 'none', color: '#0f0', fontSize: 10, fontFamily: 'monospace' }}
                />
            </div>
        </div>
    );
}
