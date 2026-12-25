import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import styles from './FAQSection.module.css';

interface FAQItem {
  q: string;
  a: string;
}

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      q: 'How is Mixu Hospital deployed?',
      a: 'Mixu runs as a standalone Windows desktop application with a bundled local backend and persistent data directory, or on a hospital local area network (LAN). Each fresh desktop installation starts with clean operational data and creates its own administrator account on first launch.',
    },
    {
      q: 'Does Mixu require an active internet connection for daily hospital work?',
      a: 'No. Because the desktop installation bundles both the frontend interface and the local Django backend, patient registration, admissions, clinical notes, billing, and print previews operate without external internet access.',
    },
    {
      q: 'How are hospital modules linked to prevent missed charges?',
      a: 'Admissions, daily consultant visits, bedside procedures, OT logs, investigations, and advance deposits link to the patient’s UHID and IPD record. When preparing the Inpatient Bill, recorded charges and deposits are aggregated into one itemized statement.',
    },
    {
      q: 'How does user access control work across departments?',
      a: 'Administrators define roles and assign page-level and action-level permissions (View, Create, Edit, Delete, Print, Export, and Approve). Unauthenticated visitors cannot access hospital routes, and staff only see modules permitted for their role.',
    },
    {
      q: 'What print and export formats are supported?',
      a: 'Documents such as bills, discharge summaries, 2D Echo reports, medical certificates, and UHID barcode labels open in an in-app Print Preview before triggering the system print dialog. Accounts and operational reports also export to PDF, Excel, and CSV.',
    },
  ];

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Questions &amp; Answers</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-subtitle">
            Practical details on installation, offline operation, role permissions, and reporting.
          </p>
        </div>

        <div className={styles.faqList}>
          {faqs.map((f, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={f.q} className={styles.faqItem}>
                <button
                  type="button"
                  className={styles.faqQuestion}
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                >
                  <span>{f.q}</span>
                  {isOpen ? (
                    <ChevronUp size={18} className={styles.chevron} />
                  ) : (
                    <ChevronDown size={18} className={styles.chevron} />
                  )}
                </button>
                {isOpen && <div className={styles.faqAnswer}>{f.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
