import React from 'react';
import { ArrowRight } from 'lucide-react';
import { WorldMapBackground } from './WorldMapBackground';
import { getHospitalAppUrl } from '../config';
import styles from './Hero.module.css';

interface HeroProps {
  onOpenDemo: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenDemo }) => {
  const loginUrl = getHospitalAppUrl('#/login');

  const workflowStages = [
    {
      step: '01',
      title: 'Patient Registration & UHID',
      detail: 'Issue permanent UHIDs, print barcode labels, and record demographics and referral sources.',
    },
    {
      step: '02',
      title: 'Appointments & Doctor Consultation',
      detail: 'Manage outpatient queues, clinical histories, vitals, prescriptions, and standard templates.',
    },
    {
      step: '03',
      title: 'Admissions, Nursing & Ward Matrix',
      detail: 'Allocate beds across ICU, Deluxe, and General wards, log doctor rounds, and track nursing tasks.',
    },
    {
      step: '04',
      title: 'Diagnostics, Pharmacy & Accounts',
      detail: 'Process lab orders, 2D Echo reports, medicine dispensing, itemized bills, and financial ledgers.',
    },
  ];

  return (
    <section id="top" className={styles.heroSection}>
      <WorldMapBackground />

      <div className={`container ${styles.heroGrid}`}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>Mixu Hospital Management System</span>
          <h1 className={styles.title}>
            Structured Hospital Operations, Clinical Records &amp; Billing
          </h1>
          <p className={styles.subtitle}>
            A unified hospital software platform connecting front-desk registration, outpatient and inpatient care,
            diagnostic reporting, pharmacy dispensing, and accounts in one locally hosted or networked workspace.
          </p>

          <div className={styles.ctaGroup}>
            <a href={loginUrl} className={styles.primaryCta}>
              <span>Open Hospital System</span>
              <ArrowRight size={17} />
            </a>
            <button
              type="button"
              className={styles.secondaryCta}
              onClick={onOpenDemo}
            >
              Book a Demo
            </button>
          </div>

          <div className={styles.quickFacts}>
            <div className={styles.factItem}>
              <span className={styles.factLabel}>Architecture</span>
              <span className={styles.factValue}>OPD, IPD, OT &amp; Accounts</span>
            </div>
            <div className={styles.factItem}>
              <span className={styles.factLabel}>Access Control</span>
              <span className={styles.factValue}>Role-Based Permissions</span>
            </div>
            <div className={styles.factItem}>
              <span className={styles.factLabel}>Deployment</span>
              <span className={styles.factValue}>Desktop &amp; Local Network</span>
            </div>
          </div>
        </div>

        <div className={styles.heroPanel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Hospital Operational Flow</span>
            <span className={styles.panelMeta}>Connected by Patient UHID</span>
          </div>
          <div className={styles.stageList}>
            {workflowStages.map((item) => (
              <div key={item.step} className={styles.stageRow}>
                <span className={styles.stageNum}>{item.step}</span>
                <div className={styles.stageBody}>
                  <div className={styles.stageTitle}>{item.title}</div>
                  <div className={styles.stageDetail}>{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
