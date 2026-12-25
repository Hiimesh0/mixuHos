import React from 'react';
import { Shield, FileText, Printer, Users, Wallet, Database } from 'lucide-react';
import styles from './FeatureHighlights.module.css';

export const FeatureHighlights: React.FC = () => {
  const capabilities = [
    {
      icon: <Shield size={18} />,
      title: 'Role-Based Access Control',
      description:
        'Assign roles such as Super Admin, Doctor, Nurse, Receptionist, Pharmacist, Lab Technician, and Accountant with page-level and action-level permissions.',
    },
    {
      icon: <Users size={18} />,
      title: 'Unified Patient Records',
      description:
        'Maintain one longitudinal patient profile indexed by UHID, linking outpatient visits, inpatient admissions, vitals, investigations, and discharge summaries.',
    },
    {
      icon: <FileText size={18} />,
      title: 'Department Workflows',
      description:
        'Coordinate queues and handoffs across registration, doctor consultations, nursing stations, OT entries, laboratory orders, and pharmacy dispensing.',
    },
    {
      icon: <Printer size={18} />,
      title: 'Print Preview & Multi-Format Export',
      description:
        'Preview bills, discharge cards, 2D Echo reports, certificates, and barcode stickers before printing, or export structured reports to PDF, Excel, and CSV.',
    },
    {
      icon: <Wallet size={18} />,
      title: 'Financial Management & Accounts',
      description:
        'Record advance deposits, part-payments, room tariffs, procedure charges, expenses, and payment-mode summaries across Cash, Card, and UPI.',
    },
    {
      icon: <Database size={18} />,
      title: 'Local Data Management',
      description:
        'Run locally on a Windows desktop installation or hospital LAN with persistent %APPDATA% storage, system health checks, and clean first-run initialization.',
    },
  ];

  return (
    <section id="capabilities" className="section section-subtle">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Product Capabilities</span>
          <h2 className="section-title">
            Designed for Daily Clinical and Administrative Reliability
          </h2>
          <p className="section-subtitle">
            Core system capabilities built into Mixu to support hospital staff without external spreadsheets or duplicate data entry.
          </p>
        </div>

        <div className={styles.capGrid}>
          {capabilities.map((cap) => (
            <div key={cap.title} className={styles.capItem}>
              <div className={styles.capIcon}>{cap.icon}</div>
              <h3 className={styles.capTitle}>{cap.title}</h3>
              <p className={styles.capDesc}>{cap.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureHighlights;
