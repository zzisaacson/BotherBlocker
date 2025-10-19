/**
 * BotherBlocker - Service Worker
 * Handles background tasks and message passing
 */

import { getSettings, saveSettings, DEFAULT_SETTINGS } from '../shared/storage';
import { Message, MessageType } from '../shared/types';
import { DEBUG } from '../shared/constants';

/**
 * Initialize extension on install
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  log(`Extension installed: ${details.reason}`);

  if (details.reason === 'install') {
    // Set default settings on first install
    await saveSettings(DEFAULT_SETTINGS);
    log('Default settings initialized');
  }
});

/**
 * Handle messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message: any, sender, sendResponse) => {
  log(`Received message: ${message.type}`);

  // Handle badge update
  if (message.type === 'UPDATE_BADGE') {
    handleBadgeUpdate(message.count, sender.tab?.id);
    return false;
  }

  // Handle typed messages
  switch (message.type) {
    case MessageType.GET_SETTINGS:
      handleGetSettings(sendResponse);
      return true; // Keep channel open for async response

    case MessageType.UPDATE_SETTINGS:
      handleUpdateSettings(message.payload, sendResponse);
      return true;

    default:
      log(`Unknown message type: ${message.type}`);
      sendResponse({ error: 'Unknown message type' });
  }
});

/**
 * Handle get settings request
 */
async function handleGetSettings(sendResponse: (response: any) => void): Promise<void> {
  try {
    const settings = await getSettings();
    sendResponse({ success: true, settings });
  } catch (error) {
    log(`Error getting settings: ${error}`);
    sendResponse({ success: false, error: String(error) });
  }
}

/**
 * Handle update settings request
 */
async function handleUpdateSettings(
  newSettings: any,
  sendResponse: (response: any) => void
): Promise<void> {
  try {
    await saveSettings(newSettings);
    log('Settings updated');
    sendResponse({ success: true });

    // Reload all tabs to apply new settings
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.id) {
        chrome.tabs.reload(tab.id);
      }
    }
  } catch (error) {
    log(`Error updating settings: ${error}`);
    sendResponse({ success: false, error: String(error) });
  }
}

/**
 * Handle badge update
 */
function handleBadgeUpdate(count: number, tabId?: number): void {
  if (!tabId) return;

  const badgeText = count > 0 ? String(count) : '';

  chrome.action.setBadgeText({
    text: badgeText,
    tabId: tabId
  });

  chrome.action.setBadgeBackgroundColor({
    color: '#667eea', // Purple color matching the UI
    tabId: tabId
  });

  log(`Badge updated for tab ${tabId}: ${badgeText}`);
}

/**
 * Clear badge when tab is updated/navigated
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    chrome.action.setBadgeText({ text: '', tabId: tabId });
  }
});

/**
 * Debug logging
 */
function log(message: string): void {
  if (DEBUG) {
    console.log(`[BotherBlocker Service Worker] ${message}`);
  }
}

log('Service worker initialized');
