# Chrome Web Store Permission Justifications

## Single Purpose
BotherBlocker's single purpose is to **block time-delayed JavaScript popups and overlay elements** that appear after a webpage has finished its initial load. This includes newsletter signup modals, sticky notification bars, cookie banners, paywall prompts, and other disruptive elements that interfere with the user's browsing experience.

---

## Storage Permission Justification

**Permission:** `storage`

**Why we need it:**
BotherBlocker uses Chrome's storage API to save user preferences and blocking statistics locally in the browser. This includes:

1. **User Settings**: Extension on/off state, blocking level preference (Mild/Medium/Aggressive/Maximum), activation delay timing, and manually whitelisted domains
2. **Per-Site Statistics**: Number of scripts, iframes, and overlays blocked on each website
3. **Cross-Device Sync**: Settings are stored in `chrome.storage.sync` to sync across the user's devices

**What we do NOT do:**
- We do not transmit any data to external servers
- We do not collect or track browsing history
- All data stays local to the user's browser
- Users can clear extension data at any time through Chrome settings

---

## Host Permissions Justification

**Permission:** `host_permissions: ["<all_urls>"]`

**Why we need it:**
BotherBlocker must run on every website the user visits to detect and block time-delayed popups and overlays. The extension cannot know in advance which sites will display annoying popups, so it needs permission to run on all URLs.

**How we use it:**
1. **Content Script Injection**: Our content script runs at `document_start` on all pages to intercept JavaScript execution and detect overlay elements
2. **DOM Monitoring**: We observe DOM changes to catch scripts and overlays that are injected after page load
3. **Script Blocking**: We override browser methods (createElement, appendChild, etc.) to prevent late-loading scripts from executing

**Built-in Protections:**
- Extension automatically disables on 120+ trusted domains (banks, government sites, healthcare providers, social media, .edu domains)
- Users can whitelist any site with one click
- All blocking happens locally - no data is transmitted

**What we do NOT do:**
- We do not read or collect user data from websites
- We do not modify website content except to remove popup/overlay elements
- We do not inject advertisements or promotional content
- We do not track which websites users visit

---

## Remote Code

**Do you use remote code?** NO

**Justification:**
BotherBlocker does NOT use any remote code. All code is packaged within the extension and reviewed by Chrome Web Store. We do not:
- Load external JavaScript files
- Fetch code from remote servers
- Use eval() or similar dynamic code execution
- Include any third-party libraries or frameworks that load remote code

The extension is completely self-contained and operates entirely offline once installed.

---

## Data Handling & Privacy

**User Data Collection:** NONE
- We do not collect, store, or transmit any user data
- We do not track browsing history
- We do not use analytics or telemetry
- We do not communicate with external servers

**Local Data Only:**
- All settings stored in `chrome.storage.sync` (local to browser, synced via Chrome if user has sync enabled)
- Per-site statistics stored in `chrome.storage.local` (never leaves the device)
- Users have full control to clear all extension data

---

## Summary

BotherBlocker is a privacy-focused, single-purpose extension that runs entirely locally in the user's browser. We need broad host permissions to block popups on all websites, but we do not collect, transmit, or sell any user data. The extension is transparent about what it does and gives users complete control through whitelisting and adjustable blocking levels.
