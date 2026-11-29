import React, { useEffect, useMemo, useRef, useState } from 'react';
import { STATION_INFO } from '../data/stationData';
import { radioAudio } from '../utils/radioAudio';
import { FrequencyDial } from './FrequencyDial';
import { SignalMeter } from './SignalMeter';
import { SignalOscilloscope } from './SignalOscilloscope';
import { TransmissionLog } from './TransmissionLog';

interface RadioReceiverProps {
  onStateChange?: (isTunedOrMoved: boolean) => void;
  echoFragment: string;
}

export const RadioReceiver: React.FC<RadioReceiverProps> = ({
  onStateChange,
  echoFragment,
}) => {
  const [frequencyMHz, setFrequencyMHz] = useState<number>(STATION_INFO.initialFreqMHz);
  const [isTuning, setIsTuning] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const animRef = useRef<number | null>(null);

  const isMainLocked = Math.abs(frequencyMHz - STATION_INFO.targetFreqMHz) <= 0.025;
  const isHiddenUnlocked = Math.abs(frequencyMHz - STATION_INFO.hiddenFreqMHz) <= 0.015;
  const isTuned = isMainLocked || isHiddenUnlocked;
  const isMovedFromInitial = Math.abs(frequencyMHz - STATION_INFO.initialFreqMHz) > 0.005;

  // Compute realistic signal strength (0-100) based on proximity to 7.404 / 7.444 MHz
  const { signalStrength, dbmValue, statusLabel } = useMemo(() => {
    const distMain = Math.abs(frequencyMHz - STATION_INFO.targetFreqMHz);
    const distHidden = Math.abs(frequencyMHz - STATION_INFO.hiddenFreqMHz);
    const minDist = Math.min(distMain, distHidden);

    let strength = 14;
    if (isHiddenUnlocked) {
      strength = 96;
    } else if (isMainLocked) {
      strength = 94;
    } else if (minDist < 0.25) {
      strength = Math.round(78 - minDist * 180);
    } else if (minDist < 1.0) {
      strength = Math.round(42 - minDist * 22);
    } else {
      strength = Math.max(10, Math.round(22 - minDist * 3));
    }

    const dbm = Math.round(-104 + (strength / 100) * 66);

    let label = 'WEAK // DRIFTING';
    if (isHiddenUnlocked) {
      label = 'SUB-CARRIER // 7.444 MHz';
    } else if (isMainLocked) {
      label = 'LOCKED // STRONG';
    } else if (isTuning) {
      label = 'SEEKING CARRIER...';
    } else if (strength >= 45) {
      label = 'APPROACHING CARRIER';
    }

    return { signalStrength: strength, dbmValue: dbm, statusLabel: label };
  }, [frequencyMHz, isHiddenUnlocked, isMainLocked, isTuning]);

  useEffect(() => {
    onStateChange?.(isMovedFromInitial);
  }, [isMovedFromInitial, onStateChange]);

  useEffect(() => {
    if (audioEnabled) {
      radioAudio.updateSignal(signalStrength);
    }
  }, [audioEnabled, signalStrength]);

  useEffect(() => {
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
      }
      radioAudio.stop();
    };
  }, []);

  const handleTuneToSignal = () => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setFrequencyMHz(STATION_INFO.targetFreqMHz);
      setIsTuning(false);
      return;
    }

    const startFreq = frequencyMHz;
    const endFreq = STATION_INFO.targetFreqMHz;
    const duration = 850;
    const startTime = performance.now();
    setIsTuning(true);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startFreq + (endFreq - startFreq) * eased;
      setFrequencyMHz(Math.round(current * 1000) / 1000);

      if (t < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        setFrequencyMHz(endFreq);
        setIsTuning(false);
        animRef.current = null;
      }
    };

    animRef.current = requestAnimationFrame(step);
  };

  const handleToggleAudio = () => {
    if (audioEnabled) {
      radioAudio.stop();
      setAudioEnabled(false);
    } else {
      const started = radioAudio.start(signalStrength);
      setAudioEnabled(started);
    }
  };

  return (
    <section className="radio-chassis" aria-labelledby="receiver-heading">
      <h2 id="receiver-heading" className="sr-only">
        Shortwave Radio Receiver Controls
      </h2>
      {/* Top hardware bezel: Station ID, Recording Indicator, Audio Toggle */}
      <div className="chassis-top-bar">
        <div className="chassis-plate">
          <span className="plate-screw" aria-hidden="true" />
          <div className="plate-text">
            <span className="plate-label">STATION IDENTIFICATION</span>
            <strong className="plate-value">
              {isTuned ? STATION_INFO.id : STATION_INFO.unknownId}
            </strong>
          </div>
        </div>

        <div className="chassis-indicators">
          <div
            className={`rec-indicator ${isTuned ? 'is-locked' : 'is-idle'}`}
            aria-label={isTuned ? 'Recording status: Signal locked' : 'Recording status: Active standby'}
          >
            <span className="rec-dot" aria-hidden="true" />
            <span className="rec-text">{isTuned ? 'REC // LOCKED' : 'REC // STANDBY'}</span>
          </div>

          <button
            type="button"
            className={`audio-toggle ${audioEnabled ? 'is-on' : ''}`}
            onClick={handleToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Mute synthesized radio audio' : 'Enable optional synthesized radio audio'}
          >
            {audioEnabled ? 'AUDIO: ON [MUTE]' : 'AUDIO: OFF'}
          </button>
        </div>
      </div>

      {/* Main receiver instrumentation: Frequency Dial + Signal Meter */}
      <div className="chassis-instruments">
        <FrequencyDial
          frequencyMHz={frequencyMHz}
          onChangeFrequency={(next) => {
            if (animRef.current !== null) {
              cancelAnimationFrame(animRef.current);
              animRef.current = null;
              setIsTuning(false);
            }
            setFrequencyMHz(next);
          }}
          isTuned={isMainLocked}
          isHiddenUnlocked={isHiddenUnlocked}
        />

        <SignalMeter
          signalStrength={signalStrength}
          statusLabel={statusLabel}
          dbmValue={dbmValue}
          isLocked={isTuned}
        />
      </div>

      <SignalOscilloscope
        signalStrength={signalStrength}
        isLocked={isTuned}
        isHiddenUnlocked={isHiddenUnlocked}
        isTuning={isTuning}
      />

      {/* Primary signature action */}
      <div className="chassis-action-bar">
        <button
          type="button"
          className="btn-primary tune-cta"
          onClick={handleTuneToSignal}
          disabled={isMainLocked || isTuning}
        >
          {isTuning
            ? 'TUNING TO 7.404 MHz...'
            : isMainLocked
            ? 'SIGNAL LOCKED AT 7.404 MHz'
            : 'TUNE INTO THE LAST SIGNAL'}
        </button>

        <div className="broadcast-meta">
          <span>TRANSMISSION TIMESTAMP: {STATION_INFO.lastBroadcastTime}</span>
          <span>
            BROADCAST STATUS: {isTuned ? 'RECOVERED FRAGMENT' : 'ACTIVE / ORIGIN UNKNOWN'}
          </span>
        </div>
      </div>

      {/* Demodulated output & station log */}
      <TransmissionLog
        isTuned={isTuned}
        isHiddenUnlocked={isHiddenUnlocked}
        echoFragment={echoFragment}
      />
    </section>
  );
};
