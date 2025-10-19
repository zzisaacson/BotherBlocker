/**
 * BotherBlocker - Core Script Blocking Logic
 */

import { BlockingLevel } from '../shared/types';
import { DEBUG, BLOCKED_ELEMENTS } from '../shared/constants';

export class ScriptBlocker {
  private isActive = false;
  private blockedScripts = 0;
  private blockedIframes = 0;
  private blockedOverlays = 0;
  private blockingLevel: BlockingLevel;
  private originalMethods: Map<string, any> = new Map();
  private mutationObserver: MutationObserver | null = null;
  // Save original setInterval before we block it
  private originalSetInterval = window.setInterval;

  constructor(blockingLevel: BlockingLevel = BlockingLevel.MEDIUM) {
    this.blockingLevel = blockingLevel;
  }

  /**
   * Activate script blocking
   */
  activate(): void {
    if (this.isActive) {
      this.log('Already active, skipping activation');
      return;
    }

    this.log('Activating script blocking');
    this.isActive = true;

    // Block new script injection
    this.overrideDocumentMethods();

    // Monitor DOM mutations
    this.setupMutationObserver();

    // Remove existing overlays and restore scroll
    this.removeOverlays();
    this.restoreScrolling();

    // Block popups and modals
    if (this.blockingLevel === BlockingLevel.MEDIUM ||
        this.blockingLevel === BlockingLevel.AGGRESSIVE ||
        this.blockingLevel === BlockingLevel.MAXIMUM) {
      this.blockPopups();
    }

    // Aggressive mode extras
    if (this.blockingLevel === BlockingLevel.AGGRESSIVE ||
        this.blockingLevel === BlockingLevel.MAXIMUM) {
      this.blockModals();
      this.freezeTimers();
    }

    // Maximum mode - nuclear option
    if (this.blockingLevel === BlockingLevel.MAXIMUM) {
      this.removeAnimatedOverlays();
      this.setupAggressiveOverlayMonitoring();
    }

    this.log('Script blocking activated');
  }

  /**
   * Deactivate script blocking (for whitelisted sites)
   */
  deactivate(): void {
    if (!this.isActive) return;

    this.log('Deactivating script blocking');
    this.restoreOriginalMethods();

    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }

    this.isActive = false;
    this.log('Script blocking deactivated');
  }

  /**
   * Override document methods to prevent script injection
   */
  private overrideDocumentMethods(): void {
    // Save original methods
    this.originalMethods.set('createElement', document.createElement);
    this.originalMethods.set('appendChild', Node.prototype.appendChild);
    this.originalMethods.set('insertBefore', Node.prototype.insertBefore);
    this.originalMethods.set('replaceChild', Node.prototype.replaceChild);

    // Override createElement
    const self = this;
    document.createElement = new Proxy(document.createElement, {
      apply(target, thisArg, args: any[]) {
        const tagName = args[0];

        if (self.shouldBlockElement(tagName)) {
          self.log(`Blocked createElement: ${tagName}`);
          if (tagName.toLowerCase() === 'script') {
            self.blockedScripts++;
          } else if (tagName.toLowerCase() === 'iframe') {
            self.blockedIframes++;
          }
          // Return a dummy element that does nothing
          return Reflect.apply(target, thisArg, ['div']);
        }

        return Reflect.apply(target, thisArg, args);
      }
    });

    // Override appendChild
    Node.prototype.appendChild = new Proxy(Node.prototype.appendChild, {
      apply(target, thisArg, args: any[]) {
        const node = args[0];

        if (self.shouldBlockNode(node)) {
          self.log(`Blocked appendChild: ${node.nodeName}`);
          if (node.nodeName.toLowerCase() === 'script') {
            self.blockedScripts++;
          } else if (node.nodeName.toLowerCase() === 'iframe') {
            self.blockedIframes++;
          }
          return node; // Return node but don't actually append it
        }

        return Reflect.apply(target, thisArg, args);
      }
    });

    // Override insertBefore
    Node.prototype.insertBefore = new Proxy(Node.prototype.insertBefore, {
      apply(target, thisArg, args: any[]) {
        const node = args[0];

        if (self.shouldBlockNode(node)) {
          self.log(`Blocked insertBefore: ${node.nodeName}`);
          if (node.nodeName.toLowerCase() === 'script') {
            self.blockedScripts++;
          } else if (node.nodeName.toLowerCase() === 'iframe') {
            self.blockedIframes++;
          }
          return node;
        }

        return Reflect.apply(target, thisArg, args);
      }
    });

    // Override replaceChild
    Node.prototype.replaceChild = new Proxy(Node.prototype.replaceChild, {
      apply(target, thisArg, args: any[]) {
        const newNode = args[0];

        if (self.shouldBlockNode(newNode)) {
          self.log(`Blocked replaceChild: ${newNode.nodeName}`);
          if (newNode.nodeName.toLowerCase() === 'script') {
            self.blockedScripts++;
          } else if (newNode.nodeName.toLowerCase() === 'iframe') {
            self.blockedIframes++;
          }
          return args[1]; // Return old node, don't replace
        }

        return Reflect.apply(target, thisArg, args);
      }
    });
  }

  /**
   * Restore original methods
   */
  private restoreOriginalMethods(): void {
    const createElement = this.originalMethods.get('createElement');
    const appendChild = this.originalMethods.get('appendChild');
    const insertBefore = this.originalMethods.get('insertBefore');
    const replaceChild = this.originalMethods.get('replaceChild');

    if (createElement) document.createElement = createElement;
    if (appendChild) Node.prototype.appendChild = appendChild;
    if (insertBefore) Node.prototype.insertBefore = insertBefore;
    if (replaceChild) Node.prototype.replaceChild = replaceChild;

    this.originalMethods.clear();
  }

  /**
   * Set up mutation observer to catch innerHTML/outerHTML script injection
   */
  private setupMutationObserver(): void {
    this.mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;

            // Check if it's a script or iframe
            if (this.shouldBlockElement(element.tagName)) {
              this.log(`MutationObserver removing: ${element.tagName}`);
              element.remove();

              if (element.tagName.toLowerCase() === 'script') {
                this.blockedScripts++;
                this.log(`Scripts blocked count: ${this.blockedScripts}`);
              } else if (element.tagName.toLowerCase() === 'iframe') {
                this.blockedIframes++;
                this.log(`Iframes blocked count: ${this.blockedIframes}`);
              }
            }

            // Check child elements (for innerHTML injections)
            const scripts = element.querySelectorAll('script');
            scripts.forEach((script) => {
              this.log('MutationObserver removing nested script');
              script.remove();
              this.blockedScripts++;
              this.log(`Scripts blocked count (nested): ${this.blockedScripts}`);
            });

            if (this.blockingLevel === BlockingLevel.MEDIUM || this.blockingLevel === BlockingLevel.AGGRESSIVE) {
              const iframes = element.querySelectorAll('iframe');
              iframes.forEach((iframe) => {
                this.log('MutationObserver removing nested iframe');
                iframe.remove();
                this.blockedIframes++;
              });
            }

            // Check if the added element is an overlay
            this.checkAndRemoveOverlay(element as HTMLElement);
          }
        });

        // Also check for attribute changes that might block scrolling
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          const target = mutation.target as HTMLElement;
          if (target === document.body || target === document.documentElement) {
            this.restoreScrolling();
          }
        }
      });
    });

    this.mutationObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style']
    });
  }

  /**
   * Block popup windows
   */
  private blockPopups(): void {
    this.originalMethods.set('windowOpen', window.open);

    window.open = new Proxy(window.open, {
      apply: (target, thisArg, args) => {
        this.log('Blocked window.open popup');
        return null;
      }
    });
  }

  /**
   * Block modal dialogs
   */
  private blockModals(): void {
    this.originalMethods.set('alert', window.alert);
    this.originalMethods.set('confirm', window.confirm);
    this.originalMethods.set('prompt', window.prompt);

    window.alert = () => { this.log('Blocked alert'); };
    window.confirm = () => { this.log('Blocked confirm'); return false; };
    window.prompt = () => { this.log('Blocked prompt'); return null; };
  }

  /**
   * Freeze new timers (aggressive mode)
   */
  private freezeTimers(): void {
    this.originalMethods.set('setTimeout', window.setTimeout);
    this.originalMethods.set('setInterval', window.setInterval);

    window.setTimeout = new Proxy(window.setTimeout, {
      apply: (target, thisArg, args) => {
        this.log('Blocked setTimeout');
        return 0;
      }
    });

    window.setInterval = new Proxy(window.setInterval, {
      apply: (target, thisArg, args) => {
        this.log('Blocked setInterval');
        return 0;
      }
    });
  }

  /**
   * Check if element should be blocked
   */
  private shouldBlockElement(tagName: string): boolean {
    const tag = tagName.toLowerCase();

    if (tag === BLOCKED_ELEMENTS.SCRIPT) {
      return true;
    }

    if (tag === BLOCKED_ELEMENTS.IFRAME) {
      return this.blockingLevel === BlockingLevel.MEDIUM || this.blockingLevel === BlockingLevel.AGGRESSIVE;
    }

    return false;
  }

  /**
   * Check if node should be blocked
   */
  private shouldBlockNode(node: Node): boolean {
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return false;
    }

    return this.shouldBlockElement((node as Element).tagName);
  }

  /**
   * Check if a single element is an overlay and remove it
   */
  private checkAndRemoveOverlay(element: HTMLElement): void {
    // Check if element matches overlay patterns
    const className = element.className?.toString().toLowerCase() || '';
    const id = element.id?.toLowerCase() || '';

    const overlayKeywords = ['overlay', 'backdrop', 'modal-bg', 'popup-overlay', 'lightbox'];
    const hasOverlayName = overlayKeywords.some(keyword =>
      className.includes(keyword) || id.includes(keyword)
    );

    if (hasOverlayName) {
      const styles = window.getComputedStyle(element);
      const position = styles.position;
      const zIndex = parseInt(styles.zIndex || '0');

      if ((position === 'fixed' || position === 'absolute') && zIndex > 100) {
        this.log(`Removing dynamically added overlay: ${element.className || element.id}`);
        element.remove();
        this.blockedOverlays++;
        return;
      }
    }

    // Check for high z-index elements that cover the screen
    const styles = window.getComputedStyle(element);
    const zIndex = parseInt(styles.zIndex || '0');
    const position = styles.position;

    if ((position === 'fixed' || position === 'absolute') && zIndex > 999) {
      const width = element.offsetWidth;
      const height = element.offsetHeight;

      if (width > window.innerWidth * 0.8 && height > window.innerHeight * 0.8) {
        this.log(`Removing high z-index overlay element`);
        element.remove();
        this.blockedOverlays++;
      }
    }
  }

  /**
   * Remove overlay elements that block interaction
   */
  private removeOverlays(): void {
    // Common class names and IDs used for overlays/backdrops
    const overlaySelectors = [
      // Generic overlay classes
      '[class*="overlay"]',
      '[class*="backdrop"]',
      '[class*="modal-background"]',
      '[class*="popup-overlay"]',
      '[class*="lightbox"]',

      // Generic overlay IDs
      '[id*="overlay"]',
      '[id*="backdrop"]',
      '[id*="modal-bg"]',

      // Common modal wrappers
      '[class*="modal-open"]',
      '[class*="modal-wrapper"]',
      '.fancybox-overlay',
      '.mfp-bg',
      '.swal-overlay',

      // Fixed/absolute positioned elements that might be overlays
      // We'll check these more carefully
    ];

    overlaySelectors.forEach(selector => {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
          const htmlElement = element as HTMLElement;

          // Check if it's likely an overlay (fixed/absolute, high z-index, covers screen)
          const styles = window.getComputedStyle(htmlElement);
          const position = styles.position;
          const zIndex = parseInt(styles.zIndex || '0');

          if ((position === 'fixed' || position === 'absolute') && zIndex > 100) {
            this.log(`Removing overlay element: ${selector}`);
            htmlElement.remove();
            this.blockedOverlays++;
          }
        });
      } catch (e) {
        // Invalid selector, skip
      }
    });

    // Also look for elements with very high z-index that cover the viewport
    const allFixedElements = document.querySelectorAll('[style*="fixed"], [style*="absolute"]');
    allFixedElements.forEach(element => {
      const htmlElement = element as HTMLElement;
      const styles = window.getComputedStyle(htmlElement);
      const zIndex = parseInt(styles.zIndex || '0');
      const width = htmlElement.offsetWidth;
      const height = htmlElement.offsetHeight;

      // If it's a large, high z-index element, it's probably an overlay
      if (zIndex > 999 && width > window.innerWidth * 0.8 && height > window.innerHeight * 0.8) {
        this.log(`Removing high z-index overlay element`);
        htmlElement.remove();
        this.blockedOverlays++;
      }
    });
  }

  /**
   * Restore scrolling by removing CSS that blocks it
   */
  private restoreScrolling(): void {
    const body = document.body;
    const html = document.documentElement;

    const forceScrollRestoration = () => {
      if (body) {
        // Aggressively force scroll restoration
        body.style.setProperty('overflow', 'auto', 'important');
        body.style.setProperty('overflow-y', 'auto', 'important');
        body.style.setProperty('position', '', 'important');
        body.style.setProperty('height', '', 'important');
        body.style.setProperty('max-height', '', 'important');

        this.log(`Body overflow: ${window.getComputedStyle(body).overflow}, all classes: ${body.className}`);

        // Remove common scroll-blocking classes
        const scrollBlockingClasses = [
          'modal-open',
          'no-scroll',
          'noscroll',
          'overflow-hidden',
          'lock-scroll',
          'scroll-lock',
          'blocked'
        ];

        scrollBlockingClasses.forEach(className => {
          if (body.classList.contains(className)) {
            this.log(`Removing scroll-blocking class: ${className}`);
            body.classList.remove(className);
          }
        });

        // Check for inline styles
        if (body.hasAttribute('style')) {
          const styleAttr = body.getAttribute('style') || '';
          if (styleAttr.includes('overflow')) {
            this.log(`Found inline overflow style: ${styleAttr}`);
          }
        }
      }

      if (html) {
        html.style.setProperty('overflow', 'auto', 'important');
        html.style.setProperty('overflow-y', 'auto', 'important');
        this.log(`HTML overflow: ${window.getComputedStyle(html).overflow}`);
      }
    };

    // Force immediately
    forceScrollRestoration();

    // Re-enable scrolling frequently to catch any attempts to block it
    // Use original setInterval so we don't block our own monitoring
    const scrollRestoreInterval = this.originalSetInterval.call(window, () => {
      if (!this.isActive) {
        clearInterval(scrollRestoreInterval);
        return;
      }
      forceScrollRestoration();
    }, 500); // Check every 500ms

    // Also listen for scroll events being prevented
    const preventScrollBlock = (e: Event) => {
      // Don't let anything prevent scrolling
    };

    window.addEventListener('scroll', preventScrollBlock, { passive: true });
    window.addEventListener('wheel', preventScrollBlock, { passive: true });
    window.addEventListener('touchmove', preventScrollBlock, { passive: true });
  }

  /**
   * Remove animated overlays (Maximum mode)
   * Aggressively detects and removes elements that overlay content
   */
  private removeAnimatedOverlays(): void {
    this.log('Maximum mode: Scanning for animated overlays');

    const allElements = document.querySelectorAll('*');
    const elementsToRemove: HTMLElement[] = [];

    allElements.forEach(element => {
      const htmlElement = element as HTMLElement;

      // Skip essential elements
      if (this.isEssentialElement(htmlElement)) {
        return;
      }

      const styles = window.getComputedStyle(htmlElement);
      const rect = htmlElement.getBoundingClientRect();

      // Check if element is an overlay candidate
      if (this.isLikelyOverlay(htmlElement, styles, rect)) {
        elementsToRemove.push(htmlElement);
      }
    });

    // Remove detected overlays
    elementsToRemove.forEach(element => {
      this.log(`Maximum mode: Removing overlay element: ${element.tagName}.${element.className}`);
      element.remove();
      this.blockedOverlays++;
    });

    this.log(`Maximum mode: Removed ${elementsToRemove.length} overlay elements`);
  }

  /**
   * Check if element is essential (should never be removed)
   */
  private isEssentialElement(element: HTMLElement): boolean {
    const tagName = element.tagName.toLowerCase();

    // Never remove these essential elements
    const essentialTags = ['html', 'head', 'body', 'main', 'article', 'section', 'nav', 'header', 'footer', 'form'];
    if (essentialTags.includes(tagName)) {
      return true;
    }

    // Don't remove elements with important roles
    const role = element.getAttribute('role');
    const essentialRoles = ['main', 'navigation', 'article', 'banner', 'dialog', 'alertdialog', 'form'];
    if (role && essentialRoles.includes(role)) {
      return true;
    }

    // Don't remove elements with these legitimate keywords
    const className = element.className?.toString().toLowerCase() || '';
    const id = element.id?.toLowerCase() || '';
    const legitimateKeywords = ['checkout', 'payment', 'cart'];

    if (legitimateKeywords.some(keyword => className.includes(keyword) || id.includes(keyword))) {
      return true;
    }

    return false;
  }

  /**
   * Heuristic to detect if element is likely an annoying overlay
   */
  private isLikelyOverlay(element: HTMLElement, styles: CSSStyleDeclaration, rect: DOMRect): boolean {
    const position = styles.position;
    const zIndex = parseInt(styles.zIndex || '0');
    const display = styles.display;
    const visibility = styles.visibility;
    const opacity = parseFloat(styles.opacity || '1');

    // Must be visible
    if (display === 'none' || visibility === 'hidden' || opacity === 0) {
      return false;
    }

    // Must be positioned (fixed or absolute)
    if (position !== 'fixed' && position !== 'absolute') {
      return false;
    }

    // Score-based system for overlay detection
    let overlayScore = 0;

    // High z-index is very suspicious
    if (zIndex > 9999) overlayScore += 35;
    else if (zIndex > 999) overlayScore += 20;
    else if (zIndex > 100) overlayScore += 5;

    // Fixed position covering viewport
    if (position === 'fixed') {
      const coversWidth = rect.width > window.innerWidth * 0.8;
      const coversHeight = rect.height > window.innerHeight * 0.8;

      if (coversWidth && coversHeight) overlayScore += 30;
      else if (coversWidth || coversHeight) overlayScore += 15;

      // Bottom/top bars that slide in (very common annoying pattern)
      const isBottomBar = rect.bottom >= window.innerHeight - 10 && rect.height > 50 && rect.height < 200;
      const isTopBar = rect.top <= 10 && rect.height > 50 && rect.height < 200;

      if ((isBottomBar || isTopBar) && rect.width > window.innerWidth * 0.9) {
        overlayScore += 40; // Strong signal for sticky bars
        this.log(`Detected ${isBottomBar ? 'bottom' : 'top'} bar: ${element.className}`);
      }
    }

    // Check for animations/transitions (common in popups)
    const hasAnimation = styles.animation !== 'none' && styles.animation !== '';
    const hasTransition = styles.transition !== 'none' && styles.transition !== '';
    if (hasAnimation || hasTransition) overlayScore += 10;

    // Semi-transparent background (common for modal backdrops)
    const bgColor = styles.backgroundColor;
    if (bgColor && bgColor.includes('rgba')) {
      const alphaMatch = bgColor.match(/rgba\([^)]*,\s*([0-9.]+)\)/);
      if (alphaMatch && parseFloat(alphaMatch[1]) < 0.9 && parseFloat(alphaMatch[1]) > 0) {
        overlayScore += 25; // Strong signal for backdrop overlays
      }
    }

    // Check class and ID names for ANNOYING overlay keywords (reduced list, more specific)
    const className = element.className?.toString().toLowerCase() || '';
    const id = element.id?.toLowerCase() || '';

    const annoyingKeywords = [
      'overlay', 'backdrop', 'lightbox', 'interstitial', 'paywall',
      'newsletter', 'cookie-banner', 'consent', 'gdpr', 'promo', 'promotion',
      'notification-bar', 'sticky-banner'
    ];

    const hasAnnoyingKeyword = annoyingKeywords.some(keyword =>
      className.includes(keyword) || id.includes(keyword)
    );
    if (hasAnnoyingKeyword) overlayScore += 20;

    // Check for marketing/signup language in text content
    const textContent = element.textContent?.toLowerCase() || '';
    const marketingPhrases = [
      'free access', 'sign up', 'subscribe', 'newsletter', 'get started',
      'create account', 'join now', 'register now', 'unlock'
    ];
    const hasMarketingText = marketingPhrases.some(phrase => textContent.includes(phrase));
    if (hasMarketingText && textContent.length > 50) {
      overlayScore += 25; // Strong signal for marketing prompts
      this.log(`Detected marketing language: "${textContent.substring(0, 50)}..."`);
    }

    // Centered elements with high z-index (common popup pattern) - reduced score
    const left = styles.left;
    const right = styles.right;
    const top = styles.top;
    const transform = styles.transform;

    const isCentered = (
      (left === '50%' || right === '50%' || top === '50%') ||
      transform.includes('translate')
    );
    if (isCentered && zIndex > 500) overlayScore += 15;

    // Elements that block pointer events to underlying content
    const pointerEvents = styles.pointerEvents;
    if (pointerEvents === 'auto' && position === 'fixed' && zIndex > 500) {
      overlayScore += 10;
    }

    // Threshold: 55+ points = likely an annoying overlay (slight reduction to catch marketing prompts)
    const isOverlay = overlayScore >= 55;

    // Log candidates with scores >= 40 for debugging
    if (overlayScore >= 40) {
      this.log(`${isOverlay ? 'REMOVING' : 'Candidate'} overlay (score: ${overlayScore}): ${element.tagName}.${className || id} - pos:${position}, z:${zIndex}, ${rect.width}x${rect.height}`);
    }

    return isOverlay;
  }

  /**
   * Set up aggressive monitoring for new overlays (Maximum mode)
   */
  private setupAggressiveOverlayMonitoring(): void {
    this.log('Maximum mode: Setting up aggressive overlay monitoring (every 500ms)');

    let scanCount = 0;

    // Use original setInterval so we don't block our own monitoring
    const scanInterval = this.originalSetInterval.call(window, () => {
      if (!this.isActive) {
        clearInterval(scanInterval);
        this.log('Maximum mode: Stopping aggressive monitoring');
        return;
      }

      scanCount++;
      if (scanCount <= 10 || scanCount % 10 === 0) {
        this.log(`Maximum mode: Periodic scan #${scanCount}`);
      }

      this.removeAnimatedOverlays();
    }, 500);
  }

  /**
   * Get blocking statistics
   */
  getStats() {
    return {
      blockedScripts: this.blockedScripts,
      blockedIframes: this.blockedIframes,
      blockedOverlays: this.blockedOverlays,
      isActive: this.isActive
    };
  }

  /**
   * Debug logging
   */
  private log(message: string): void {
    if (DEBUG) {
      console.log(`[BotherBlocker] ${message}`);
    }
  }
}
