import React, { useState } from 'react';
import { RadioReceiver } from '../components/RadioReceiver';
import { RecoveryNavigation } from '../components/RecoveryNavigation';
import { getPathDiagnostic, getSuggestedRoute } from '../data/stationData';

interface NotFoundPageProps {
  requestedPath: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ requestedPath }) => {
  const [canReset, setCanReset] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const diagnostic = getPathDiagnostic(requestedPath);
  const suggestedRoute = getSuggestedRoute(requestedPath);

  const handleReset = () => {
    setCanReset(false);
    setResetSignal((prev) => prev + 1);
  };

  return (
    <div className="page-shell not-found-shell">
      <a href="#main-content" className="skip-link">
        Skip to main receiver
      </a>

      <header className="telemetry-header" aria-label="Station telemetry">
        <div className="telemetry-item">
          <span className="telemetry-label">STATION IDENTIFICATION:</span>{' '}
          <span className="telemetry-value">UNKNOWN</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">SIGNAL STATUS:</span>{' '}
          <span className="telemetry-value is-amber">ACTIVE / ORIGIN UNKNOWN</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">HTTP RESPONSE:</span>{' '}
          <span className="telemetry-value is-red">404 NOT FOUND</span>
        </div>
      </header>

      <main id="main-content" className="not-found-main">
        <div className="hero-copy-block">
          <p className="error-kicker">DEAD-AIR INTERCEPT // DESTINATION MISSING</p>
          <h1 className="hero-title">TRANSMISSION 404</h1>
          <p className="hero-lead">
            The page you were searching for is no longer broadcasting.
          </p>
          <p className="hero-sublead">
            We found the last surviving signal. Someone left a message inside.
          </p>
        </div>

        {/* Dynamic station diagnostic for the requested missing URL */}
        <section className="path-diagnostic" aria-label="Requested route diagnostic">
          <div className="diagnostic-row">
            <span className="diag-key">REQUESTED PATH</span>
            <code className="diag-path">{diagnostic.path}</code>
          </div>
          <div className="diagnostic-row">
            <span className="diag-key">SECTOR</span>
            <span className="diag-val">{diagnostic.sectorCode}</span>
          </div>
          <div className="diagnostic-row">
            <span className="diag-key">DIAGNOSIS</span>
            <span className="diag-val">{diagnostic.carrierNote}</span>
          </div>
          {suggestedRoute && (
            <div className="diagnostic-row diagnostic-suggestion">
              <span className="diag-key">NEAREST ACTIVE RELAY</span>
              <a href={suggestedRoute.path} className="diag-suggestion-link">
                Did you mean {suggestedRoute.label}? →
              </a>
            </div>
          )}
        </section>

        <RadioReceiver
          key={resetSignal}
          onStateChange={setCanReset}
          echoFragment={diagnostic.echoFragment}
        />

        <RecoveryNavigation canReset={canReset} onReset={handleReset} />
      </main>

      <footer className="station-footer">
        <span>THE LAST TRANSMISSION // WTX-404 SHORTWAVE OBSERVATORY</span>
        <span>SILENT BY DEFAULT // KEYBOARD &amp; REDUCED-MOTION ACCESSIBLE</span>
      </footer>
    </div>
  );
};
