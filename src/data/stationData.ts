export interface PathDiagnostic {
  path: string;
  sectorCode: string;
  carrierNote: string;
  echoFragment: string;
}

export interface SuggestedRoute {
  path: string;
  label: string;
}

export const STATION_INFO = {
  id: 'WTX-404 // NORTHWATCH',
  unknownId: 'UNKNOWN',
  lastBroadcastTime: '1989-11-29 03:42:18 UTC',
  initialFreqMHz: 5.18,
  targetFreqMHz: 7.404,
  hiddenFreqMHz: 7.444,
  minFreqMHz: 4.5,
  maxFreqMHz: 9.5,
  bandLabel: '40M SHORTWAVE // BAND II',
};

export const RECOVERED_TRANSMISSION = [
  'IF YOU CAN HEAR THIS, THE STATION HAS NOT FULLY DISAPPEARED.',
  'WE LOST THE ARCHIVE.',
  'WE LOST THE FREQUENCY.',
  'BUT ONE DOOR IS STILL OPEN.',
  'RETURN BEFORE THE SIGNAL ENDS.',
];

export const FINAL_LOG_ENTRY = {
  logId: 'LOG #NW-89-404',
  timestamp: '1989-11-29 03:42:18 UTC',
  operator: 'M. VANCE (NIGHT WATCH)',
  lostFrequency: '7.404 MHz',
  status: 'UNACKNOWLEDGED // DEAD AIR',
  body: 'Carrier drift exceeded 40 kHz at 03:40. The coastal relay stopped answering, yet the transmitter room console stayed warm. Leaving the emergency beacon locked on 7.404 MHz. If anyone picks up this dead-air route, do not follow the sub-carrier — use the main corridor home.',
};

export const HIDDEN_TRANSMISSION_NOTE = {
  channel: 'SUB-CARRIER // 7.444 MHz (BFO +40 kHz)',
  tapeId: 'REEL-04-LOOP-B',
  note: 'The map was never wrong. The tower simply moved beneath the fog. Tell the morning shift we left the emergency index open at /archive.',
};

export const EXAMPLE_MISSING_PATHS = [
  {
    path: '/broadcast/last-voice',
    label: 'Last Voice Broadcast',
    description: 'Unindexed vocal carrier fragment',
  },
  {
    path: '/archive/forgotten-frequency',
    label: 'Forgotten Frequency',
    description: 'Decommissioned relay log',
  },
  {
    path: '/transmission/000',
    label: 'Transmission 000',
    description: 'Zero-hour dead-air beacon',
  },
];

const ARBITRARY_ECHOES = [
  'Signal bounced off northern sea-fog; coastal relay unverified.',
  'Faint 40-meter harmonic detected beneath dead-air static.',
  'Automated station ID loop interrupted mid-syllable at 03:42 UTC.',
  'Unindexed magnetic tape splice repeating on 404-second cycle.',
];

export function getSuggestedRoute(rawPath: string): SuggestedRoute | null {
  const lower = (rawPath || '').toLowerCase();
  if (/(arch|log|hist|rec|tape|index|reel)/.test(lower)) {
    return { path: '/archive', label: 'STATION ARCHIVE (/archive)' };
  }
  if (/(home|main|start|station|wtx|index)/.test(lower)) {
    return { path: '/', label: 'STATION HOME (/)' };
  }
  return null;
}

export function getPathDiagnostic(rawPath: string): PathDiagnostic {
  const normalized = rawPath || '/';

  if (normalized === '/broadcast/last-voice') {
    return {
      path: normalized,
      sectorCode: 'SEC-LV // VOICE CARRIER',
      carrierNote: 'Residual modulation detected on an abandoned broadcast route.',
      echoFragment: 'VOICE ECHO // "...stay on the coastal frequency until dawn..."',
    };
  }

  if (normalized === '/archive/forgotten-frequency') {
    return {
      path: normalized,
      sectorCode: 'SEC-FF // ARCHIVE INDEX',
      carrierNote: 'Catalog entry purged during the 1989 relay shutdown.',
      echoFragment: 'INDEX ECHO // "Reel 19-B purged from Northwatch catalog at 03:41 UTC."',
    };
  }

  if (normalized === '/transmission/000') {
    return {
      path: normalized,
      sectorCode: 'SEC-000 // NULL BEACON',
      carrierNote: 'Zero-index telemetry channel. No active destination mapped.',
      echoFragment: 'BEACON ECHO // "Zero-hour carrier pulse repeating every 404 seconds."',
    };
  }

  // Deterministic sector hash for any arbitrary missing URL
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % 997;
  }
  const code = String(hash).padStart(3, '0');
  const echo = ARBITRARY_ECHOES[hash % ARBITRARY_ECHOES.length];

  return {
    path: normalized,
    sectorCode: `SEC-${code} // UNMAPPED ROUTE`,
    carrierNote: 'Requested destination is not broadcasting on this station.',
    echoFragment: `CARRIER ECHO [SEC-${code}] // "${echo}"`,
  };
}
