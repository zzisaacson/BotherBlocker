/**
 * BotherBlocker - Storage Utilities
 */

import { ExtensionSettings, DEFAULT_SETTINGS, SiteStatus } from './types';
import { STORAGE_KEYS } from './constants';

// Re-export DEFAULT_SETTINGS for convenience
export { DEFAULT_SETTINGS } from './types';

/**
 * Get extension settings from storage
 */
export async function getSettings(): Promise<ExtensionSettings> {
  const result = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
  return result[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS;
}

/**
 * Save extension settings to storage
 */
export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.sync.set({
    [STORAGE_KEYS.SETTINGS]: settings
  });
}

/**
 * Update partial settings
 */
export async function updateSettings(partial: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const current = await getSettings();
  const updated = { ...current, ...partial };
  await saveSettings(updated);
  return updated;
}

/**
 * Get site status for a specific domain
 */
export async function getSiteStatus(domain: string): Promise<SiteStatus | null> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SITE_STATUSES);
  const statuses = result[STORAGE_KEYS.SITE_STATUSES] || {};
  const status = statuses[domain] || null;
  console.log(`[Storage] Retrieved site status for ${domain}:`, status);
  return status;
}

/**
 * Save site status
 */
export async function saveSiteStatus(status: SiteStatus): Promise<void> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SITE_STATUSES);
  const statuses = result[STORAGE_KEYS.SITE_STATUSES] || {};
  statuses[status.domain] = status;
  await chrome.storage.local.set({
    [STORAGE_KEYS.SITE_STATUSES]: statuses
  });
  console.log(`[Storage] Saved site status for ${status.domain}:`, status);
}

/**
 * Check if a domain is whitelisted
 */
export async function isWhitelisted(domain: string): Promise<boolean> {
  const settings = await getSettings();
  return settings.whitelistedDomains.includes(domain);
}

/**
 * Add domain to whitelist
 */
export async function addToWhitelist(domain: string): Promise<void> {
  const settings = await getSettings();
  if (!settings.whitelistedDomains.includes(domain)) {
    settings.whitelistedDomains.push(domain);
    await saveSettings(settings);
  }
}

/**
 * Remove domain from whitelist
 */
export async function removeFromWhitelist(domain: string): Promise<void> {
  const settings = await getSettings();
  settings.whitelistedDomains = settings.whitelistedDomains.filter(d => d !== domain);
  await saveSettings(settings);
}

/**
 * Get current domain from URL
 */
export function getDomainFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return '';
  }
}
