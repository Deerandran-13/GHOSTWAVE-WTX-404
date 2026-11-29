import React from 'react';

interface SignalMeterProps {
  signalStrength: number; // 0 to 100
  statusLabel: string;
  dbmValue: number;
  isLocked: boolean;
}

export const SignalMeter: React.FC<SignalMeterProps> = ({
  signalStrength,
  statusLabel,
  dbmValue,
  isLocked,
}) => {
  // Map 0-100 to needle angle -48deg .. +48deg
  const clamped = Math.max(0, Math.min(100, signalStrength));
  const needleAngle = -48 + (clamped / 100) * 96;
  const activeSegments = Math.round((clamped / 100) * 10);

  return (
    <div className="signal-meter" aria-label={`Signal strength ${clamped} percent, ${statusLabel}`}>
      <div className="signal-meter-header">
        <span className="meter-title">SIGNAL STRENGTH</span>
        <span className={`meter-status ${isLocked ? 'is-locked' : ''}`}>{statusLabel}</span>
      </div>

      <div className="signal-meter-dial">
        <svg
          viewBox="0 0 200 100"
          className="vu-svg"
          role="img"
          aria-hidden="true"
        >
          {/* Meter bezel */}
          <rect
            x="4"
            y="4"
            width="192"
            height="92"
            rx="4"
            fill="#090B09"
            stroke="#2A2E28"
            strokeWidth="1.5"
          />

          {/* Scale arc */}
          <path
            d="M 28 82 A 78 78 0 0 1 172 82"
            fill="none"
            stroke="#3D423A"
            strokeWidth="2"
          />
          <path
            d="M 134 26 A 78 78 0 0 1 172 82"
            fill="none"
            stroke="#D5A45B"
            strokeWidth="2.5"
            opacity="0.85"
          />

          {/* Tick marks */}
          {[-45, -30, -15, 0, 15, 30, 45].map((deg) => (
            <line
              key={deg}
              x1="100"
              y1="14"
              x2="100"
              y2={deg === 0 || deg === 30 ? '23' : '20'}
              stroke={deg >= 15 ? '#D5A45B' : '#88877E'}
              strokeWidth={deg === 0 ? '1.8' : '1.2'}
              transform={`rotate(${deg} 100 94)`}
            />
          ))}

          {/* Scale labels */}
          <text x="26" y="64" fill="#88877E" fontSize="8" fontFamily="IBM Plex Mono, monospace">
            -100
          </text>
          <text x="93" y="34" fill="#88877E" fontSize="8" fontFamily="IBM Plex Mono, monospace">
            S5
          </text>
          <text x="155" y="64" fill="#D5A45B" fontSize="8" fontFamily="IBM Plex Mono, monospace">
            +20
          </text>

          {/* Animated needle */}
          <g
            style={{
              transform: `rotate(${needleAngle}deg)`,
              transformOrigin: '100px 94px',
              transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <line
              x1="100"
              y1="94"
              x2="100"
              y2="18"
              stroke={isLocked ? '#D5A45B' : '#E8E2D3'}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>

          {/* Pivot cap */}
          <circle cx="100" cy="92" r="5" fill="#2A2E28" stroke="#88877E" strokeWidth="1" />
        </svg>
      </div>

      <div className="signal-segments" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, idx) => (
          <span
            key={idx}
            className={`signal-seg ${idx < activeSegments ? 'is-on' : ''} ${
              idx >= 7 && idx < activeSegments ? 'is-peak' : ''
            }`}
          />
        ))}
      </div>

      <div className="signal-meter-footer">
        <span>{dbmValue} dBm</span>
        <span>{clamped}% CARRIER</span>
      </div>
    </div>
  );
};
