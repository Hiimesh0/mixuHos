import React, { useState } from 'react';
import styles from './ModuleShowcase.module.css';

interface ModuleShowcaseProps {
  onOpenDemo?: () => void;
}

interface DepartmentItem {
  name: string;
  scope: string;
  summary: string;
}

interface DepartmentGroup {
  id: string;
  label: string;
  items: DepartmentItem[];
}

export const ModuleShowcase: React.FC<ModuleShowcaseProps> = ({ onOpenDemo }) => {
  const [activeTab, setActiveTab] = useState<string>('all');

  const groups: DepartmentGroup[] = [
    {
      id: 'frontoffice',
      label: 'Front Office & Inpatient',
      items: [
        {
          name: 'Patient Registration',
          scope: 'OPD Intake',
          summary: 'Register patients with auto-generated UHIDs, Referral By tracking, QR/barcode scanning, and Today’s Patients list.',
        },
        {
          name: 'Appointments',
          scope: 'Scheduling',
          summary: 'Manage consultant appointment queues, token ordering, visit status updates, and patient check-ins.',
        },
        {
          name: 'Admission & Discharge',
          scope: 'IPD & Beds',
          summary: 'Assign IPD numbers, allocate vacant beds by room type, track transfers, and release beds on discharge.',
        },
      ],
    },
    {
      id: 'clinical',
      label: 'Clinical & Diagnostics',
      items: [
        {
          name: 'Doctor Consultation',
          scope: 'OPD & Rounds',
          summary: 'Record clinical notes, vitals, past history, prescriptions, daily ward rounds, and bedside procedures.',
        },
        {
          name: 'Nursing Station',
          scope: 'Ward Care',
          summary: 'Monitor admitted patients by ward, record bedside nursing tasks, vitals, and shift handovers.',
        },
        {
          name: 'Laboratory',
          scope: 'Investigations',
          summary: 'Track ordered pathology and diagnostic tests, sample status, and structured investigation reports.',
        },
        {
          name: 'Echo Reports',
          scope: '2D Echo',
          summary: 'Structured 2D Echocardiography reporting with Indication field, chamber measurements, LVEF, and print preview.',
        },
      ],
    },
    {
      id: 'pharmacy_finance',
      label: 'Pharmacy, Billing & Admin',
      items: [
        {
          name: 'Pharmacy',
          scope: 'Dispensing',
          summary: 'Maintain medicine master directories, batch/stock references, and patient medication dispensing records.',
        },
        {
          name: 'Billing',
          scope: 'OPD & IPD',
          summary: 'Generate OPD invoices, advance deposit receipts, part-payment settlements, and consolidated IPD final bills.',
        },
        {
          name: 'Accounts',
          scope: 'Finance',
          summary: 'Track daily cash/card/UPI collections, expenses, cashier closings, refunds, and financial summaries.',
        },
        {
          name: 'Administration',
          scope: 'Masters & RBAC',
          summary: 'Configure roles, user accounts, doctors, room types, charge masters, audit logs, and demo requests.',
        },
      ],
    },
  ];

  const allItems = groups.flatMap((g) => g.items);
  const visibleItems =
    activeTab === 'all'
      ? allItems
      : groups.find((g) => g.id === activeTab)?.items || allItems;

  return (
    <section id="departments" className="section">
      <div className="container">
        <div className={styles.headerRow}>
          <div className="section-header-left" style={{ marginBottom: 0 }}>
            <span className="section-eyebrow">Hospital Departments</span>
            <h2 className="section-title">
              Modules Organized Around Hospital Operations
            </h2>
            <p className="section-subtitle">
              Each department operates within its own workspace while reading and updating the shared patient and billing ledger.
            </p>
          </div>
          {onOpenDemo && (
            <button type="button" className={styles.demoLinkBtn} onClick={onOpenDemo}>
              Request Department Walkthrough
            </button>
          )}
        </div>

        <div className={styles.filterBar} role="tablist" aria-label="Department groups">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            className={`${styles.filterBtn} ${activeTab === 'all' ? styles.filterActive : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Departments ({allItems.length})
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={activeTab === g.id}
              className={`${styles.filterBtn} ${activeTab === g.id ? styles.filterActive : ''}`}
              onClick={() => setActiveTab(g.id)}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className={styles.deptGrid}>
          {visibleItems.map((dept) => (
            <div key={dept.name} className={styles.deptCard}>
              <div className={styles.deptTop}>
                <h3 className={styles.deptName}>{dept.name}</h3>
                <span className={styles.deptScope}>{dept.scope}</span>
              </div>
              <p className={styles.deptSummary}>{dept.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ModuleShowcase;
