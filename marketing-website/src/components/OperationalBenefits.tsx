import React from 'react';
import { Lock, ShieldCheck, FileSearch, HardDrive } from 'lucide-react';
import styles from './OperationalBenefits.module.css';

export const OperationalBenefits: React.FC = () => {
  const controls = [
    {
      icon: <Lock size={18} />,
      title: 'Hashed Credentials & Session Authentication',
      detail:
        'User passwords are stored using Django PBKDF2-SHA256 password hashing rather than plaintext. Protected routes require an authenticated session token before hospital modules are accessible.',
    },
    {
      icon: <ShieldCheck size={18} />,
      title: 'Page-Level & Operation-Level RBAC',
      detail:
        'Access permissions are enforced per role across View, Create, Edit, Delete, Print, Export, and Approve actions. Staff only see and operate modules assigned to their role.',
    },
    {
      icon: <FileSearch size={18} />,
      title: 'Audit Trail & Controlled Demo Approval',
      detail:
        'Administrative actions, login events, and record changes are recorded in the system audit log. Demo requests submitted from the website require explicit administrator review before access is granted.',
    },
    {
      icon: <HardDrive size={18} />,
      title: 'Isolated Local Data & Backup Controls',
      detail:
        'Each desktop installation initializes its own clean data directory under the local user profile with file-locked JSON writes, separating hospital records from application binaries.',
    },
  ];

  return (
    <section id="security" className="section">
      <div className="container">
        <div className={styles.securityLayout}>
          <div className={styles.securityLeft}>
            <span className="section-eyebrow">Security &amp; Data Management</span>
            <h2 className="section-title">
              Access Control and Local Data Integrity by Design
            </h2>
            <p className="section-subtitle">
              Hospital records are never exposed on the public website. All clinical, patient, and financial operations
              remain behind authenticated role checks inside the hospital application.
            </p>
            <div className={styles.noteBox}>
              <strong>First-Time Installation Isolation:</strong> New desktop installations start with zero pre-loaded
              patient records, bills, or staff accounts and require creating an initial Hospital Administrator account.
            </div>
          </div>

          <div className={styles.controlList}>
            {controls.map((item) => (
              <div key={item.title} className={styles.controlRow}>
                <div className={styles.controlIcon}>{item.icon}</div>
                <div>
                  <h3 className={styles.controlTitle}>{item.title}</h3>
                  <p className={styles.controlDetail}>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OperationalBenefits;
