import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  BedDouble,
  CalendarClock,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { accountsApi, type AccountsSummaryData } from '../../api/accountsApi';
import { workflowApi, type AppointmentRecord } from '../../api/workflowApi';
import { admissionApi, bedApi } from '../../api/hospitalApi';
import { authApi } from '../../api/authApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const HospitalDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<'today' | 'month' | 'all'>('today');
  const [summary, setSummary] = useState<AccountsSummaryData | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [activeAdmissionsCount, setActiveAdmissionsCount] = useState(0);
  const [bedCounts, setBedCounts] = useState({ total: 0, occupied: 0, vacant: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
      const [sumRes, apptsRes, admRes, bedsRes] = await Promise.all([
        accountsApi.getSummary({ period }).catch(() => null),
        workflowApi.getAppointments({ date: todayStr }).catch(() => []),
        admissionApi.getAdmissions({ status: 'Admitted' }).catch(() => []),
        bedApi.getBeds().catch(() => []),
      ]);
      if (sumRes) setSummary(sumRes);
      setAppointments(apptsRes);
      setActiveAdmissionsCount(admRes.length);
      const occ = bedsRes.filter(b => b.status === 'Occupied').length;
      setBedCounts({ total: bedsRes.length, occupied: occ, vacant: Math.max(0, bedsRes.length - occ) });
    } catch (err: any) {
      setError(err?.message || 'Unable to load hospital operations overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const canAccess = (pageId: string) => authApi.hasPermission(pageId, 'access');

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <Activity size={24} color="#0f766e" />
            Hospital Operations Dashboard
          </h1>
          <p className={styles.headerSubtitle}>
            Live institutional census, OPD queue volume, bed occupancy, and revenue overview.
          </p>
        </div>
        <div className={styles.headerActions}>
          <select
            className={styles.select}
            style={{ width: 'auto', minWidth: '150px' }}
            value={period}
            onChange={e => setPeriod(e.target.value as 'today' | 'month' | 'all')}
            aria-label="Select dashboard reporting period"
          >
            <option value="today">Today (IST)</option>
            <option value="month">This Month</option>
            <option value="all">All Time</option>
          </select>
          <button type="button" className={styles.btnSecondary} onClick={loadDashboard} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Total Registered Patients</span>
          <span className={styles.kpiValue}>{summary?.patient_metrics.total_patients ?? 0}</span>
          <span className={styles.kpiSub}>New in period: {summary?.patient_metrics.new_registrations ?? 0}</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Today OPD Queue</span>
          <span className={styles.kpiValue}>{appointments.length}</span>
          <span className={styles.kpiSub}>
            Waiting: {appointments.filter(a => a.status === 'Scheduled' || a.status === 'Checked-In').length}
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Active IPD Admissions</span>
          <span className={styles.kpiValue}>{activeAdmissionsCount}</span>
          <span className={styles.kpiSub}>
            Beds Occupied: {bedCounts.occupied} / {bedCounts.total} ({bedCounts.vacant} vacant)
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Total Collected ({summary?.period_label || period})</span>
          <span className={styles.kpiValue}>
            ₹{(summary?.financial_totals.total_collected ?? 0).toLocaleString('en-IN')}
          </span>
          <span className={styles.kpiSub}>
            Outstanding: ₹{(summary?.financial_totals.total_outstanding ?? 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Department Shortcuts</h2>
        <div className={styles.quickLinks}>
          {canAccess('patient_registration') && (
            <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/patient-registration')}>
              <UserPlus size={18} color="#0f766e" /> Patient Registration
            </button>
          )}
          {canAccess('appointments') && (
            <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/appointments')}>
              <CalendarClock size={18} color="#0284c7" /> Appointments & Queue
            </button>
          )}
          {canAccess('room_status') && (
            <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/room-status')}>
              <BedDouble size={18} color="#7c3aed" /> Ward & Bed Occupancy
            </button>
          )}
          {canAccess('accounts') && (
            <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/accounts')}>
              <Wallet size={18} color="#059669" /> Accounts & Reports
            </button>
          )}
          {canAccess('user_management') && (
            <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/users')}>
              <Users size={18} color="#d97706" /> Staff Accounts
            </button>
          )}
          {canAccess('audit_logs') && (
            <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/audit-logs')}>
              <ShieldCheck size={18} color="#dc2626" /> Security Audit Logs
            </button>
          )}
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          <span>Today&apos;s OPD Appointments Queue</span>
          <TrendingUp size={17} color="#0f766e" />
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Slot</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
                    {loading ? 'Loading live schedule...' : 'No appointments booked for today yet.'}
                  </td>
                </tr>
              ) : (
                appointments.slice(0, 10).map(a => (
                  <tr key={a.id}>
                    <td><strong>{a.token_no}</strong></td>
                    <td>{a.patient_name} {a.uhid ? `(${a.uhid})` : ''}</td>
                    <td>{a.doctor_name}</td>
                    <td>{a.department || '-'}</td>
                    <td>{a.slot_time || '-'}</td>
                    <td>
                      <span className={`${styles.badge} ${a.status === 'Completed' ? styles.badgeGreen : styles.badgeBlue}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <GlobalBottomActionBar
        onPrint={() => window.print()}
        printLabel="Print Summary"
        statusMessage={`Hospital Operations Live • Period: ${period.toUpperCase()}`}
      />
    </div>
  );
};

export default HospitalDashboard;
