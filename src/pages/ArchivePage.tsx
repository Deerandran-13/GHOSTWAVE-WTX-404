import React from 'react';
import { FINAL_LOG_ENTRY, STATION_INFO } from '../data/stationData';

export const ArchivePage: React.FC = () => {
  return (
    <div className="page-shell home-shell">
      <a href="#main-content" className="skip-link">
        Skip to archive records
      </a>

      <header className="telemetry-header">
        <div className="telemetry-item">
          <span className="telemetry-label">STATION IDENTIFICATION:</span>{' '}
          <span className="telemetry-value">{STATION_INFO.id}</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">ARCHIVE INDEX:</span>{' '}
          <span className="telemetry-value is-amber">PARTIAL RECOVERY</span>
        </div>
      </header>

      <main id="main-content" className="home-main">
        <section className="home-hero">
          <p className="error-kicker">VERIFIED STATION RECORD // /ARCHIVE</p>
          <h1 className="hero-title">STATION ARCHIVE</h1>
          <p className="hero-lead">
            Surviving telemetry and operator notes recovered from the 1989 Northwatch relay
            shutdown.
          </p>

          <div className="home-actions">
            <a href="/" className="btn-secondary">
              RETURN TO THE STATION HOME
            </a>
            <a href="/archive/forgotten-frequency" className="btn-ghost">
              TEST MISSING ARCHIVE ROUTE (404)
            </a>
          </div>
        </section>

        <section className="station-archive-record" aria-label="Recovered station log">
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
              <dt>EMERGENCY BEACON</dt>
              <dd>{FINAL_LOG_ENTRY.lostFrequency}</dd>
            </div>
            <div>
              <dt>LAST BROADCAST</dt>
              <dd>{FINAL_LOG_ENTRY.timestamp}</dd>
            </div>
            <div>
              <dt>SUB-CARRIER</dt>
              <dd>{STATION_INFO.hiddenFreqMHz.toFixed(3)} MHz (BFO +40 kHz)</dd>
            </div>
          </dl>
          <p className="archive-log-body">{FINAL_LOG_ENTRY.body}</p>
        </section>
      </main>

      <footer className="station-footer">
        <span>WTX-404 // NORTHWATCH SHORTWAVE OBSERVATORY</span>
        <span>
          <a href="/">STATION HOME</a>
        </span>
      </footer>
    </div>
  );
};
