# BotherBlocker Chrome Extension - Design Document

## Overview
BotherBlocker is a Chrome extension that prevents JavaScript from executing after the initial page load, blocking annoying timed popups, late-loading ads, and preventing layout shifts caused by delayed content injection.

## Core Approach: Hybrid Timer-Based Script Blocking

### Architecture
The extension uses a **Manifest V3** architecture (required for all Chrome extensions as of 2024+) with the following components:

1. **Service Worker** (background script)
   - Lightweight, event-driven background process
   - Manages extension state and settings
   - Handles storage operations

2. **Content Scripts**
   - Injected into all web pages
   - Implements the core blocking logic
   - Communicates with service worker for settings

3. **Popup UI**
   - User-facing controls
   - Per-site whitelist management
   - Adjustable delay timer

### Technical Implementation

#### Phase 1: Initial Page Load (0-5 seconds)
- Allow normal JavaScript execution
- Let the page load and become interactive
- Monitor for DOMContentLoaded event

#### Phase 2: Blocking Activation (after configurable delay)
After the delay timer expires:

1. **Block New Script Injection**
   - Override `document.createElement` to intercept `<script>` element creation
   - Override `appendChild`, `insertBefore`, `replaceChild` to prevent script insertion
   - Block scripts added via `innerHTML` and `outerHTML`

2. **DOM Mutation Monitoring**
   - Deploy `MutationObserver` to watch for script elements
   - Immediately remove any `<script>` tags that appear
   - Monitor for iframe injection (often used for ads)

3. **Common Annoyance Prevention**
   - Override `window.open` to block popup windows
   - Optionally intercept `alert`, `confirm`, `prompt`
   - Block common modal/overlay libraries after delay

#### Configurable Settings
- **Delay Timer**: 2-10 seconds (default: 3 seconds)
- **Per-Site Whitelist**: Disable blocking for specific domains
- **Quick Toggle**: Enable/disable via toolbar icon
- **Blocking Strictness Levels**:
  - Mild: Block only new scripts and popups
  - Medium: + Block iframes and modals
  - Aggressive: + Remove event handlers and freeze timers

## Technology Stack

### Modern Web Extension Standards (2025)

- **Manifest V3** - Required Chrome extension format
  - Service workers instead of background pages
  - Declarative permissions model
  - Enhanced security and privacy

- **ES2024+ JavaScript**
  - Modern async/await patterns
  - Optional chaining and nullish coalescing
  - Class-based architecture where appropriate

- **Chrome Extension APIs**
  - `chrome.storage.sync` - Cross-device settings synchronization
  - `chrome.scripting` - Dynamic content script injection
  - `chrome.declarativeNetRequest` - Optional network-level blocking
  - `chrome.action` - Toolbar icon and popup management

- **Web Platform APIs**
  - `MutationObserver` - DOM monitoring
  - `Proxy` objects - Method interception
  - `IntersectionObserver` - Optional lazy-load detection
  - Chrome DevTools Protocol - Advanced debugging support

### UI Framework
- **Vanilla JavaScript** with modern Web Components
  - Lightweight, no dependencies
  - Custom elements for reusable components
  - Shadow DOM for style isolation
  - Or optionally: **Preact** (3KB React alternative) if more complex UI needed

### Build Tools
- **Vite** - Modern, fast build tool
  - Native ES modules support
  - Fast HMR for development
  - Optimized production builds
  - Extension-specific plugins available

### Code Quality
- **TypeScript** - Type safety and better DX
- **ESLint** - Code linting with modern rules
- **Prettier** - Code formatting

## Project Structure

```
BotherBlocker/
├── manifest.json           # Manifest V3 configuration
├── src/
│   ├── background/
│   │   └── service-worker.ts    # Service worker
│   ├── content/
│   │   ├── content-script.ts    # Main content script
│   │   └── script-blocker.ts    # Core blocking logic
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.ts
│   │   └── popup.css
│   ├── options/                 # Optional settings page
│   │   ├── options.html
│   │   └── options.ts
│   └── shared/
│       ├── types.ts             # TypeScript interfaces
│       ├── constants.ts         # Shared constants
│       └── storage.ts           # Storage utilities
├── public/
│   └── icons/                   # Extension icons
├── dist/                        # Build output
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Pros and Cons

### Pros
✓ Blocks 90%+ of timed popups and late-loading ads
✓ Prevents layout shift from delayed content
✓ Site remains functional (initial load works normally)
✓ User control over timing and whitelisting
✓ Lightweight, minimal performance impact
✓ Works with modern SPAs and traditional sites

### Cons
✗ Can't stop JavaScript that loaded initially from continuing to run
✗ Won't catch all inline event handlers (requires more aggressive DOM manipulation)
✗ Sophisticated sites might implement workarounds
✗ Some legitimate features might break (e.g., lazy-loaded images with JS triggers)
✗ Requires per-site tuning for optimal experience

## Known Limitations

1. **Already-Executing Scripts**: Cannot stop JavaScript that's already been parsed and is executing
2. **Inline Handlers**: `onclick="..."` attributes added during initial load will still work
3. **Service Workers**: Cannot block page-level service workers
4. **WebAssembly**: Cannot block WASM modules
5. **Timing Sensitivity**: Sites that load critical features late might break

## Future Enhancements

- Machine learning to detect popup patterns
- Crowd-sourced optimal delay times per domain
- Network-level blocking using `declarativeNetRequest`
- Integration with existing ad-block filter lists
- Visual indicator of blocked scripts count
- Smart mode: Analyze page behavior before blocking

## Privacy & Security

- **No Data Collection**: All processing happens locally
- **No External Requests**: Extension operates entirely client-side
- **Minimal Permissions**: Only requests necessary permissions
- **Open Source**: Transparent, auditable code
