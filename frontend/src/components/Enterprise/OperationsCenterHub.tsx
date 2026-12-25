import React, { useEffect, useState } from 'react';
import { Bell, CalendarClock, CheckCircle2, Plus, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  workflowApi,
  type DutyRosterRecord,
  type HospitalNotificationRecord,
  type LiveHospitalAlert,
} from '../../api/workflowApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

type OpsTab = 'roster' | 'alerts';

interface OperationsCenterHubProps {
  initialTab?: OpsTab;
}

const OperationsCenterHub: React.FC<OperationsCenterHubProps> = ({ initialTab = 'roster' }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<OpsTab>(initialTab);
  const [rosters, setRosters] = useState<DutyRosterRecord[]>([]);
  const [liveAlerts, setLiveAlerts] = useState<LiveHospitalAlert[]>([]);
  const [notifications, setNotifications] = useState<HospitalNotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Roster form
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Doctor');
  const [department, setDepartment] = useState('General Medicine');
  const [dutyDate, setDutyDate] = useState(new Date().toISOString().split('T')[0]);
  const [shift, setShift] = useState<DutyRosterRecord['shift']>('Morning');
  const [wardOrRoom, setWardOrRoom] = useState('');

  // Notification form
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifSeverity, setNotifSeverity] = useState('info');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setError('');
    try {
      const [rosterList, alertData] = await Promise.all([
        workflowApi.getDutyRoster().catch(() => [] as DutyRosterRecord[]),
        workflowApi.getAlertCenter().catch(() => ({
          success: true,
          live_alerts: [] as LiveHospitalAlert[],
          notifications: [] as HospitalNotificationRecord[],
          unread_count: 0,
        })),
      ]);
      setRosters(rosterList);
      setLiveAlerts(alertData.live_alerts || []);
      setNotifications(alertData.notifications || []);
      setUnreadCount(alertData.unread_count || 0);
    } catch (err: any) {
      setError(err?.message || 'Failed to load Operations Center data.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleScheduleShift = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.createDutyShift({
        staff_name: staffName.trim(),
        staff_role: staffRole,
        department: department.trim(),
        duty_date: dutyDate,
        shift,
        ward_or_room: wardOrRoom.trim(),
      });
      setMessage(`Scheduled ${rec.staff_name} for ${rec.shift} shift on ${rec.duty_date}.`);
      setStaffName('');
      setWardOrRoom('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to schedule shift.');
    } finally {
      setSaving(false);
    }
  };

  const handleAttendance = async (id: string, nextStatus: DutyRosterRecord['attendance_status']) => {
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.markDutyAttendance(id, nextStatus);
      setMessage(`Marked ${rec.staff_name} as '${rec.attendance_status}'.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to update attendance.');
    }
  };

  const handlePostNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await workflowApi.postNotification({
        title: notifTitle.trim(),
        message: notifMessage.trim(),
        severity: notifSeverity,
      });
      setMessage('Hospital notification posted.');
      setNotifTitle('');
      setNotifMessage('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to post notification.');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await workflowApi.markNotificationRead(id);
      await loadAll();
    } catch {
      // ignore
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <CalendarClock size={24} color="#0f766e" />
            Operations Center — Duty Roster &amp; Hospital Alert Hub
          </h1>
          <p className={styles.headerSubtitle}>
            Manage doctor/staff shift rosters &amp; attendance, and monitor cross-module clinical/financial alerts.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadAll}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" className={tab === 'roster' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('roster')}>
          <CalendarClock size={15} /> Duty Roster &amp; Attendance ({rosters.length})
        </button>
        <button type="button" className={tab === 'alerts' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('alerts')}>
          <Bell size={15} /> Alert &amp; Notification Center ({liveAlerts.length} live / {unreadCount} unread)
        </button>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      {tab === 'roster' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={handleScheduleShift}>
            <h2 className={styles.cardTitle}>
              <span>Schedule Doctor / Staff Shift</span>
              <Plus size={16} color="#0f766e" />
            </h2>
            <div className={styles.formGrid}>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Doctor / Staff Name *</label>
                <input className={styles.input} value={staffName} onChange={e => setStaffName(e.target.value)} placeholder="Dr. / Nurse Name" required />
              </div>
              <div>
                <label className={styles.fieldLabel}>Role</label>
                <select className={styles.input} value={staffRole} onChange={e => setStaffRole(e.target.value)}>
                  <option value="Doctor">Doctor / Consultant</option>
                  <option value="Resident">Resident Doctor</option>
                  <option value="Nurse">Staff Nurse</option>
                  <option value="Technician">Lab / OT Technician</option>
                  <option value="Pharmacist">Pharmacist</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Department</label>
                <input className={styles.input} value={department} onChange={e => setDepartment(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Duty Date *</label>
                <input type="date" className={styles.input} value={dutyDate} onChange={e => setDutyDate(e.target.value)} required />
              </div>
              <div>
                <label className={styles.fieldLabel}>Shift *</label>
                <select className={styles.input} value={shift} onChange={e => setShift(e.target.value as DutyRosterRecord['shift'])}>
                  <option value="Morning">Morning (08:00 - 14:00)</option>
                  <option value="Evening">Evening (14:00 - 20:00)</option>
                  <option value="Night">Night (20:00 - 08:00)</option>
                  <option value="On-Call">On-Call (24h)</option>
                </select>
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Assigned Ward / OPD / OT</label>
                <input className={styles.input} value={wardOrRoom} onChange={e => setWardOrRoom(e.target.value)} placeholder="e.g., ICU, OPD-2, OT-1" />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>
                  Assign Duty Shift
                </button>
              </div>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Duty Roster &amp; Attendance ({rosters.length})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>Date / Shift</th><th>Staff</th><th>Dept / Ward</th><th>Attendance &amp; Actions</th></tr>
                </thead>
                <tbody>
                  {rosters.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No shifts scheduled yet.</td></tr>
                  ) : (
                    rosters.map(r => (
                      <tr key={r.id}>
                        <td><strong>{r.duty_date}</strong><div>{r.shift}</div></td>
                        <td><strong>{r.staff_name}</strong><div style={{ fontSize: '12px', color: '#64748b' }}>{r.staff_role}</div></td>
                        <td>{r.department}{r.ward_or_room ? ` (${r.ward_or_room})` : ''}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span className={`${styles.badge} ${r.attendance_status === 'Present' || r.attendance_status === 'Completed' ? styles.badgeGreen : r.attendance_status === 'Absent' ? styles.badgeRed : styles.badgeBlue}`}>
                              {r.attendance_status}
                            </span>
                            {r.attendance_status === 'Scheduled' && (
                              <>
                                <button type="button" className={styles.btnSmall} onClick={() => handleAttendance(r.id, 'Present')}>Present</button>
                                <button type="button" className={styles.btnSmall} onClick={() => handleAttendance(r.id, 'On Leave')}>Leave</button>
                              </>
                            )}
                            {r.attendance_status === 'Present' && (
                              <button type="button" className={styles.btnSmall} onClick={() => handleAttendance(r.id, 'Completed')}>Complete</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'alerts' && (
        <div className={styles.twoCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Live Cross-Module Operational Alerts ({liveAlerts.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {liveAlerts.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '13px' }}>All clear — no pending critical alerts.</div>
              ) : (
                liveAlerts.map(al => (
                  <div key={al.id} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: al.severity === 'critical' ? '#fef2f2' : al.severity === 'warning' ? '#fffbeb' : '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>{al.category}</div>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{al.title}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{al.detail}</div>
                    </div>
                    <button type="button" className={styles.btnSmall} onClick={() => navigate(al.route)}>
                      Open
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Hospital Announcements &amp; Broadcasts</h2>
            <form onSubmit={handlePostNotification} style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
              <input className={styles.input} value={notifTitle} onChange={e => setNotifTitle(e.target.value)} placeholder="Announcement Title *" required />
              <textarea className={styles.input} value={notifMessage} onChange={e => setNotifMessage(e.target.value)} placeholder="Message for hospital staff *" rows={2} required />
              <div style={{ display: 'flex', gap: '8px' }}>
                <select className={styles.input} value={notifSeverity} onChange={e => setNotifSeverity(e.target.value)}>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Urgent</option>
                </select>
                <button type="submit" className={styles.btnPrimary} disabled={saving}>
                  Broadcast
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {notifications.map(n => (
                <div key={n.id} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{n.title}</div>
                    <div style={{ fontSize: '12px', color: '#475569' }}>{n.message}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>By {n.posted_by}</div>
                  </div>
                  <button type="button" className={styles.btnSmall} onClick={() => handleMarkRead(n.id)}>
                    <CheckCircle2 size={12} /> Mark Read
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <GlobalBottomActionBar
        statusMessage={`Operations Center | ${rosters.length} Duty Shifts | ${liveAlerts.length} Live Alerts`}
        onRefresh={loadAll}
      />
    </div>
  );
};

export default OperationsCenterHub;
