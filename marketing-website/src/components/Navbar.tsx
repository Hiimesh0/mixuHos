import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import styles from './Navbar.module.css';
import { getHospitalAppUrl } from '../config';

interface NavbarProps {
  onOpenDemo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDemo }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Overview', href: '#overview' },
    { label: 'Departments', href: '#departments' },
    { label: 'Capabilities', href: '#capabilities' },
    { label: 'Security', href: '#security' },
    { label: 'Preview', href: '#preview' },
  ];

  const loginUrl = getHospitalAppUrl('#/login');

  return (
    <header className={styles.header}>
      <div className={`container ${styles.navContainer}`}>
        <a href="#top" className={styles.brand}>
          <img
            src="../favicon.svg"
            alt="Mixu Hospital"
            className={styles.logoImg}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className={styles.brandText}>
            <span className={styles.brandName}>Mixu Hospital</span>
            <span className={styles.brandSub}>Hospital Management System</span>
          </div>
        </a>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.demoBtn}
            onClick={onOpenDemo}
          >
            Book a Demo
          </button>
          <a
            href={loginUrl}
            className={styles.loginBtn}
          >
            Staff Login
          </a>

          <button
            type="button"
            className={styles.mobileToggle}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className={styles.mobileNav}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={styles.mobileNavLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className={styles.mobileNavActions}>
            <button
              type="button"
              className={styles.mobileDemoBtn}
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDemo();
              }}
            >
              Book a Demo
            </button>
            <a
              href={loginUrl}
              className={styles.mobileLoginBtn}
              onClick={() => setMobileMenuOpen(false)}
            >
              Open Hospital System
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
