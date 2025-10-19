/**
 * BotherBlocker - Shared Constants
 */

export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  SITE_STATUSES: 'siteStatuses'
} as const;

export const MIN_DELAY_SECONDS = 0.1;
export const MAX_DELAY_SECONDS = 10;
export const DEFAULT_DELAY_SECONDS = 1;

export const BLOCKED_ELEMENTS = {
  SCRIPT: 'script',
  IFRAME: 'iframe'
} as const;

export const DEBUG = true; // Set to true for console logging
