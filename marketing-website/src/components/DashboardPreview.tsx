import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import styles from './DashboardPreview.module.css';
import { getHospitalAppUrl } from '../config';

type PreviewTab = 'registration' | 'ward' | 'accounts';

export const DashboardPreview: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('registration');
  const loginUrl = getHospitalAppUrl('#/login');

  const tabs: { id: PreviewTab; label: string }[] = [
    { id: 'registration', label: 'Patient Registration' },
    { id: 'ward', label: 'Ward & Bed Matrix' },
    { id: 'accounts', label: 'Billing & Accounts' },
  ];

  return (
    <section id="preview" className="section section-subtle">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Product Demonstration</span>
          <h2 className="section-title">
            Inside the Mixu Hospital Workspace
          </h2>
          <p className="section-subtitle">
            Explore how Mixu structures front-desk intake, bed allocation, and financial reporting inside the application.
          </p>
        </div>

        <div className={styles.showcaseFrame}>
          <div className={styles.showcaseToolbar}>
            <div className={styles.tabGroup} role="tablist" aria-label="Workspace previews">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  className={`${styles.tabBtn} ${activeTab === t.id ? styles.tabActive : ''}`}
                  onClick={() => setActiveTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <a href={loginUrl} className={styles.openAppLink}>
              <span>Open Hospital System</span>
              <ArrowRight size={15} />
            </a>
          </div>

          <div className={styles.showcaseBody}>
            {activeTab === 'registration' && (
              <div className={styles.previewPane}>
                <div className={styles.paneHeader}>
                  <div>
                    <h3 className={styles.paneTitle}>Patient Registration &amp; Today&apos;s Patients</h3>
                    <p className={styles.paneSub}>
                      Structured form layout for demographics, Reference By, UHID barcode generation, and date-filtered daily registrations.
                    </p>
                  </div>
                  <span className={styles.routeTag}>Route: #/patient-registration</span>
                </div>
                <div className={styles.fieldPreviewGrid}>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>UHID / Barcode Lookup</span>
                    <span className={styles.fieldValue}>Auto-generated UHID + Scan / Manual Entry</span>
                  </div>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Basic Information</span>
                    <span className={styles.fieldValue}>Name, Age/DOB, Gender, Contact, Reference By</span>
                  </div>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Record Protection</span>
                    <span className={styles.fieldValue}>Auto-lock after save with explicit Edit Record unlock</span>
                  </div>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Daily Queue</span>
                    <span className={styles.fieldValue}>Today&apos;s Patients (Asia/Kolkata) + All Patient History</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ward' && (
              <div className={styles.previewPane}>
                <div className={styles.paneHeader}>
                  <div>
                    <h3 className={styles.paneTitle}>Room Status &amp; Bed Allocation</h3>
                    <p className={styles.paneSub}>
                      Live ward filtering across All Beds, Occupied, and Vacant rooms with daily room tariff mapping.
                    </p>
                  </div>
                  <span className={styles.routeTag}>Route: #/room-status</span>
                </div>
                <div className={styles.wardGrid}>
                  <div className={styles.wardCard}>
                    <div className={styles.wardTop}>
                      <strong>General Ward</strong>
                      <span className={styles.statusVacant}>Tariff Configured</span>
                    </div>
                    <p className={styles.wardMeta}>Standard inpatient beds with admission &amp; discharge sync.</p>
                  </div>
                  <div className={styles.wardCard}>
                    <div className={styles.wardTop}>
                      <strong>Semi-Special &amp; Deluxe AC</strong>
                      <span className={styles.statusVacant}>Tariff Configured</span>
                    </div>
                    <p className={styles.wardMeta}>Room-tier daily charges automatically linked to Inpatient Bill.</p>
                  </div>
                  <div className={styles.wardCard}>
                    <div className={styles.wardTop}>
                      <strong>ICU &amp; ICCU</strong>
                      <span className={styles.statusVacant}>Tariff Configured</span>
                    </div>
                    <p className={styles.wardMeta}>Critical care bed tracking with consultant round and nursing logs.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'accounts' && (
              <div className={styles.previewPane}>
                <div className={styles.paneHeader}>
                  <div>
                    <h3 className={styles.paneTitle}>Accounts, Billing &amp; Export Engine</h3>
                    <p className={styles.paneSub}>
                      Reconcile deposits, inpatient bills, part-payments, and expenses with Print Preview and PDF/Excel/CSV export.
                    </p>
                  </div>
                  <span className={styles.routeTag}>Route: #/accounts</span>
                </div>
                <div className={styles.fieldPreviewGrid}>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Collection Breakdown</span>
                    <span className={styles.fieldValue}>Cash, Card, UPI, and Deposit Credit reconciliation</span>
                  </div>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Export Formats</span>
                    <span className={styles.fieldValue}>Print Preview, PDF, Excel (.xlsx), and CSV reports</span>
                  </div>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Inpatient Settlement</span>
                    <span className={styles.fieldValue}>Room stay + Dr. Visits + OT + Pharmacy - Advances</span>
                  </div>
                  <div className={styles.fieldBox}>
                    <span className={styles.fieldLabel}>Financial Controls</span>
                    <span className={styles.fieldValue}>Cashier closing records &amp; refund approval workflow</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPreview;
