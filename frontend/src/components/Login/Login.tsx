import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, HeartPulse, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { HOSPITAL_CONFIG } from '../../config/hospitalConfig';
import { authApi } from '../../api/authApi';
import { getApiBaseUrl } from '../../api/apiConfig';
import mixuEmblem from '../../assets/mixu-emblem.png';
import styles from './Login.module.css';

const API_BASE = getApiBaseUrl();

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // First-time administrator setup state (fresh installation)
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [setupFullName, setSetupFullName] = useState('Hospital Administrator');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [setupSuccessMsg, setSetupSuccessMsg] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/auth/setup-status/`)
      .then(r => r.json())
      .then(data => {
        if (data?.needs_setup) {
          setNeedsInitialSetup(true);
          setUsername('');
          setPassword('');
        }
      })
      .catch(() => { });
  }, []);

  const handleInitialSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (setupPassword !== setupConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/initial-setup/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: setupFullName,
          username: setupUsername,
          email: setupEmail,
          password: setupPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to create administrator account.');
        setIsLoading(false);
        return;
      }
      setNeedsInitialSetup(false);
      setUsername(data.user?.username || setupUsername);
      setPassword('');
      setSetupSuccessMsg('Administrator account created. Please sign in.');
      setIsLoading(false);
    } catch {
      setError('Unable to reach local Mixu backend.');
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authApi.login(username.trim(), password);
      onLogin();
      navigate('/patient-registration');
      return;
    } catch (err: any) {
      setError(err?.message || 'Invalid username or password.');
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.splitPageContainer}>
      <div className={styles.splitWrapper}>
        {/* Left Purple / Indigo Hero Branding Panel with Wave Contours and EHR Graphic */}
        <div className={styles.heroPanel}>
          {/* Decorative Wave Contours Background */}
          <div className={styles.waveOverlay} aria-hidden="true">
            <svg viewBox="0 0 500 500" preserveAspectRatio="none" className={styles.waveSvg}>
              <path
                d="M0,100 C150,200 350,0 500,100 L500,00 L0,0 Z"
                fill="rgba(255, 255, 255, 0.04)"
              />
              <path
                d="M0,280 C220,180 280,360 500,240 L500,500 L0,500 Z"
                fill="rgba(255, 255, 255, 0.03)"
              />
              <circle cx="420" cy="120" r="140" fill="rgba(124, 58, 237, 0.25)" />
              <circle cx="80" cy="380" r="160" fill="rgba(168, 85, 247, 0.15)" />
            </svg>
          </div>

          {/* Hero Content Container */}
          <div className={styles.heroContent}>
            {/* Top Emblem Brand Pill */}
            <div className={styles.heroBrandPill}>
              <img src={mixuEmblem} alt="Mixu Infosystem" className={styles.heroBrandEmblem} />
              <span className={styles.heroBrandText}>{HOSPITAL_CONFIG.name}</span>
            </div>

            {/* EHR Vector Illustration Art */}
            <div className={styles.illustrationWrapper} aria-hidden="true">
              <div className={styles.illustrationCard}>
                <div className={styles.illustrationCardHeader}>
                  <div className={styles.cardHeaderDot} style={{ background: '#ef4444' }} />
                  <div className={styles.cardHeaderDot} style={{ background: '#f59e0b' }} />
                  <div className={styles.cardHeaderDot} style={{ background: '#10b981' }} />
                  <span className={styles.cardHeaderTitle}>EMR Clinical Suite</span>
                </div>
                <div className={styles.illustrationCardBody}>
                  <div className={styles.pulseRow}>
                    <HeartPulse size={28} className={styles.pulseIcon} />
                    <div className={styles.pulseGraph}>
                      <span className={styles.pulseLine} />
                    </div>
                  </div>
                  <div className={styles.metricGrid}>
                    <div className={styles.metricItem}>
                      <span className={styles.metricLabel}>Clinical Care</span>
                      <strong className={styles.metricVal}>OPD / IPD</strong>
                    </div>
                    <div className={styles.metricItem}>
                      <span className={styles.metricLabel}>Access Control</span>
                      <strong className={styles.metricVal}>RBAC</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Copy */}
            <div className={styles.heroTextSection}>
              <h2 className={styles.heroTitle}>
                A few more clicks to<br />sign in to your account.
              </h2>
              <p className={styles.heroSubtitle}>
                Manage your hospital patients, clinical records, and billing in one seamless platform.
              </p>
            </div>
          </div>
        </div>

        {/* Right White Form Panel */}
        <div className={styles.formPanel}>
          <div className={styles.formContainer}>
            {/* Header Brand & Welcome */}
            <div className={styles.formHeader}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
                <div className={styles.brandBadge} style={{ marginBottom: 0 }}>
                  <img src={mixuEmblem} alt="Mixu Logo" className={styles.formBrandLogo} />
                  <span className={styles.formBrandName}>Mixu Infosystem</span>
                </div>
                <a
                  href={(import.meta as any).env?.VITE_MARKETING_URL || `${import.meta.env.BASE_URL}marketing/index.html`}
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0f766e',
                    textDecoration: 'none',
                  }}
                >
                  &larr; Back to Website
                </a>
              </div>
              <h1 className={styles.signInTitle}>
                {needsInitialSetup ? 'First-Time Setup' : 'Sign In'}
              </h1>
              <p className={styles.signInSubtitle}>
                {needsInitialSetup
                  ? 'Create your Hospital Administrator account to initialize Mixu Hospital.'
                  : 'Please enter your username & password.'}
              </p>
            </div>

            {setupSuccessMsg && (
              <div
                style={{
                  background: '#ecfdf5',
                  color: '#065f46',
                  border: '1px solid #a7f3d0',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '13px',
                  fontWeight: 600,
                  marginBottom: '12px',
                }}
                role="status"
              >
                {setupSuccessMsg}
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className={styles.errorMessage} role="alert">
                {error}
              </div>
            )}

            {needsInitialSetup ? (
              <form className={styles.loginForm} onSubmit={handleInitialSetupSubmit} noValidate>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="setup-fullname">Full Name</label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="setup-fullname"
                      type="text"
                      className={styles.textInput}
                      value={setupFullName}
                      onChange={e => setSetupFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="setup-username">Admin Username</label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="setup-username"
                      type="text"
                      className={styles.textInput}
                      placeholder="e.g. admin"
                      value={setupUsername}
                      onChange={e => setSetupUsername(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="setup-email">Email (Optional)</label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="setup-email"
                      type="email"
                      className={styles.textInput}
                      placeholder="admin@hospital.com"
                      value={setupEmail}
                      onChange={e => setSetupEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="setup-password">Password (min 6 chars)</label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="setup-password"
                      type="password"
                      className={styles.textInput}
                      value={setupPassword}
                      onChange={e => setSetupPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="setup-confirm">Confirm Password</label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="setup-confirm"
                      type="password"
                      className={styles.textInput}
                      value={setupConfirmPassword}
                      onChange={e => setSetupConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className={styles.continueBtn} disabled={isLoading}>
                  <ShieldCheck size={16} style={{ marginRight: '6px' }} />
                  {isLoading ? 'Creating Admin...' : 'Create Administrator & Continue'}
                </button>
              </form>
            ) : (
              <form className={styles.loginForm} onSubmit={handleLogin} noValidate>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="login-username">
                    Username
                  </label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="login-username"
                      type="text"
                      className={`${styles.textInput} ${error ? styles.textInputError : ''}`}
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="Enter Email or Username"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel} htmlFor="login-password">
                    Password
                  </label>
                  <div className={styles.inputFieldWrapper}>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className={`${styles.textInput} ${error ? styles.textInputError : ''}`}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter Password"
                      required
                    />
                    <button
                      type="button"
                      className={styles.passwordEyeBtn}
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Options Row: Remember Me & Forgot Password */}
                <div className={styles.optionsRow}>
                  <label className={styles.rememberLabel}>
                    <input
                      type="checkbox"
                      className={styles.rememberCheckbox}
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <a
                    href="#forgot-password"
                    className={styles.forgotLink}
                    onClick={e => {
                      e.preventDefault();
                      alert('Password recovery: Contact your Hospital IT Administrator to reset your staff password.');
                    }}
                  >
                    Forgot Password?
                  </a>
                </div>

                {/* Continue / Sign In Action Button */}
                <button
                  type="submit"
                  className={styles.continueBtn}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className={styles.btnLoadingText}>Signing In...</span>
                  ) : (
                    <span>Continue</span>
                  )}
                </button>
              </form>
            )}

            {(import.meta as any).env?.VITE_ALLOW_OFFLINE_DEMO === 'true' && (
              <div className={styles.demoCredentialsBox}>
                <div className={styles.demoTitle}>Demo Sign In Credentials</div>
                <div className={styles.demoRow}>
                  <span>User: <code>admin</code></span>
                  <span>Password: <code>pass123</code></span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
