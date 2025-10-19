/**
 * BotherBlocker - Content Script
 * Runs on all web pages and manages script blocking
 */

import { ScriptBlocker } from './script-blocker';
import { getSettings, getDomainFromUrl, isWhitelisted, saveSiteStatus } from '../shared/storage';
import { DEBUG } from '../shared/constants';
import { SiteStatus } from '../shared/types';

class BotherBlockerContent {
  private blocker: ScriptBlocker | null = null;
  private domain: string;
  private activationTimer: number | null = null;
  // Save original timers before they get blocked
  private originalSetTimeout = window.setTimeout;
  private originalSetInterval = window.setInterval;

  constructor() {
    this.domain = getDomainFromUrl(window.location.href);
    this.log('Content script initialized');
    this.initialize();
  }

  /**
   * Initialize the extension
   */
  private async initialize(): Promise<void> {
    try {
      // Get settings
      const settings = await getSettings();

      // Check if extension is enabled globally
      if (!settings.enabled) {
        this.log('Extension disabled globally');
        return;
      }

      // Check if current domain is whitelisted
      const whitelisted = await isWhitelisted(this.domain);
      if (whitelisted) {
        this.log(`Domain ${this.domain} is whitelisted, skipping`);
        return;
      }

      // Create blocker instance
      this.blocker = new ScriptBlocker(settings.blockingLevel);

      // Set up activation timer
      const delayMs = settings.delaySeconds * 1000;
      this.log(`Setting activation timer for ${settings.delaySeconds} seconds`);

      // Wait for DOM to be ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.scheduleActivation(delayMs);
        });
      } else {
        this.scheduleActivation(delayMs);
      }

    } catch (error) {
      this.log(`Initialization error: ${error}`);
    }
  }

  /**
   * Schedule blocker activation after delay
   */
  private scheduleActivation(delayMs: number): void {
    this.activationTimer = window.setTimeout(() => {
      this.activate();
    }, delayMs);

    this.log(`Blocker will activate in ${delayMs}ms`);
  }

  /**
   * Activate the script blocker
   */
  private activate(): void {
    if (!this.blocker) {
      this.log('Blocker not initialized');
      return;
    }

    this.log('Activating blocker');
    this.blocker.activate();

    // Set up periodic stats reporting (start after 1 second to let some scripts get blocked first)
    // Use original timers so our own timers don't get blocked
    this.log('Setting up stats save timer');
    this.originalSetTimeout.call(window, () => {
      this.log('Stats save timer fired - calling saveSiteStatus');
      this.saveSiteStatus(); // First save after 1 second
      this.originalSetInterval.call(window, () => {
        this.log('Periodic stats save');
        this.saveSiteStatus();
      }, 2000); // Then update stats every 2 seconds
    }, 1000);
  }

  /**
   * Save current site status to storage
   */
  private async saveSiteStatus(): Promise<void> {
    if (!this.blocker) return;

    const stats = this.blocker.getStats();
    const totalBlocked = stats.blockedScripts + stats.blockedIframes + stats.blockedOverlays;

    const status: SiteStatus = {
      domain: this.domain,
      enabled: stats.isActive,
      scriptsBlocked: totalBlocked,
      activatedAt: Date.now()
    };

    this.log(`Saving stats: ${totalBlocked} total blocked (${stats.blockedScripts} scripts, ${stats.blockedIframes} iframes, ${stats.blockedOverlays} overlays), active: ${stats.isActive}`);
    await saveSiteStatus(status);

    // Update badge with total blocked count
    this.updateBadge(totalBlocked);
  }

  /**
   * Update the extension badge with blocked count
   */
  private updateBadge(count: number): void {
    chrome.runtime.sendMessage({
      type: 'UPDATE_BADGE',
      count: count
    }).catch(() => {
      // Ignore errors if service worker isn't ready
    });
  }

  /**
   * Debug logging
   */
  private log(message: string): void {
    if (DEBUG) {
      console.log(`[BotherBlocker Content] ${message}`);
    }
  }
}

// Initialize when script loads
new BotherBlockerContent();
