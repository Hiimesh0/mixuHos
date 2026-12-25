import React from 'react';
import styles from './ProductOverview.module.css';

export const ProductOverview: React.FC = () => {
  const pillars = [
    {
      label: 'Patient Identity',
      title: 'Single UHID Record Across Visits',
      desc: 'Every patient is registered once with a permanent UHID and Code128 barcode sticker. Subsequent outpatient visits, admissions, lab orders, and bills link back to that same record.',
    },
    {
      label: 'Ward & Bed Control',
      title: 'Synchronized Bed Occupancy & Tariffs',
      desc: 'Beds across General, Semi-Special, Deluxe, and ICU wards reflect live admission status. Discharging a patient updates bed availability and calculates stay days automatically.',
    },
    {
      label: 'Clinical Documentation',
      title: 'Structured Notes, Rounds & Templates',
      desc: 'Consultants and nursing staff record vitals, daily ward rounds, bedside procedures, OT notes, 2D Echo studies, and discharge summaries using standardized templates.',
    },
    {
      label: 'Billing & Accounts',
      title: 'Consolidated Invoicing & Financial Reports',
      desc: 'Advance deposits, part-payments, bed charges, doctor visit fees, and pharmacy items reconcile into itemized bills with PDF, Excel, and CSV accounting exports.',
    },
  ];

  return (
    <section id="overview" className="section section-subtle">
      <div className="container">
        <div className={styles.overviewGrid}>
          <div className={styles.overviewIntro}>
            <span className="section-eyebrow">Product Overview</span>
            <h2 className="section-title">
              Built for Connected Hospital Administration
            </h2>
            <p className="section-subtitle">
              In many clinics and multi-specialty hospitals, registration desks, wards, diagnostic rooms, and billing
              counters maintain separate registers. Mixu replaces fragmented spreadsheets and paper slips with one
              shared workflow.
            </p>
            <p className={styles.secondaryNote}>
              Each department sees the information relevant to its role, while administrators retain full visibility
              over active admissions, daily collections, and user activity logs.
            </p>
          </div>

          <div className={styles.pillarList}>
            {pillars.map((item) => (
              <div key={item.title} className={styles.pillarRow}>
                <div className={styles.pillarLabel}>{item.label}</div>
                <div className={styles.pillarContent}>
                  <h3 className={styles.pillarTitle}>{item.title}</h3>
                  <p className={styles.pillarDesc}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductOverview;
