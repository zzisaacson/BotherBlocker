/**
 * BotherBlocker - Popup Script
 */

import {
  getSettings,
  saveSettings,
  getSiteStatus,
  getDomainFromUrl,
  addToWhitelist,
  removeFromWhitelist,
  isTrustedDomain
} from '../shared/storage';
import { ExtensionSettings, BlockingLevel } from '../shared/types';

class PopupUI {
  private currentDomain: string = '';
  private settings: ExtensionSettings | null = null;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    // Get current tab domain
    await this.getCurrentTabDomain();

    // Load settings
    await this.loadSettings();

    // Load site status
    await this.loadSiteStatus();

    // Set up event listeners
    this.setupEventListeners();

    // Auto-refresh stats every 2 seconds
    setInterval(() => {
      this.loadSiteStatus();
    }, 2000);
  }

  private async getCurrentTabDomain(): Promise<void> {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.url) {
      this.currentDomain = getDomainFromUrl(tabs[0].url);
      const domainEl = document.getElementById('siteDomain');
      if (domainEl) {
        domainEl.textContent = this.currentDomain || 'Unknown';
      }
    }
  }

  private async loadSettings(): Promise<void> {
    this.settings = await getSettings();

    // Update UI
    const enabledToggle = document.getElementById('enabledToggle') as HTMLInputElement;
    const delaySlider = document.getElementById('delaySlider') as HTMLInputElement;
    const delayValue = document.getElementById('delayValue');
    const blockingLevel = document.getElementById('blockingLevel') as HTMLSelectElement;

    if (enabledToggle) enabledToggle.checked = this.settings.enabled;
    if (delaySlider) delaySlider.value = String(this.settings.delaySeconds);
    if (delayValue) delayValue.textContent = this.settings.delaySeconds.toFixed(1);
    if (blockingLevel) blockingLevel.value = this.settings.blockingLevel;

    // Update whitelist
    this.updateWhitelistUI();
  }

  private async loadSiteStatus(): Promise<void> {
    if (!this.currentDomain) return;

    const status = await getSiteStatus(this.currentDomain);
    const trusted = isTrustedDomain(this.currentDomain);
    const whitelisted = this.settings?.whitelistedDomains.includes(this.currentDomain);
    const globallyEnabled = this.settings?.enabled ?? true;

    const scriptsBlockedEl = document.getElementById('scriptsBlocked');
    const siteStatusEl = document.getElementById('siteStatus');

    // If extension is globally disabled, always show as disabled
    if (!globallyEnabled) {
      if (scriptsBlockedEl) scriptsBlockedEl.textContent = '0';
      if (siteStatusEl) {
        siteStatusEl.textContent = 'Disabled (Global)';
        siteStatusEl.style.color = '#6c757d';
      }
      return;
    }

    // If it's a trusted domain, show special status
    if (trusted) {
      if (scriptsBlockedEl) scriptsBlockedEl.textContent = '0';
      if (siteStatusEl) {
        siteStatusEl.textContent = 'Disabled (Trusted Site)';
        siteStatusEl.style.color = '#28a745'; // Green to indicate it's a good thing
      }
      return;
    }

    if (status) {
      if (scriptsBlockedEl) scriptsBlockedEl.textContent = String(status.scriptsBlocked);
      if (siteStatusEl) {
        // If whitelisted, show as Disabled
        if (whitelisted) {
          siteStatusEl.textContent = 'Disabled (Whitelisted)';
          siteStatusEl.style.color = '#6c757d';
        } else {
          siteStatusEl.textContent = status.enabled ? 'Active' : 'Inactive';
          siteStatusEl.style.color = status.enabled ? '#28a745' : '#dc3545';
        }
      }
    } else {
      if (scriptsBlockedEl) scriptsBlockedEl.textContent = '0';
      if (siteStatusEl) {
        if (whitelisted) {
          siteStatusEl.textContent = 'Disabled (Whitelisted)';
          siteStatusEl.style.color = '#6c757d';
        } else {
          siteStatusEl.textContent = 'Inactive';
          siteStatusEl.style.color = '#dc3545';
        }
      }
    }
  }

  private setupEventListeners(): void {
    // Enabled toggle - save immediately when changed (but don't reload)
    const enabledToggle = document.getElementById('enabledToggle') as HTMLInputElement;
    enabledToggle?.addEventListener('change', async () => {
      if (!this.settings) return;

      this.settings.enabled = enabledToggle.checked;
      await saveSettings(this.settings);

      // Update UI to show the change took effect
      await this.loadSiteStatus();

      // Show message that page needs reload to take effect
      const saveStatus = document.getElementById('saveStatus');
      if (saveStatus) {
        saveStatus.textContent = enabledToggle.checked ?
          'Extension enabled. Reload page to activate.' :
          'Extension disabled. Reload page to deactivate.';
        setTimeout(() => {
          saveStatus.textContent = '';
        }, 3000);
      }
    });

    // Delay slider
    const delaySlider = document.getElementById('delaySlider') as HTMLInputElement;
    const delayValue = document.getElementById('delayValue');

    delaySlider?.addEventListener('input', () => {
      if (delayValue) delayValue.textContent = parseFloat(delaySlider.value).toFixed(1);
    });

    // Save button
    const saveBtn = document.getElementById('saveBtn');
    saveBtn?.addEventListener('click', () => this.saveSettings());

    // Whitelist button
    const whitelistBtn = document.getElementById('whitelistBtn');
    whitelistBtn?.addEventListener('click', () => this.toggleWhitelist());
  }

  private async saveSettings(): Promise<void> {
    if (!this.settings) return;

    const delaySlider = document.getElementById('delaySlider') as HTMLInputElement;
    const blockingLevel = document.getElementById('blockingLevel') as HTMLSelectElement;

    // Note: enabled toggle is saved immediately on change, so we don't update it here
    this.settings.delaySeconds = parseFloat(delaySlider.value);
    this.settings.blockingLevel = blockingLevel.value as BlockingLevel;

    await saveSettings(this.settings);

    // Show save confirmation
    const saveStatus = document.getElementById('saveStatus');
    if (saveStatus) {
      saveStatus.textContent = 'Settings saved! Reloading page...';
      setTimeout(() => {
        saveStatus.textContent = '';
      }, 3000);
    }

    // Reload current tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.id) {
      chrome.tabs.reload(tabs[0].id);
    }
  }

  private async toggleWhitelist(): Promise<void> {
    if (!this.settings || !this.currentDomain) return;

    const isWhitelisted = this.settings.whitelistedDomains.includes(this.currentDomain);

    if (isWhitelisted) {
      await removeFromWhitelist(this.currentDomain);
    } else {
      await addToWhitelist(this.currentDomain);
    }

    // Reload settings
    await this.loadSettings();

    // Update button text
    const whitelistBtn = document.getElementById('whitelistBtn');
    if (whitelistBtn) {
      whitelistBtn.textContent = isWhitelisted ? 'Add to Whitelist' : 'Remove from Whitelist';
    }

    // Reload current tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.id) {
      chrome.tabs.reload(tabs[0].id);
    }
  }

  private updateWhitelistUI(): void {
    if (!this.settings) return;

    const whitelistList = document.getElementById('whitelistList');
    const whitelistBtn = document.getElementById('whitelistBtn');

    if (!whitelistList) return;

    // Clear list
    whitelistList.innerHTML = '';

    // Update button text
    const isCurrentWhitelisted = this.settings.whitelistedDomains.includes(this.currentDomain);
    if (whitelistBtn) {
      whitelistBtn.textContent = isCurrentWhitelisted ? 'Remove from Whitelist' : 'Add to Whitelist';
    }

    // Show whitelisted domains
    if (this.settings.whitelistedDomains.length === 0) {
      whitelistList.innerHTML = '<li class="empty-state">No whitelisted sites</li>';
      return;
    }

    this.settings.whitelistedDomains.forEach(domain => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span>${domain}</span>
        <button class="remove-btn" data-domain="${domain}">×</button>
      `;

      const removeBtn = li.querySelector('.remove-btn');
      removeBtn?.addEventListener('click', async () => {
        await removeFromWhitelist(domain);
        await this.loadSettings();
      });

      whitelistList.appendChild(li);
    });
  }
}

// Initialize popup when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new PopupUI());
} else {
  new PopupUI();
}
