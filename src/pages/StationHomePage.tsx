import React from 'react';
import { EXAMPLE_MISSING_PATHS, STATION_INFO } from '../data/stationData';

export const StationHomePage: React.FC = () => {
  return (
    <div className="page-shell home-shell">
      <a href="#main-content" className="skip-link">
        Skip to station overview
      </a>

      <header className="telemetry-header">
        <div className="telemetry-item">
          <span className="telemetry-label">STATION IDENTIFICATION:</span>{' '}
          <span className="telemetry-value">{STATION_INFO.id}</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">CARRIER STATUS:</span>{' '}
          <span className="telemetry-value is-amber">ONLINE // MONITORING</span>
        </div>
      </header>

      <main id="main-content" className="home-main">
        <section className="home-hero">
          <p className="error-kicker">HAX.BABY 404 HACKATHON // INTERACTIVE ARTIFACT</p>
          <h1 className="hero-title">THE LAST TRANSMISSION</h1>
          <p className="hero-lead">
            Northwatch Shortwave Observatory ceased regular broadcasts in November 1989.
            Its primary index remains online, while several coastal relay routes have fallen
            into dead air.
          </p>

          <div className="home-actions">
            <a href="/archive" className="btn-primary">
              OPEN STATION ARCHIVE
            </a>
            <a href="/broadcast/last-voice" className="btn-secondary">
              INSPECT LOST FREQUENCY (404)
            </a>
          </div>
        </section>

        <section className="dead-routes-panel" aria-label="Known missing frequencies">
          <div className="panel-header">
            <h2>UNMAPPED &amp; MISSING FREQUENCIES</h2>
            <span>RETURNS GENUINE HTTP 404</span>
          </div>
          <p className="panel-intro">
            Opening any of the missing destinations below—or any arbitrary invalid URL on
            this domain—delivers an HTTP 404 status and activates the abandoned receiver.
          </p>

          <ul className="missing-route-list">
            {EXAMPLE_MISSING_PATHS.map((item) => (
              <li key={item.path} className="missing-route-item">
                <a href={item.path} className="missing-route-link">
                  <span className="route-path">{item.path}</span>
                  <span className="route-label">{item.label}</span>
                  <span className="route-desc">{item.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="station-footer">
        <span>WTX-404 // NORTHWATCH SHORTWAVE OBSERVATORY</span>
        <span>
          <a href="/archive">STATION ARCHIVE</a>
        </span>
      </footer>
    </div>
  );
};
