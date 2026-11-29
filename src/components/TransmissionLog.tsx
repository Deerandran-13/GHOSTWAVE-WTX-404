import React from 'react';
import {
  FINAL_LOG_ENTRY,
  HIDDEN_TRANSMISSION_NOTE,
  RECOVERED_TRANSMISSION,
  STATION_INFO,
} from '../data/stationData';

interface TransmissionLogProps {
  isTuned: boolean;
  isHiddenUnlocked: boolean;
  echoFragment: string;
}

export const TransmissionLog: React.FC<TransmissionLogProps> = ({
  isTuned,
  isHiddenUnlocked,
  echoFragment,
}) => {
  return (
    <section
      className={`transmission-log ${isTuned ? 'is-revealed' : 'is-standby'}`}
      aria-labelledby="transmission-log-heading"
      aria-live="polite"
    >
      <h2 id="transmission-log-heading" className="sr-only">
        Recovered Transmission and Station Log
      </h2>
      {!isTuned ? (
        <div className="log-standby">
          <p className="log-standby-kicker">DEMODULATOR STANDBY // STATIC FLOOR</p>
          <p className="log-standby-text">
            Activate <strong>TUNE INTO THE LAST SIGNAL</strong> or sweep the dial to{' '}
            <code>{STATION_INFO.targetFreqMHz.toFixed(3)} MHz</code> to decode the surviving
            broadcast.
          </p>
        </div>
      ) : (
        <div className="log-recovered">
          <div className="log-banner">
            <span className="log-badge">CARRIER LOCKED // 7.404 MHz</span>
            <span className="log-timestamp">LAST BROADCAST: {STATION_INFO.lastBroadcastTime}</span>
          </div>

          <blockquote className="recovered-quote">
            {RECOVERED_TRANSMISSION.map((line, index) => (
              <p key={index} className="recovered-line">
                {line}
              </p>
            ))}
          </blockquote>

          <p className="path-echo-fragment">{echoFragment}</p>

          <p className="path-echo-fragment">{echoFragment}</p>

          <div className="station-archive-record">
            <div className="archive-record-header">
              <span>{FINAL_LOG_ENTRY.logId}</span>
              <span>OPERATOR: {FINAL_LOG_ENTRY.operator}</span>
            </div>

            <dl className="archive-meta-grid">
              <div>
                <dt>STATION ID</dt>
                <dd>{STATION_INFO.id}</dd>
              </div>
              <div>
                <dt>LOST FREQUENCY</dt>
                <dd>{FINAL_LOG_ENTRY.lostFrequency}</dd>
              </div>
              <div>
                <dt>LOG TIMESTAMP</dt>
                <dd>{FINAL_LOG_ENTRY.timestamp}</dd>
              </div>
              <div>
                <dt>RELAY STATUS</dt>
                <dd>{FINAL_LOG_ENTRY.status}</dd>
              </div>
            </dl>

            <p className="archive-log-body">{FINAL_LOG_ENTRY.body}</p>
          </div>

          {isHiddenUnlocked ? (
            <div className="hidden-subcarrier" role="region" aria-label="Hidden sub-carrier note">
              <div className="hidden-subcarrier-header">
                <span>{HIDDEN_TRANSMISSION_NOTE.channel}</span>
                <span>{HIDDEN_TRANSMISSION_NOTE.tapeId}</span>
              </div>
              <p className="hidden-subcarrier-body">“{HIDDEN_TRANSMISSION_NOTE.note}”</p>
            </div>
          ) : (
            <p className="subcarrier-hint">
              OPTIONAL DISCOVERY: Fine-tune <code>+0.04 MHz</code> to{' '}
              <code>{STATION_INFO.hiddenFreqMHz.toFixed(3)} MHz</code> to inspect the BFO
              sub-carrier.
            </p>
          )}
        </div>
      )}
    </section>
  );
};
