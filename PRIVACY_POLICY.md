# Privacy Policy for BotherBlocker

**Last Updated:** October 18, 2025

## Overview

BotherBlocker ("we," "our," or "the extension") is committed to protecting your privacy. This privacy policy explains how BotherBlocker handles information when you use our Chrome browser extension.

**The short version:** BotherBlocker does not collect, store, transmit, or sell any of your personal data. Everything happens locally in your browser.

## Information We Do NOT Collect

BotherBlocker does **NOT** collect, store, or transmit:

- ❌ Browsing history
- ❌ Website content you view
- ❌ Personal information
- ❌ IP addresses
- ❌ Analytics or usage data
- ❌ Cookies or tracking identifiers
- ❌ Any data about which websites you visit

## Information Stored Locally

BotherBlocker stores the following information **locally in your browser only** using Chrome's built-in storage API:

### User Preferences (chrome.storage.sync)
- Extension enabled/disabled state
- Blocking level preference (Mild, Medium, Aggressive, or Maximum)
- Activation delay setting (0.1 to 10 seconds)
- List of manually whitelisted domains

*Note: Chrome's sync storage may sync these settings across your devices if you have Chrome Sync enabled in your browser. This sync is handled entirely by Google Chrome and is not controlled by BotherBlocker.*

### Per-Site Statistics (chrome.storage.local)
- Domain name of websites where blocking occurred
- Number of scripts, iframes, and overlays blocked per site
- Timestamp of when blocking was activated

*Note: This data never leaves your device and is only visible to you through the extension popup.*

## How We Use Browser Permissions

### Storage Permission
We use Chrome's `storage` permission to save your preferences and blocking statistics locally in your browser. This data is never transmitted to external servers.

### Host Permissions (Access to All Websites)
We request permission to run on all websites (`<all_urls>`) because:

1. **We cannot predict which sites will show annoying popups** - The extension needs to run on every site to detect and block time-delayed interruptions
2. **Detection happens in real-time** - Our content script monitors the page as it loads to intercept scripts and overlays
3. **Local processing only** - All blocking decisions are made locally in your browser

**What we do with this access:**
- ✅ Monitor DOM changes to detect popup elements
- ✅ Override JavaScript methods to block late-loading scripts
- ✅ Remove overlay elements that block content
- ✅ Restore scrolling functionality

**What we do NOT do:**
- ❌ Read or collect content from web pages
- ❌ Track which websites you visit
- ❌ Modify website content except to remove popups/overlays
- ❌ Inject advertisements or promotional material
- ❌ Transmit any data about your browsing

## Trusted Domains

BotherBlocker automatically disables itself on 120+ trusted domains to ensure these sites work properly. These include:

- Major banks and financial institutions
- Government websites
- Healthcare providers
- Social media platforms
- E-commerce sites
- All .edu educational domains
- Email and productivity tools

This list is hardcoded in the extension and cannot be modified remotely.

## Third-Party Services

BotherBlocker does **NOT**:
- Use third-party analytics services
- Include tracking pixels or beacons
- Load external scripts or resources
- Communicate with external servers
- Use remote code or configurations

The extension operates entirely offline once installed.

## Data Sharing

We do not share, sell, rent, or trade any information because **we do not collect any information** in the first place.

## Children's Privacy

BotherBlocker does not knowingly collect information from children or anyone else. The extension does not collect personal information from any users.

## Your Control Over Data

You have complete control over the data BotherBlocker stores locally:

- **View stored data:** Open the extension popup to see blocking statistics
- **Clear settings:** Change settings through the extension popup
- **Clear all data:** Remove the extension to delete all locally stored data
- **Manage whitelists:** Add or remove sites from your whitelist at any time

You can also clear all extension data through Chrome's settings:
1. Go to `chrome://settings/content/all`
2. Search for "BotherBlocker"
3. Click "Clear data"

## Changes to This Privacy Policy

We may update this privacy policy from time to time. The "Last Updated" date at the top of this policy indicates when it was last revised. Continued use of BotherBlocker after changes constitutes acceptance of the updated policy.

## Open Source

BotherBlocker's code may be made available for public review to demonstrate our commitment to transparency and privacy. You can verify that we do exactly what we say we do.

## Contact Information

If you have questions about this privacy policy or BotherBlocker's privacy practices, you can contact us at:

- **Support:** https://buymeacoffee.com/botherblocker
- **Developer:** BotherBlocker Team

## Your Consent

By using BotherBlocker, you consent to this privacy policy.

## Legal Compliance

BotherBlocker complies with applicable privacy laws including:
- General Data Protection Regulation (GDPR) - We don't collect personal data, so GDPR obligations are minimal
- California Consumer Privacy Act (CCPA) - We don't sell personal information because we don't collect it
- Chrome Web Store Developer Program Policies

## Summary

**What BotherBlocker Does:**
- ✅ Blocks annoying popups and overlays locally in your browser
- ✅ Saves your preferences locally
- ✅ Shows you statistics about what was blocked

**What BotherBlocker Does NOT Do:**
- ❌ Collect your personal information
- ❌ Track your browsing history
- ❌ Transmit any data to external servers
- ❌ Sell or share your data
- ❌ Use analytics or tracking

**We built BotherBlocker to make your browsing experience better, not to collect data about you.**

---

*This privacy policy is effective as of October 18, 2025.*
