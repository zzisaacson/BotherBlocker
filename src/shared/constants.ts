/**
 * BotherBlocker - Shared Constants
 */

export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  SITE_STATUSES: 'siteStatuses'
} as const;

export const MIN_DELAY_SECONDS = 0.1;
export const MAX_DELAY_SECONDS = 10;
export const DEFAULT_DELAY_SECONDS = 0.1;

export const BLOCKED_ELEMENTS = {
  SCRIPT: 'script',
  IFRAME: 'iframe'
} as const;

/**
 * Trusted domains that are automatically whitelisted
 * These sites are known to have well-behaved UIs and/or require correctness
 */
export const TRUSTED_DOMAINS = [
  // Social Media
  // 'twitter.com',  // Commented out for testing
  // 'x.com',  // Commented out for testing
  'facebook.com',
  'instagram.com',
  'linkedin.com',
  'reddit.com',
  'youtube.com',
  'tiktok.com',
  'snapchat.com',
  'pinterest.com',
  'tumblr.com',
  'discord.com',
  'slack.com',
  'threads.net',

  // Banking & Finance
  'chase.com',
  'bankofamerica.com',
  'wellsfargo.com',
  'citi.com',
  'usbank.com',
  'capitalone.com',
  'americanexpress.com',
  'discover.com',
  'schwab.com',
  'fidelity.com',
  'vanguard.com',
  'etrade.com',
  'tdameritrade.com',
  'robinhood.com',
  'paypal.com',
  'venmo.com',
  'stripe.com',
  'square.com',
  'coinbase.com',

  // Healthcare
  'myhealth.va.gov',
  'tricare.mil',
  'kp.org',
  'anthem.com',
  'uhc.com',
  'aetna.com',
  'cigna.com',
  'humana.com',
  'bluecrossma.com',
  'bcbs.com',
  'cvs.com',
  'walgreens.com',
  'optum.com',

  // Government
  'irs.gov',
  'ssa.gov',
  'usa.gov',
  'usps.com',
  'dmv.ca.gov',
  'dmv.ny.gov',
  'login.gov',
  'healthcare.gov',

  // E-commerce (major trusted sites)
  'amazon.com',
  'ebay.com',
  'walmart.com',
  'target.com',
  'bestbuy.com',
  'homedepot.com',
  'lowes.com',
  'costco.com',
  'apple.com',
  'microsoft.com',

  // Education
  'edu',  // All .edu domains
  'blackboard.com',
  'canvas.instructure.com',
  'moodle.org',
  'coursera.org',
  'udemy.com',
  'khanacademy.org',

  // Email & Productivity
  'gmail.com',
  'outlook.com',
  'office.com',
  'office365.com',
  'google.com',
  'mail.yahoo.com',
  'protonmail.com',
  'mail.aol.com',
  'zoom.us',
  'webex.com',
  'teams.microsoft.com',
  'meet.google.com',

  // Cloud Storage & Services
  'drive.google.com',
  'dropbox.com',
  'onedrive.live.com',
  'icloud.com',
  'box.com',

  // Developer & Professional Tools
  'github.com',
  'gitlab.com',
  'bitbucket.org',
  'stackoverflow.com',
  'npmjs.com',
  'pypi.org',

  // Streaming (paid subscriptions, less likely to have annoying popups)
  'netflix.com',
  'hulu.com',
  'disneyplus.com',
  'max.com',
  'primevideo.com',
  'spotify.com',
  'music.apple.com',
  'music.youtube.com'
] as const;

export const DEBUG = false; // Set to true for console logging
