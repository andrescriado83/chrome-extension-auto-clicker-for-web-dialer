/**
 * Interpreter Dialer Auto-Answer — Content Script v1.2
 *
 * Strategy 1 (PRIMARY): Color-change detection
 *   Watches SVG <rect> and other elements for fill/background-color
 *   transitioning from turquoise (#33c7a9) into orange/yellow range.
 *   The answer button SVG changes color when a call comes in.
 *   Uses MutationObserver on style/fill attribute changes +
 *   a 150ms polling fallback for Angular [ngStyle] bindings.
 *
 * Strategy 2 (SECONDARY): Text matching
 *   MutationObserver watches for any new DOM element whose
 *   visible text contains "Click to Answer" (case-insensitive).
 *
 * Both strategies are deduplicated by WeakSet — only one click per element.
 */

(function () {
  'use strict';

  // ── State ────────────────────────────────────────────────────────────────
  let autoClickerEnabled = true;
  const clickedElements = new WeakSet();
  let colorCheckInterval = null;

  // ── Helpers ──────────────────────────────────────────────────────────────

  /** Parse a hex color like #33c7a9 into { r, g, b } */
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.substring(0, 2), 16),
      g: parseInt(clean.substring(2, 4), 16),
      b: parseInt(clean.substring(4, 6), 16),
    };
  }

  /** Parse an rgb(...) / rgba(...) string into { r, g, b } */
  function parseRgbString(str) {
    const m = str.match(/(\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return null;
    return { r: parseInt(m[1]), g: parseInt(m[2]), b: parseInt(m[3]) };
  }

  /** True if color is in the orange/yellow range (the "ringing" color) */
  function isOrangeOrYellow(r, g, b) {
    // Orange: high R, medium-high G, low B  e.g. rgb(255,140,0)
    // Yellow: high R, high G, low B         e.g. rgb(255,200,0)
    // Amber:  r>180, g>80, b<100
    return r > 180 && g > 80 && b < 100;
  }

  /** Resolve computed fill for an SVG element */
  function getSvgFill(el) {
    // Check inline style first (Angular sets style.fill)
    const inlineStyle = el.getAttribute('style') || '';
    const styleMatch = inlineStyle.match(/fill:\s*([^;]+)/);
    if (styleMatch) return styleMatch[1].trim();
    // Then attribute
    const fillAttr = el.getAttribute('fill');
    if (fillAttr) return fillAttr.trim();
    // Finally computed style
    try {
      return window.getComputedStyle(el).fill || '';
    } catch (_) {
      return '';
    }
  }

  /** Show a brief on-screen toast notification */
  function showToast(msg) {
    const el = document.createElement('div');
    el.textContent = msg;
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: '2147483647',
      background: 'rgba(0,0,0,0.82)',
      color: '#fff',
      padding: '10px 18px',
      borderRadius: '8px',
      fontSize: '13px',
      fontFamily: 'sans-serif',
      pointerEvents: 'none',
      transition: 'opacity 0.4s ease',
      opacity: '1',
    });
    document.body.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; }, 2800);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3400);
  }

  // ── Click handler ────────────────────────────────────────────────────────

  function performClick(el, reason) {
    if (!autoClickerEnabled) return;
    if (clickedElements.has(el)) return;
    clickedElements.add(el);

    setTimeout(function () {
      try {
        el.click();
        var label = (el.textContent || '').trim().slice(0, 40) || el.tagName;
        console.log('[AutoAnswer] ✅ Clicked (' + reason + '): "' + label + '"');
        showToast('📞 Auto-answered call!');
      } catch (e) {
        console.warn('[AutoAnswer] Click failed:', e);
      }
    }, 50);
  }

  // ── Strategy 2: Text matching via MutationObserver ───────────────────────

  function findAnswerButtonByText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    var node;
    while ((node = walker.nextNode())) {
      if (clickedElements.has(node)) continue;
      var tag = node.tagName.toLowerCase();
      var isClickable = ['button', 'a', 'div', 'span', 'li'].indexOf(tag) !== -1
        || node.getAttribute('role') === 'button'
        || (node.style && node.style.cursor === 'pointer');
      if (!isClickable) continue;

      var text = (node.textContent || '').trim().toLowerCase();
      var aria = (node.getAttribute('aria-label') || '').toLowerCase();
      var title = (node.getAttribute('title') || '').toLowerCase();

      if (
        text.indexOf('click to answer') !== -1 ||
        aria.indexOf('click to answer') !== -1 ||
        aria.indexOf('answer') !== -1 ||
        title.indexOf('answer') !== -1
      ) {
        return node;
      }
    }
    return null;
  }

  var domObserver = new MutationObserver(function (mutations) {
    if (!autoClickerEnabled) return;
    for (var i = 0; i < mutations.length; i++) {
      var mutation = mutations[i];
      for (var j = 0; j < mutation.addedNodes.length; j++) {
        var added = mutation.addedNodes[j];
        if (added.nodeType !== Node.ELEMENT_NODE) continue;
        var found = findAnswerButtonByText(added);
        if (found) { performClick(found, 'text'); return; }
      }
    }
  });

  // ── Strategy 1: Color-change detection ───────────────────────────────────

  /**
   * Scan all SVG fill-bearing elements to see if any have turned
   * orange/yellow. When found, walk up the DOM to find the
   * nearest clickable ancestor and click it.
   */
  function scanSvgColors() {
    if (!autoClickerEnabled) return;

    var candidates = document.querySelectorAll('rect, circle, ellipse, path, polygon, use, svg');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (clickedElements.has(el)) continue;

      var fillValue = getSvgFill(el);
      if (!fillValue || fillValue === 'none') continue;

      var r, g, b;
      if (fillValue.charAt(0) === '#' && fillValue.length >= 7) {
        var rgb = hexToRgb(fillValue);
        r = rgb.r; g = rgb.g; b = rgb.b;
      } else if (fillValue.indexOf('rgb') === 0) {
        var parsed = parseRgbString(fillValue);
        if (!parsed) continue;
        r = parsed.r; g = parsed.g; b = parsed.b;
      } else {
        continue;
      }

      if (isOrangeOrYellow(r, g, b)) {
        var clickTarget = findClickableAncestor(el);
        if (clickTarget && !clickedElements.has(clickTarget)) {
          console.log('[AutoAnswer] 🎨 Color change detected: fill=' + fillValue);
          performClick(clickTarget, 'color-change');
          return;
        }
      }
    }
  }

  /** Walk up DOM to find a button/anchor/[role=button] ancestor within 8 levels */
  function findClickableAncestor(el) {
    var node = el;
    for (var i = 0; i < 8; i++) {
      if (!node || node === document.body) break;
      var tag = node.tagName.toLowerCase();
      if (
        tag === 'button' ||
        tag === 'a' ||
        node.getAttribute('role') === 'button' ||
        typeof node.onclick === 'function' ||
        node.getAttribute('ng-click') ||
        node.getAttribute('(click)')
      ) {
        return node;
      }
      node = node.parentElement;
    }
    // Fallback: return the SVG root or parent
    return el.closest('svg') || el.parentElement;
  }

  // MutationObserver that catches attribute changes on SVG elements
  var svgObserver = new MutationObserver(function (mutations) {
    if (!autoClickerEnabled) return;
    for (var i = 0; i < mutations.length; i++) {
      var mutation = mutations[i];
      if (mutation.type !== 'attributes') continue;
      var el = mutation.target;
      if (!el || clickedElements.has(el)) continue;
      var fill = getSvgFill(el);
      if (!fill || fill === 'none') continue;
      var r, g, b;
      if (fill.charAt(0) === '#' && fill.length >= 7) {
        var rgb = hexToRgb(fill);
        r = rgb.r; g = rgb.g; b = rgb.b;
      } else if (fill.indexOf('rgb') === 0) {
        var p = parseRgbString(fill);
        if (!p) continue;
        r = p.r; g = p.g; b = p.b;
      } else {
        continue;
      }
      if (isOrangeOrYellow(r, g, b)) {
        var clickTarget = findClickableAncestor(el);
        if (clickTarget && !clickedElements.has(clickTarget)) {
          console.log('[AutoAnswer] 🎨 SVG attr change: fill=' + fill);
          performClick(clickTarget, 'svg-attr-change');
          return;
        }
      }
    }
  });

  // ── Initialization ───────────────────────────────────────────────────────

  function startObservers() {
    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
    svgObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'fill', 'class'],
      subtree: true,
    });
    colorCheckInterval = setInterval(scanSvgColors, 150);
    console.log('[AutoAnswer] 👀 Observers started (color-change + text)');
  }

  function stopObservers() {
    domObserver.disconnect();
    svgObserver.disconnect();
    if (colorCheckInterval) {
      clearInterval(colorCheckInterval);
      colorCheckInterval = null;
    }
    console.log('[AutoAnswer] 🛑 Observers stopped');
  }

  // ── Storage sync ─────────────────────────────────────────────────────────

  chrome.storage.local.get(['autoClickerEnabled'], function (result) {
    autoClickerEnabled = result.autoClickerEnabled !== false; // default true
    console.log('[AutoAnswer] Init: enabled=' + autoClickerEnabled);
    if (autoClickerEnabled) startObservers();
  });

  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area !== 'local' || !('autoClickerEnabled' in changes)) return;
    autoClickerEnabled = changes.autoClickerEnabled.newValue;
    console.log('[AutoAnswer] State changed: enabled=' + autoClickerEnabled);
    if (autoClickerEnabled) {
      startObservers();
    } else {
      stopObservers();
    }
  });

})();
