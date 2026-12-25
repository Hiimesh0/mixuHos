import React, { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { PRINT_PREVIEW_EVENT, triggerSystemPrint } from '../../../utils/printPreviewManager';
import styles from './PrintPreviewModal.module.css';

function buildSanitizedPreviewHtml(): string {
  const mainEl = document.querySelector('.appMainContent');
  if (!mainEl) return '<p>Nothing to preview.</p>';

  const clone = mainEl.cloneNode(true) as HTMLElement;

  // Sync live form values into cloned HTML attributes so edited values render in preview
  const origInputs = mainEl.querySelectorAll('input, textarea, select');
  const cloneInputs = clone.querySelectorAll('input, textarea, select');
  origInputs.forEach((orig, idx) => {
    const target = cloneInputs[idx];
    if (!target) return;
    if (orig instanceof HTMLInputElement && target instanceof HTMLInputElement) {
      if (orig.type === 'checkbox' || orig.type === 'radio') {
        if (orig.checked) target.setAttribute('checked', 'checked');
        else target.removeAttribute('checked');
      } else {
        target.setAttribute('value', orig.value);
      }
    } else if (orig instanceof HTMLTextAreaElement && target instanceof HTMLTextAreaElement) {
      target.textContent = orig.value;
    } else if (orig instanceof HTMLSelectElement && target instanceof HTMLSelectElement) {
      Array.from(target.options).forEach((opt, optIdx) => {
        if (orig.options[optIdx]?.selected) opt.setAttribute('selected', 'selected');
        else opt.removeAttribute('selected');
      });
    }
  });

  // Remove interactive action bars & non-printable toolbars from the preview sheet
  clone
    .querySelectorAll('[class*="bottomBarWrapper"], .no-print, [data-no-print="true"], button[aria-label*="Sign out"]')
    .forEach(el => el.remove());

  return clone.innerHTML;
}

export const PrintPreviewModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [docTitle, setDocTitle] = useState('Document Preview');

  useEffect(() => {
    const onOpenPreview = () => {
      setDocTitle(document.title || 'Mixu Hospital Document');
      setPreviewHtml(buildSanitizedPreviewHtml());
      setIsOpen(true);
    };
    window.addEventListener(PRINT_PREVIEW_EVENT, onOpenPreview);
    return () => window.removeEventListener(PRINT_PREVIEW_EVENT, onOpenPreview);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirmSystemPrint = () => {
    setIsOpen(false);
    setTimeout(() => {
      triggerSystemPrint();
    }, 60);
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Print Preview" data-testid="print-preview-modal">
      <div className={styles.toolbar}>
        <div className={styles.titleGroup}>
          <Printer size={18} color="#2dd4bf" />
          <div>
            <h2 className={styles.title}>Print Preview</h2>
            <div className={styles.subtitle}>Review layout before opening the system print dialog</div>
          </div>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.printBtn}
            onClick={handleConfirmSystemPrint}
            data-testid="confirm-system-print-btn"
          >
            <Printer size={16} />
            Print
          </button>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setIsOpen(false)}
          >
            <X size={15} />
            Close
          </button>
        </div>
      </div>

      <div className={styles.viewport}>
        <div className={styles.sheet}>
          <div className={styles.sheetHeader}>
            <span className={styles.sheetBrand}>Mixu Hospital — {docTitle}</span>
            <span className={styles.sheetMeta}>Generated: {new Date().toLocaleString('en-IN')}</span>
          </div>
          <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </div>
      </div>
    </div>
  );
};

export default PrintPreviewModal;
