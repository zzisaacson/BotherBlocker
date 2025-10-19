# BotherBlocker - Chrome Web Store Submission Summary

## ✅ Ready to Submit

### Required Files
- ✅ **Extension Package**: `BotherBlocker-v1.0.0.zip` (49 KB)
- ✅ **Screenshots**: 4 images in `screenshots/` folder (all 1280x800)
- ✅ **Store Listing**: `chrome-store-listing.md`
- ✅ **Permissions Justifications**: `chrome-store-justifications.md`

---

## Permissions Summary

### ✅ **Permissions We Use:**
1. **storage** - Save user settings and blocking statistics locally
2. **host_permissions: <all_urls>** - Run content script on all websites to block popups

### ❌ **Removed Unnecessary Permissions:**
- Removed `activeTab` (not needed)
- Removed `scripting` (not used)

This gives us the **minimum permissions** needed for functionality.

---

## Chrome Web Store Form Answers

### 1. Single Purpose
```
BotherBlocker's single purpose is to block time-delayed JavaScript popups and overlay elements that appear after a webpage has finished its initial load. This includes newsletter signup modals, sticky notification bars, cookie banners, paywall prompts, and other disruptive elements that interfere with the user's browsing experience.
```

### 2. Storage Permission Justification
```
BotherBlocker uses Chrome's storage API to save user preferences and blocking statistics locally in the browser. This includes:

1. User Settings: Extension on/off state, blocking level preference (Mild/Medium/Aggressive/Maximum), activation delay timing, and manually whitelisted domains
2. Per-Site Statistics: Number of scripts, iframes, and overlays blocked on each website
3. Cross-Device Sync: Settings are stored in chrome.storage.sync to sync across the user's devices

What we do NOT do:
- We do not transmit any data to external servers
- We do not collect or track browsing history
- All data stays local to the user's browser
- Users can clear extension data at any time through Chrome settings
```

### 3. Host Permissions Justification
```
BotherBlocker must run on every website the user visits to detect and block time-delayed popups and overlays. The extension cannot know in advance which sites will display annoying popups, so it needs permission to run on all URLs.

How we use it:
1. Content Script Injection: Our content script runs at document_start on all pages to intercept JavaScript execution and detect overlay elements
2. DOM Monitoring: We observe DOM changes to catch scripts and overlays that are injected after page load
3. Script Blocking: We override browser methods (createElement, appendChild, etc.) to prevent late-loading scripts from executing

Built-in Protections:
- Extension automatically disables on 120+ trusted domains (banks, government sites, healthcare providers, social media, .edu domains)
- Users can whitelist any site with one click
- All blocking happens locally - no data is transmitted

What we do NOT do:
- We do not read or collect user data from websites
- We do not modify website content except to remove popup/overlay elements
- We do not inject advertisements or promotional content
- We do not track which websites users visit
```

### 4. Remote Code Usage
**Do you use remote code?** NO

```
BotherBlocker does NOT use any remote code. All code is packaged within the extension and reviewed by Chrome Web Store. We do not:
- Load external JavaScript files
- Fetch code from remote servers
- Use eval() or similar dynamic code execution
- Include any third-party libraries or frameworks that load remote code

The extension is completely self-contained and operates entirely offline once installed.
```

---

## Store Listing Details

**Extension Name:** BotherBlocker

**Category:** Productivity

**Language:** English

**Short Description (132 chars):**
```
Block annoying popups, newsletters, and overlays that appear after page load. Take back control of your browsing experience.
```

**Full Description:**
See `chrome-store-listing.md` for the complete description.

**Privacy Policy:** NEEDED - See next steps below

**Screenshots:**
- `screenshots/screenshot-1.png` (1280x800)
- `screenshots/screenshot-2.png` (1280x800)
- `screenshots/screenshot-3.png` (1280x800)
- `screenshots/screenshot-4.png` (1280x800)

---

## Next Steps

### 1. Create Privacy Policy
You'll need to host a privacy policy on a public URL. Options:
- GitHub Pages (free, easy)
- Your own website
- Google Docs (set to public)

**Minimum requirements:**
- Explain what data you collect (none)
- Explain permissions usage
- Contact information

### 2. Submit to Chrome Web Store
1. Go to: https://chrome.google.com/webstore/devconsole
2. Pay $5 one-time developer fee (if first time)
3. Click "New Item"
4. Upload `BotherBlocker-v1.0.0.zip`
5. Fill in store listing using content from `chrome-store-listing.md`
6. Upload 4 screenshots from `screenshots/` folder
7. Copy/paste justifications from `chrome-store-justifications.md`
8. Add privacy policy URL
9. Submit for review

### 3. Review Timeline
- Initial review: Usually 1-3 days
- May request additional information
- Be responsive to reviewer questions

---

## Approval Likelihood: 80-85%

**Strong Points:**
- ✅ Clear, legitimate single purpose
- ✅ Minimal permissions (only storage + host_permissions)
- ✅ No data collection or tracking
- ✅ No remote code
- ✅ Built-in safeguards (120+ trusted domains)
- ✅ User controls (whitelist, blocking levels)
- ✅ Transparent about what it does

**Potential Concerns:**
- ⚠️ Broad host permissions (but well-justified)
- ⚠️ May break some sites (clearly disclosed)

**Mitigation:**
- Clear justifications provided
- Warning labels in UI ("may break sites")
- Multiple blocking levels for user control
- Automatic disabling on trusted domains

---

## Support Information

**Contact:**
- Buy Me a Coffee: https://buymeacoffee.com/botherblocker
- GitHub: (add if you create a repo)

**Version:** 1.0.0
**Last Updated:** October 2025
