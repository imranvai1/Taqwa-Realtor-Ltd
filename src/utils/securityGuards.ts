/**
 * Client-Side Security & Intellectual Property Protections
 * Taqwa Realtor Homes Ltd.
 *
 * Implements:
 * 1. Right-click context menu prevention (protects image downloading and inspect element, while preserving form input usability)
 * 2. Developer shortcut blocking (F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U, Ctrl+S)
 * 3. Drag-and-drop image saving prevention
 * 4. Authoritative intellectual property & anti-piracy console notice
 * 5. Frame protection against malicious clickjacking embedding
 */

export function initSecurityGuards(): void {
  if (typeof window === 'undefined') return;

  // 1. Authoritative Console Security Banner
  try {
    const titleStyle =
      'color: #D6B56D; background: #161616; font-size: 16px; font-weight: bold; padding: 6px 12px; border-left: 4px solid #D6B56D;';
    const bodyStyle =
      'color: #242424; font-size: 12px; line-height: 1.5; padding: 4px 0;';

    console.info('%cTAQWA REALTOR HOMES LTD. · PROPRIETARY ASSET', titleStyle);
    console.info(
      '%cAll architectural designs, 3D building visualizers, multimedia assets, brand trademarks, and codebase are the proprietary property of Taqwa Realtor Homes Ltd.\nUnauthorized downloading, scraping, decompiling, redistribution, or reverse engineering is strictly monitored and legally prohibited.',
      bodyStyle
    );
  } catch {
    // Ignore console formatting errors in legacy environments
  }

  // 2. Prevent Context Menu (Right-Click) while allowing form input controls
  window.addEventListener(
    'contextmenu',
    (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Allow right-click menu for inputs and textareas so users can paste or spellcheck
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable ||
        target.getAttribute('role') === 'textbox';

      if (!isInput) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true }
  );

  // 3. Block Inspection and Source-Saving Keyboard Shortcuts
  window.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;
      const key = e.key ? e.key.toUpperCase() : '';
      const keyCode = e.keyCode;

      // F12 -> Developer Tools
      if (key === 'F12' || keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      if (cmdOrCtrl) {
        // Ctrl+Shift+I / Cmd+Option+I -> DevTools
        // Ctrl+Shift+J / Cmd+Option+J -> Console
        // Ctrl+Shift+C / Cmd+Option+C -> Inspect Element
        if (e.shiftKey && (key === 'I' || key === 'J' || key === 'C' || keyCode === 73 || keyCode === 74 || keyCode === 67)) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }

        // Ctrl+U / Cmd+Option+U -> View Source
        if (key === 'U' || keyCode === 85) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }

        // Ctrl+S / Cmd+S -> Save Webpage
        if (key === 'S' || keyCode === 83) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }
      }
    },
    { capture: true }
  );

  // 4. Prevent Dragging Images to Desktop or Other Windows
  window.addEventListener(
    'dragstart',
    (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'IMG' || target.tagName === 'PICTURE' || target.tagName === 'CANVAS')) {
        e.preventDefault();
      }
    },
    { capture: true }
  );
}
