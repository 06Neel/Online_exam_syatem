// Central UI configuration and design constants.
// Single source of truth for timings, durations, dimensions, FX, and UI strings.

export const UI_TIMINGS = {
  TOAST_DEFAULT_MS: 2600,
  TOAST_LONG_MS: 4500,
  TOAST_SHORT_MS: 1600,
  TOAST_FADE_MS: 320,
  CLIMB_TOAST_MS: 2200,
  CLIMB_FADE_MS: 450,
  CONFETTI_DURATION_MS: 3600,
  WAITING_TICKER_MS: 7000,
  REVEAL_TICKER_MS: 9000,
  LOCAL_TICKER_MS: 6000,
  HEARTBEAT_INTERVAL_MS: 20000,
  ACK_TIMEOUT_MS: 9000,
};

export const FX = {
  CONFETTI_COLORS: [
    "#ffd166",
    "#4cc9f0",
    "#3ddc97",
    "#ff7b8a",
    "#b388ff",
    "#ff9f1c",
  ],
  CONFETTI_DEFAULT_COUNT: 48,
  CONFETTI_HIGH_COUNT: 60,
  CONFETTI_LOW_COUNT: 34,
  CONFETTI_CELEBRATE_COUNT: 70,
  HAPTIC_START_PATTERN: [100, 60, 150],
};

export const QR_SIZES = {
  LOBBY: 132,
  MODAL: 168,
};

export const SESSION_STATUS_LABELS = {
  lobby: "Lobby",
  running: "Live",
  paused: "Paused",
  ended: "Finished",
};

export const LIVE_TIMERS_DEFAULT = {
  easy: 30,
  medium: 40,
  hard: 50,
  bossExtra: 10,
};
export const PRACTICE_TIMERS_DEFAULT = {
  easy: 45,
  medium: 60,
  hard: 75,
  bossExtra: 15,
};
export const REVEAL_SECONDS_DEFAULT = 8;
