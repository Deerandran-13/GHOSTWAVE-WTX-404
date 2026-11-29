import React from 'react';
import { STATION_INFO } from '../data/stationData';

interface FrequencyDialProps {
  frequencyMHz: number;
  onChangeFrequency: (nextFreq: number) => void;
  isTuned: boolean;
  isHiddenUnlocked: boolean;
}

export const FrequencyDial: React.FC<FrequencyDialProps> = ({
  frequencyMHz,
  onChangeFrequency,
  isTuned,
  isHiddenUnlocked,
}) => {
  const { minFreqMHz, maxFreqMHz, targetFreqMHz, hiddenFreqMHz } = STATION_INFO;

  const toPercent = (freq: number) =>
    ((freq - minFreqMHz) / (maxFreqMHz - minFreqMHz)) * 100;

  const pointerPercent = Math.max(0, Math.min(100, toPercent(frequencyMHz)));
  const targetPercent = toPercent(targetFreqMHz);
  const hiddenPercent = toPercent(hiddenFreqMHz);

  // Rotate knob proportionally to frequency
  const knobRotation = ((frequencyMHz - minFreqMHz) / (maxFreqMHz - minFreqMHz)) * 270 - 135;

  const stepFrequency = (delta: number) => {
    const next = Math.round((frequencyMHz + delta) * 1000) / 1000;
    const clamped = Math.max(minFreqMHz, Math.min(maxFreqMHz, next));
    onChangeFrequency(clamped);
  };

  // Generate major ticks every 0.5 MHz from 4.5 to 9.5
  const majorTicks: number[] = [];
  for (let f = minFreqMHz; f <= maxFreqMHz + 0.001; f += 0.5) {
    majorTicks.push(Math.round(f * 10) / 10);
  }

  return (
    <div className="frequency-dial-module">
      <div className="dial-readout-row">
        <div className="dial-readout-label">
          <span className="mono-kicker">{STATION_INFO.bandLabel}</span>
          <div className="freq-digital" aria-live="polite">
            <span className="freq-value">{frequencyMHz.toFixed(3)}</span>
            <span className="freq-unit">MHz</span>
          </div>
        </div>

        <div className="dial-target-badges">
          <span className={`target-chip ${isTuned ? 'is-active' : ''}`}>
            MAIN: {targetFreqMHz.toFixed(3)} MHz
          </span>
          <span className={`target-chip ${isHiddenUnlocked ? 'is-active' : ''}`}>
            BFO: {hiddenFreqMHz.toFixed(3)} MHz
          </span>
        </div>
      </div>

      {/* Analog Frequency Scale */}
      <div className="analog-scale" aria-hidden="true">
        <div className="scale-glass-reflection" />
        <div className="scale-track">
          {/* Target station marker */}
          <div
            className="scale-marker scale-marker-main"
            style={{ left: `${targetPercent}%` }}
            title="7.404 MHz — Last Surviving Signal"
          />
          {/* Hidden sub-carrier marker */}
          <div
            className="scale-marker scale-marker-bfo"
            style={{ left: `${hiddenPercent}%` }}
            title="7.444 MHz — Sub-Carrier"
          />

          {/* Major tick marks */}
          {majorTicks.map((tick) => {
            const pct = toPercent(tick);
            const isInteger = Number.isInteger(tick);
            return (
              <div
                key={tick}
                className={`scale-tick ${isInteger ? 'is-major' : 'is-half'}`}
                style={{ left: `${pct}%` }}
              >
                <span className="tick-line" />
                {isInteger && <span className="tick-label">{tick.toFixed(0)}</span>}
              </div>
            );
          })}

          {/* Moving amber tuning needle */}
          <div
            className="scale-needle"
            style={{ left: `${pointerPercent}%` }}
          >
            <span className="needle-head" />
            <span className="needle-wire" />
          </div>
        </div>
      </div>

      {/* Tactile Tuning Controls: Slider + Fine-Tune Buttons + Rotary Knob */}
      <div className="tuning-controls-row">
        <div className="rotary-knob-wrap" aria-hidden="true">
          <svg viewBox="0 0 80 80" className="rotary-knob-svg">
            <circle cx="40" cy="40" r="36" fill="#090B09" stroke="#3D423A" strokeWidth="2" />
            <circle cx="40" cy="40" r="28" fill="#1A1D19" stroke="#2A2E28" strokeWidth="1.5" />
            <g
              style={{
                transform: `rotate(${knobRotation}deg)`,
                transformOrigin: '40px 40px',
                transition: 'transform 220ms ease-out',
              }}
            >
              <line
                x1="40"
                y1="40"
                x2="40"
                y2="14"
                stroke="#D5A45B"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="40" cy="40" r="5" fill="#2A2E28" />
            </g>
          </svg>
        </div>

        <div className="slider-and-steps">
          <label htmlFor="frequency-slider" className="sr-only">
            Manual frequency tuning dial in megahertz
          </label>
          <input
            id="frequency-slider"
            type="range"
            className="frequency-slider"
            min={minFreqMHz}
            max={maxFreqMHz}
            step={0.004}
            value={frequencyMHz}
            onChange={(e) => onChangeFrequency(parseFloat(e.target.value))}
            aria-label={`Frequency tuning dial, currently ${frequencyMHz.toFixed(3)} megahertz`}
            aria-valuemin={minFreqMHz}
            aria-valuemax={maxFreqMHz}
            aria-valuenow={frequencyMHz}
            aria-valuetext={`${frequencyMHz.toFixed(3)} MHz`}
          />

          <div className="fine-tune-buttons">
            <button
              type="button"
              className="btn-ghost fine-btn"
              onClick={() => stepFrequency(-0.04)}
              aria-label="Step frequency down by 0.04 megahertz"
            >
              -0.04 MHz
            </button>
            <button
              type="button"
              className="btn-ghost fine-btn"
              onClick={() => onChangeFrequency(hiddenFreqMHz)}
              aria-label="Fine-tune to sub-carrier 7.444 megahertz"
            >
              BFO 7.444
            </button>
            <button
              type="button"
              className="btn-ghost fine-btn"
              onClick={() => stepFrequency(0.04)}
              aria-label="Step frequency up by 0.04 megahertz"
            >
              +0.04 MHz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
