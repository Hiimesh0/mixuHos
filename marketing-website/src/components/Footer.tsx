import React from 'react';
import styles from './Footer.module.css';
import { getHospitalAppUrl } from '../config';

interface FooterProps {
  onOpenDemo: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDemo }) => {
  const loginUrl = getHospitalAppUrl('#/login');

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.topGrid}>
          <div className={styles.brandCol}>
            <div className={styles.brandTitle}>Mixu Hospital Management System</div>
            <p className={styles.brandDesc}>
              Hospital management software for patient registration, outpatient and inpatient clinical workflows,
              diagnostics, pharmacy dispensing, and financial accounts.
            </p>
          </div>

          <div className={styles.linkCol}>
            <h4 className={styles.colTitle}>Navigation</h4>
            <ul className={styles.linkList}>
              <li><a href="#overview">Product Overview</a></li>
              <li><a href="#departments">Hospital Departments</a></li>
              <li><a href="#capabilities">Product Capabilities</a></li>
              <li><a href="#security">Security &amp; Data</a></li>
              <li><a href="#preview">Product Preview</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>

          <div className={styles.linkCol}>
            <h4 className={styles.colTitle}>Hospital System</h4>
            <ul className={styles.linkList}>
              <li><a href={loginUrl}>Open Hospital System</a></li>
              <li><a href={loginUrl}>Staff Login</a></li>
              <li>
                <button type="button" className={styles.linkBtn} onClick={onOpenDemo}>
                  Book a Demo
                </button>
              </li>
            </ul>
          </div>

          <div className={styles.actionCol}>
            <h4 className={styles.colTitle}>Get Started</h4>
            <p className={styles.actionDesc}>
              Access the Mixu Hospital application or submit a demo request for administrator review.
            </p>
            <div className={styles.actionBtns}>
              <a href={loginUrl} className={styles.primaryBtn}>
                Open Hospital System
              </a>
              <button type="button" className={styles.secondaryBtn} onClick={onOpenDemo}>
                Book a Demo
              </button>
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <span>&copy; {new Date().getFullYear()} Mixu Infosystem. All rights reserved.</span>
          <span>Authorized hospital staff access only.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
