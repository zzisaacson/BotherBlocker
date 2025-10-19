# BotherBlocker

A Chrome extension that prevents JavaScript from executing after the initial page load, blocking annoying timed popups, late-loading ads, and preventing layout shifts.

## Features

- **Timer-Based Blocking**: Allows pages to load normally, then blocks script execution after a configurable delay
- **Three Blocking Levels**:
  - **Mild**: Blocks only new scripts
  - **Medium**: Blocks scripts + iframes (popups/ads)
  - **Aggressive**: Blocks everything including modals and new timers
- **Per-Site Whitelist**: Disable blocking for specific domains
- **Real-time Stats**: See how many scripts were blocked on each site
- **Modern Manifest V3**: Built with the latest Chrome extension standards

## How It Works

BotherBlocker uses a hybrid approach:

1. **Initial Load Phase**: Allows normal page loading for 1-10 seconds (configurable)
2. **Blocking Phase**: After the delay:
   - Overrides DOM methods (`createElement`, `appendChild`, etc.) to prevent script injection
   - Uses MutationObserver to catch and remove scripts added via `innerHTML`
   - Optionally blocks `window.open`, iframes, modals, and timers

This approach lets the page function normally while blocking the annoying stuff that loads late.

## Installation

### Development Mode

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Build the extension**:
   ```bash
   npm run build
   ```

3. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

### Development with Hot Reload

```bash
npm run dev
```

This will watch for changes and rebuild automatically. You'll still need to reload the extension in Chrome manually.

## Usage

1. Click the BotherBlocker icon in your toolbar
2. Configure your settings:
   - **Enable/Disable**: Toggle the extension on/off globally
   - **Activation Delay**: Set how long to wait before blocking (1-10 seconds)
   - **Blocking Level**: Choose how aggressive the blocking should be
3. **Whitelist sites**: Add sites where you don't want blocking (e.g., your bank, SaaS apps)
4. Click "Save Settings" and the page will reload with new settings

## Project Structure

```
BotherBlocker/
├── manifest.json           # Extension manifest (V3)
├── src/
│   ├── background/
│   │   └── service-worker.ts    # Background service worker
│   ├── content/
│   │   ├── content-script.ts    # Main content script
│   │   └── script-blocker.ts    # Core blocking logic
│   ├── popup/
│   │   ├── popup.html           # Popup UI
│   │   ├── popup.ts             # Popup logic
│   │   └── popup.css            # Popup styles
│   └── shared/
│       ├── types.ts             # TypeScript types
│       ├── constants.ts         # Shared constants
│       └── storage.ts           # Storage utilities
├── icons/                       # Extension icons
└── dist/                        # Build output (gitignored)
```

## Technology Stack

- **Manifest V3** - Modern Chrome extension format
- **TypeScript** - Type safety
- **Vite** - Fast build tool with HMR
- **Chrome Extension APIs**:
  - `chrome.storage.sync` - Settings sync
  - `chrome.scripting` - Content script injection
  - `chrome.action` - Toolbar popup

## Known Limitations

1. **Already-Executing Scripts**: Cannot stop JavaScript that's already running
2. **Inline Event Handlers**: `onclick="..."` attributes from initial load still work
3. **Service Workers**: Cannot block page-level service workers
4. **Timing Sensitivity**: Sites with late-loading critical features may break

## Recommended Settings

- **News Sites**: Medium level, 2-3 second delay
- **E-commerce**: Mild level, 3-5 second delay
- **Social Media**: Medium level, 2-3 second delay
- **Web Apps/SaaS**: Add to whitelist (don't block)

## Development

### Build for Production

```bash
npm run build
```

### TypeScript Type Checking

```bash
npx tsc --noEmit
```

### Debugging

1. Enable debug mode in `src/shared/constants.ts`:
   ```typescript
   export const DEBUG = true;
   ```

2. Check browser console for logs:
   - Content script logs: Page console
   - Service worker logs: `chrome://extensions/` > "Service worker" link

## Contributing

Contributions welcome! Please feel free to submit issues and pull requests.

## License

MIT License - See LICENSE file for details

## Privacy

BotherBlocker:
- **Does NOT collect any data**
- **Does NOT make external requests**
- **Does NOT track your browsing**
- All processing happens locally in your browser

## Credits

Created with Claude Code by Anthropic
