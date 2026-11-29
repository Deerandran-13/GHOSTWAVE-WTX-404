import React from 'react';

interface SignalOscilloscopeProps {
  signalStrength: number;
  isLocked: boolean;
  isHiddenUnlocked: boolean;
  isTuning: boolean;
}

export const SignalOscilloscope: React.FC<SignalOscilloscopeProps> = ({
  signalStrength,
  isLocked,
  isHiddenUnlocked,
  isTuning,
}) => {
  const modeLabel = isHiddenUnlocked
    ? 'BFO SUB-CARRIER HARMONIC'
    : isLocked
    ? 'CARRIER LOCKED // 7.404 MHz'
    : isTuning
    ? 'SWEEPING BAND...'
    : 'NOISE FLOOR // IDLE';

  // Generate a 720px-wide repeating SVG waveform path so CSS translateX(-360px) loops seamlessly
  const buildWavePath = () => {
    const points: string[] = [];
    const width = 720;
    const midY = 27;
    const step = 6;

    for (let x = 0; x <= width; x += step) {
      let y = midY;
      if (isLocked) {
        const amp = isHiddenUnlocked ? 15 : 13;
        const freq = isHiddenUnlocked ? (Math.PI * 2) / 45 : (Math.PI * 2) / 60;
        const harmonic = Math.sin(x * freq * 2) * (isHiddenUnlocked ? 3.5 : 2);
        y = midY + Math.sin(x * freq) * amp + harmonic;
      } else if (isTuning) {
        const freq = (Math.PI * 2) / 36;
        y = midY + Math.sin(x * freq) * 11 + Math.cos(x * 0.19) * 4;
      } else {
        // Deterministic static floor scaled gently by signal proximity
        const amp = 2.5 + (signalStrength / 100) * 5;
        const jitter =
          Math.sin(x * 0.37) * amp * 0.6 + Math.cos(x * 0.83) * amp * 0.4;
        y = midY + jitter;
      }
      points.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }

    return points.join(' ');
  };

  return (
    <div
      className={`oscilloscope-module ${isLocked ? 'is-locked' : ''} ${
        isTuning ? 'is-tuning' : ''
      }`}
      aria-hidden="true"
    >
      <div className="oscilloscope-header">
        <span>IF OSCILLOSCOPE</span>
        <span className={isLocked ? 'osc-status-locked' : ''}>{modeLabel}</span>
      </div>

      <div className="oscilloscope-screen">
        <svg viewBox="0 0 360 54" className="oscilloscope-svg" preserveAspectRatio="none">
          {/* Graticule */}
          <line x1="0" y1="27" x2="360" y2="27" stroke="#1E231D" strokeWidth="1" />
          <line x1="90" y1="0" x2="90" y2="54" stroke="#1E231D" strokeWidth="1" />
          <line x1="180" y1="0" x2="180" y2="54" stroke="#1E231D" strokeWidth="1" />
          <line x1="270" y1="0" x2="270" y2="54" stroke="#1E231D" strokeWidth="1" />

          {/* Repeating waveform */}
          <g className="oscilloscope-wave-group">
            <path
              d={buildWavePath()}
              fill="none"
              stroke={isLocked || isTuning ? '#D5A45B' : '#88877E'}
              strokeWidth={isLocked ? '1.8' : '1.3'}
              strokeLinejoin="round"
              opacity={isLocked ? '0.95' : '0.75'}
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
