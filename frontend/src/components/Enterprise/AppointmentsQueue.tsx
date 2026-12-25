import React, { useEffect, useState } from 'react';
import { CalendarClock, Plus, RefreshCw } from 'lucide-react';
import { workflowApi, type AppointmentRecord } from '../../api/workflowApi';
import { patientApi, getPatientFullName, type PatientRecord } from '../../api/patientApi';
import { doctorApi, type DoctorRecord } from '../../api/masterApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const AppointmentsQueue: React.FC = () => {
  const todayIst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const [selectedDate, setSelectedDate] = useState(todayIst);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [uhid, setUhid] = useState('');
  const [patientName, setPatientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [slotTime, setSlotTime] = useState('10:00');
  const [visitType, setVisitType] = useState('New Consultation');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setError('');
    try {
      const [appts, ptsRes, docsRes] = await Promise.all([
        workflowApi.getAppointments({ date: selectedDate }),
        patientApi.getPatients(),
        doctorApi.getDoctors({ active_only: true }),
      ]);
      setAppointments(appts);
      setPatients(ptsRes.patients || []);
      const docList = docsRes.doctors || [];
      setDoctors(docList);
      if (!doctorName && docList.length > 0) {
        setDoctorName(docList[0].drName);
        if (docList[0].speciality) setDepartment(docList[0].speciality);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load appointments queue.');
    }
  };

  useEffect(() => {
    loadAll();
  }, [selectedDate]);

  const handleSelectPatient = (selectedUhid: string) => {
    setUhid(selectedUhid);
    const p = patients.find(pt => pt.uhid === selectedUhid || pt.id === selectedUhid);
    if (p) {
      setPatientName(getPatientFullName(p));
      setMobile(p.mobile || '');
    }
  };

  const handleBookAppointment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setMessage('');
    if (!patientName.trim() || !doctorName.trim()) {
      setError('Patient name and consultant doctor are required.');
      return;
    }
    setSaving(true);
    try {
      const created = await workflowApi.createAppointment({
        uhid: uhid.trim() || undefined,
        patient_name: patientName.trim(),
        mobile: mobile.trim(),
        doctor_name: doctorName.trim(),
        department,
        appointment_date: selectedDate,
        slot_time: slotTime,
        visit_type: visitType,
        chief_complaint: chiefComplaint.trim(),
      });
      setMessage(`Scheduled successfully — Token ${created.token_no} assigned.`);
      setChiefComplaint('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to schedule appointment.');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, nextStatus: AppointmentRecord['status']) => {
    setError('');
    try {
      await workflowApi.updateAppointment(id, { status: nextStatus });
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to update status.');
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <CalendarClock size={24} color="#0f766e" />
            Appointment Scheduling &amp; OPD Token Queue
          </h1>
          <p className={styles.headerSubtitle}>
            Schedule OPD consultations linked to UHID, issue sequential daily tokens, and track check-in status.
          </p>
        </div>
        <div className={styles.headerActions}>
          <input
            type="date"
            className={styles.input}
            style={{ width: 'auto' }}
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            aria-label="Appointment date"
          />
          <button type="button" className={styles.btnSecondary} onClick={loadAll}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.twoCol}>
        <form className={styles.card} onSubmit={handleBookAppointment}>
          <h2 className={styles.cardTitle}>
            <span>New OPD Appointment</span>
            <Plus size={16} color="#0f766e" />
          </h2>
          <div className={styles.formGrid}>
            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Existing Patient (Optional UHID Lookup)</label>
              <select className={styles.select} value={uhid} onChange={e => handleSelectPatient(e.target.value)}>
                <option value="">-- Walk-in / Enter Manually --</option>
                {patients.map(p => (
                  <option key={p.uhid} value={p.uhid}>
                    {p.uhid} — {getPatientFullName(p)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.fieldLabel}>Patient Name *</label>
              <input className={styles.input} value={patientName} onChange={e => setPatientName(e.target.value)} required />
            </div>
            <div>
              <label className={styles.fieldLabel}>Mobile</label>
              <input className={styles.input} value={mobile} onChange={e => setMobile(e.target.value)} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Consultant Doctor *</label>
              <input
                list="appt-doctors-list"
                className={styles.input}
                value={doctorName}
                placeholder={doctors.length > 0 ? 'Select or type consultant doctor' : 'Enter consultant doctor name'}
                onChange={e => {
                  setDoctorName(e.target.value);
                  const d = doctors.find(doc => doc.drName === e.target.value);
                  if (d?.speciality) setDepartment(d.speciality);
                }}
                required
              />
              <datalist id="appt-doctors-list">
                {doctors.map(d => (
                  <option key={d.id} value={d.drName} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={styles.fieldLabel}>Slot Time</label>
              <input type="time" className={styles.input} value={slotTime} onChange={e => setSlotTime(e.target.value)} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Visit Type</label>
              <select className={styles.select} value={visitType} onChange={e => setVisitType(e.target.value)}>
                <option value="New Consultation">New Consultation</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Review / Report Check">Review / Report Check</option>
              </select>
            </div>
            <div>
              <label className={styles.fieldLabel}>Department</label>
              <input className={styles.input} value={department} onChange={e => setDepartment(e.target.value)} />
            </div>
            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Chief Complaint / Notes</label>
              <textarea
                rows={2}
                className={styles.textarea}
                value={chiefComplaint}
                onChange={e => setChiefComplaint(e.target.value)}
                placeholder="Reason for visit..."
              />
            </div>
            <div className={styles.fullSpan}>
              <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Scheduling...' : 'Book Appointment & Issue Token'}
              </button>
            </div>
          </div>
        </form>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>
            <span>OPD Queue ({appointments.length})</span>
            <span className={`${styles.badge} ${styles.badgeBlue}`}>{selectedDate}</span>
          </h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Doctor / Slot</th>
                  <th>Status</th>
                  <th>Workflow</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                      No appointments scheduled for {selectedDate}.
                    </td>
                  </tr>
                ) : (
                  appointments.map(a => (
                    <tr key={a.id}>
                      <td><strong>{a.token_no}</strong></td>
                      <td>
                        <div><strong>{a.patient_name}</strong></div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                          {a.uhid || 'Walk-in'} {a.mobile ? `• ${a.mobile}` : ''}
                        </div>
                      </td>
                      <td>
                        <div>{a.doctor_name}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{a.slot_time || '-'} • {a.visit_type}</div>
                      </td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            a.status === 'Completed'
                              ? styles.badgeGreen
                              : a.status === 'Cancelled'
                                ? styles.badgeRed
                                : a.status === 'In-Consultation'
                                  ? styles.badgeAmber
                                  : styles.badgeBlue
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {a.status === 'Scheduled' && (
                            <button type="button" className={styles.btnSmall} onClick={() => updateStatus(a.id, 'Checked-In')}>
                              Check-In
                            </button>
                          )}
                          {(a.status === 'Scheduled' || a.status === 'Checked-In') && (
                            <button type="button" className={styles.btnSmall} onClick={() => updateStatus(a.id, 'In-Consultation')}>
                              In-Consult
                            </button>
                          )}
                          {a.status !== 'Completed' && a.status !== 'Cancelled' && (
                            <>
                              <button type="button" className={styles.btnSmall} onClick={() => updateStatus(a.id, 'Completed')}>
                                Complete
                              </button>
                              <button type="button" className={styles.btnSmall} onClick={() => updateStatus(a.id, 'Cancelled')}>
                                Cancel
                              </button>
                            </>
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

      <GlobalBottomActionBar
        onSave={() => handleBookAppointment()}
        saveLabel="Book Token"
        onPrint={() => window.print()}
        isSaving={saving}
        statusMessage={`OPD Queue • ${appointments.length} appointments on ${selectedDate}`}
      />
    </div>
  );
};

export default AppointmentsQueue;
