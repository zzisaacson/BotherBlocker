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
chrome.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
  log(`Received message: ${message.type}`);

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
 * Debug logging
 */
function log(message: string): void {
  if (DEBUG) {
    console.log(`[BotherBlocker Service Worker] ${message}`);
  }
}

log('Service worker initialized');
