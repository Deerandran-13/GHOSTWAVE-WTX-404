import React from 'react';

interface RecoveryNavigationProps {
  canReset: boolean;
  onReset: () => void;
}

export const RecoveryNavigation: React.FC<RecoveryNavigationProps> = ({
  canReset,
  onReset,
}) => {
  return (
    <nav className="recovery-nav" aria-label="Station recovery navigation">
      <a href="/" className="btn-secondary recovery-home-link">
        RETURN TO THE STATION HOME
      </a>

      <a href="/archive" className="btn-ghost">
        STATION ARCHIVE
      </a>

      {canReset && (
        <button
          type="button"
          className="btn-ghost"
          onClick={onReset}
          aria-label="Reset receiver to initial idle state and replay transmission"
        >
          REPLAY TRANSMISSION
        </button>
      )}
    </nav>
  );
};
