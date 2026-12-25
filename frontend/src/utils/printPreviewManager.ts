/**
 * Global Print Preview Interceptor for Mixu Hospital.
 * Intercepts `window.print()` calls so clicking any Print button or Ctrl+P opens an
 * interactive in-app Print Preview with a top "Print" toolbar first, and only triggers
 * the OS system print menu when the user clicks "Print" inside that preview.
 */

export const PRINT_PREVIEW_EVENT = 'mixu:open-print-preview';

let nativeWindowPrint: (() => void) | null = null;
let previewInterceptorInstalled = false;

export function installGlobalPrintPreview(): void {
  if (previewInterceptorInstalled || typeof window === 'undefined') {
    return;
  }
  previewInterceptorInstalled = true;
  nativeWindowPrint = window.print.bind(window);
  window.print = () => {
    window.dispatchEvent(new CustomEvent(PRINT_PREVIEW_EVENT));
  };
}

export function triggerSystemPrint(): void {
  if (typeof window === 'undefined') return;
  if (nativeWindowPrint) {
    nativeWindowPrint();
  }
}
