import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  HeartPulse,
  History,
  Microscope,
  Pill,
  Plus,
  RefreshCw,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import { authApi } from '../../api/authApi';
import { workflowApi, type AppointmentRecord, type PrescriptionOrderRecord } from '../../api/workflowApi';
import { medicineApi, type MedicineRecord } from '../../api/masterApi';
import { patientApi, getPatientFullName, type PatientRecord } from '../../api/patientApi';
import { investigationApi, type InvestigationRecord, type LabTestMasterRecord } from '../../api/clinicalApi';
import { admissionApi, type AdmissionRecord } from '../../api/hospitalApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const session = authApi.getStoredSession();
  const doctorName = session?.user?.full_name || '';

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionRecord[]>([]);
  const [pendingLabs, setPendingLabs] = useState<InvestigationRecord[]>([]);
  const [completedLabs, setCompletedLabs] = useState<InvestigationRecord[]>([]);
  const [labTests, setLabTests] = useState<LabTestMasterRecord[]>([]);
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>([]);
  const [labOrderUhid, setLabOrderUhid] = useState('');
  const [labOrderPatientName, setLabOrderPatientName] = useState('');
  const [labMessage, setLabMessage] = useState('');
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [medicines, setMedicines] = useState<MedicineRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionOrderRecord[]>([]);
  const [rxUhid, setRxUhid] = useState('');
  const [rxPatientName, setRxPatientName] = useState('');
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxMedId, setRxMedId] = useState('');
  const [rxDosage, setRxDosage] = useState('500mg');
  const [rxFreq, setRxFreq] = useState('1-0-1');
  const [rxDuration, setRxDuration] = useState('5 Days');
  const [rxQty, setRxQty] = useState(10);
  const [rxItems, setRxItems] = useState<Array<{ medicine_id: string; brand_name: string; dosage: string; frequency: string; duration: string; prescribed_qty: number }>>([]);
  const [rxMessage, setRxMessage] = useState('');
  const [rxSaving, setRxSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkbench = async () => {
    setLoading(true);
    setError('');
    try {
      const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
      const [appts, adms, invs, ptsRes, medsRes, rxs, testsMaster] = await Promise.all([
        workflowApi.getAppointments({ date: todayStr }).catch(() => []),
        admissionApi.getAdmissions({ status: 'Admitted' }).catch(() => []),
        investigationApi.getInvestigations().catch(() => []),
        patientApi.getPatients().catch(() => ({ patients: [] as PatientRecord[] })),
        medicineApi.getMedicines({ active_only: true }).catch(() => ({ medicines: [] as MedicineRecord[] })),
        workflowApi.getPrescriptions().catch(() => []),
        investigationApi.getLabTests().catch(() => []),
      ]);
      setAppointments(appts);
      setAdmissions(adms);
      setPendingLabs(invs.filter(i => i.sample_status !== 'Verified' && i.sample_status !== 'Completed'));
      setCompletedLabs(invs.filter(i => i.sample_status === 'Completed' || i.sample_status === 'Delivered'));
      setLabTests(testsMaster);
      setPatients(ptsRes.patients || []);
      const medList = medsRes.medicines || [];
      setMedicines(medList);
      if (!rxMedId && medList.length > 0) setRxMedId(medList[0].id);
      setPrescriptions(rxs);
    } catch (err: any) {
      setError(err?.message || 'Unable to load doctor clinical workbench.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkbench();
  }, []);

  const advanceStatus = async (appt: AppointmentRecord, nextStatus: AppointmentRecord['status']) => {
    try {
      await workflowApi.updateAppointment(appt.id, { status: nextStatus });
      loadWorkbench();
    } catch (err: any) {
      setError(err?.message || 'Failed to update consultation status.');
    }
  };

  const addRxLine = () => {
    const med = medicines.find(m => m.id === rxMedId);
    if (!med || rxQty <= 0) return;
    setRxItems(prev => [
      ...prev,
      {
        medicine_id: med.id,
        brand_name: med.brandName,
        dosage: rxDosage.trim() || med.strength || '-',
        frequency: rxFreq.trim() || '1-0-1',
        duration: rxDuration.trim() || '5 Days',
        prescribed_qty: rxQty,
      },
    ]);
  };

  const handleSendPrescription = async () => {
    setError('');
    setRxMessage('');
    if (!rxUhid) {
      setError('Select a patient before sending prescription to Pharmacy.');
      return;
    }
    if (rxItems.length === 0) {
      setError('Add at least one medicine to the prescription.');
      return;
    }
    setRxSaving(true);
    try {
      const created = await workflowApi.createPrescription({
        uhid: rxUhid,
        patient_name: rxPatientName || rxUhid,
        doctor_name: doctorName || 'Consultant Doctor',
        diagnosis: rxDiagnosis,
        items: rxItems,
      });
      setRxMessage(`Prescription ${created.rx_no} sent to Pharmacy Queue.`);
      setRxItems([]);
      setRxDiagnosis('');
      await loadWorkbench();
    } catch (err: any) {
      setError(err?.message || 'Failed to save prescription.');
    } finally {
      setRxSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <Stethoscope size={24} color="#0f766e" />
            Doctor Clinical Workbench
          </h1>
          <p className={styles.headerSubtitle}>
            Signed in as <strong>{doctorName || 'Consultant Doctor'}</strong> • OPD consultation queue, admitted rounds, and pending diagnostics.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadWorkbench} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className={styles.btnPrimary} onClick={() => navigate('/patient-history')}>
            <History size={15} /> Open EMR & Prescribe
          </button>
        </div>
      </div>

      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Today&apos;s OPD Queue</span>
          <span className={styles.kpiValue}>{appointments.length}</span>
          <span className={styles.kpiSub}>Checked-in: {appointments.filter(a => a.status === 'Checked-In').length}</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Active IPD Inpatients</span>
          <span className={styles.kpiValue}>{admissions.length}</span>
          <span className={styles.kpiSub}>Available for rounds & orders</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Pending Lab / Diagnostics</span>
          <span className={styles.kpiValue}>{pendingLabs.length}</span>
          <span className={styles.kpiSub}>Awaiting collection or verification</span>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          <span>Quick Clinical Tools</span>
        </h2>
        <div className={styles.quickLinks}>
          <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/patient-history')}>
            <History size={18} color="#0f766e" /> Patient EMR & Rx
          </button>
          <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/dr-visit-procedure')}>
            <ClipboardCheck size={18} color="#0284c7" /> Dr Visit & Procedures
          </button>
          <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/investigation-ordered')}>
            <Microscope size={18} color="#7c3aed" /> Order Investigations
          </button>
          <button type="button" className={styles.quickLinkBtn} onClick={() => navigate('/echo-report')}>
            <HeartPulse size={18} color="#dc2626" /> 2D Echo Report
          </button>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Today&apos;s Consultation Queue</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Complaint</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: '18px' }}>
                    {loading ? 'Loading queue...' : 'No OPD appointments scheduled for today.'}
                  </td>
                </tr>
              ) : (
                appointments.map(a => (
                  <tr key={a.id}>
                    <td><strong>{a.token_no}</strong></td>
                    <td>{a.patient_name} {a.uhid ? `(${a.uhid})` : ''}</td>
                    <td>{a.doctor_name}</td>
                    <td>{a.chief_complaint || '-'}</td>
                    <td>
                      <span className={`${styles.badge} ${a.status === 'Completed' ? styles.badgeGreen : a.status === 'In-Consultation' ? styles.badgeAmber : styles.badgeBlue}`}>
                        {a.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {a.status !== 'In-Consultation' && a.status !== 'Completed' && (
                          <button type="button" className={styles.btnSmall} onClick={() => advanceStatus(a, 'In-Consultation')}>
                            Start Consult
                          </button>
                        )}
                        {a.status !== 'Completed' && (
                          <button type="button" className={styles.btnSmall} onClick={() => advanceStatus(a, 'Completed')}>
                            Complete
                          </button>
                        )}
                        <button type="button" className={styles.btnSmall} onClick={() => navigate('/patient-history')}>
                          Open EMR
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          <span>Admitted Inpatients (Rounds)</span>
          <Users size={16} color="#0284c7" />
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>IPD No</th>
                <th>UHID</th>
                <th>Patient</th>
                <th>Ward / Bed</th>
                <th>Provisional Diagnosis</th>
              </tr>
            </thead>
            <tbody>
              {admissions.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>
                    No active admissions currently.
                  </td>
                </tr>
              ) : (
                admissions.map(adm => (
                  <tr key={adm.id}>
                    <td><strong>{adm.ipd_no}</strong></td>
                    <td>{adm.uhid}</td>
                    <td>{adm.patient_name}</td>
                    <td>{adm.ward_name} / {adm.bed_number}</td>
                    <td>{adm.provisional_diagnosis || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          <span>Create &amp; Send Prescription to Pharmacy Queue</span>
          <Pill size={16} color="#0f766e" />
        </h2>
        {rxMessage && <div className={styles.bannerSuccess}>{rxMessage}</div>}
        <div className={styles.formGrid} style={{ marginBottom: '12px' }}>
          <div>
            <label className={styles.fieldLabel}>Patient</label>
            <select
              className={styles.select}
              value={rxUhid}
              onChange={e => {
                const v = e.target.value;
                setRxUhid(v);
                const pt = patients.find(p => p.uhid === v || p.id === v);
                setRxPatientName(pt ? getPatientFullName(pt) : '');
              }}
            >
              <option value="">-- Select Patient --</option>
              {patients.map(p => (
                <option key={p.uhid} value={p.uhid}>
                  {p.uhid} — {getPatientFullName(p)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={styles.fieldLabel}>Diagnosis / Notes</label>
            <input
              className={styles.input}
              value={rxDiagnosis}
              onChange={e => setRxDiagnosis(e.target.value)}
              placeholder="e.g. Acute URI / Hypertension"
            />
          </div>
          <div>
            <label className={styles.fieldLabel}>Medicine</label>
            <select className={styles.select} value={rxMedId} onChange={e => setRxMedId(e.target.value)}>
              {medicines.map(m => (
                <option key={m.id} value={m.id}>
                  {m.brandName} ({m.strength || m.dosageForm}) — Stock: {m.stockQty ?? 0}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={styles.fieldLabel}>Dosage / Frequency / Duration / Qty</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 80px', gap: '6px' }}>
              <input className={styles.input} value={rxDosage} onChange={e => setRxDosage(e.target.value)} placeholder="500mg" />
              <input className={styles.input} value={rxFreq} onChange={e => setRxFreq(e.target.value)} placeholder="1-0-1" />
              <input className={styles.input} value={rxDuration} onChange={e => setRxDuration(e.target.value)} placeholder="5 Days" />
              <input type="number" min={1} className={styles.input} value={rxQty} onChange={e => setRxQty(Math.max(1, Number(e.target.value)))} />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <button type="button" className={styles.btnSecondary} onClick={addRxLine}>
            <Plus size={14} /> Add Medicine Line
          </button>
          <button type="button" className={styles.btnPrimary} onClick={handleSendPrescription} disabled={rxSaving || rxItems.length === 0}>
            {rxSaving ? 'Sending...' : 'Save & Send to Pharmacy Queue'}
          </button>
        </div>

        {rxItems.length > 0 && (
          <div className={styles.tableWrap} style={{ marginBottom: '12px' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Qty</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rxItems.map((it, idx) => (
                  <tr key={`${it.medicine_id}-${idx}`}>
                    <td><strong>{it.brand_name}</strong></td>
                    <td>{it.dosage}</td>
                    <td>{it.frequency}</td>
                    <td>{it.duration}</td>
                    <td>{it.prescribed_qty}</td>
                    <td>
                      <button type="button" className={styles.btnSmall} onClick={() => setRxItems(prev => prev.filter((_, i) => i !== idx))}>
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Rx No</th>
                <th>Patient</th>
                <th>Items</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.slice(0, 8).map(rx => (
                <tr key={rx.id}>
                  <td><strong>{rx.rx_no}</strong></td>
                  <td>{rx.patient_name} ({rx.uhid})</td>
                  <td>{rx.items.map(i => `${i.brand_name} (${i.dispensed_qty}/${i.prescribed_qty})`).join(', ')}</td>
                  <td><span className={styles.badgeInfo}>{rx.status}</span></td>
                  <td>
                    {rx.status !== 'Dispensed' && rx.status !== 'Cancelled' && (
                      <button
                        type="button"
                        className={styles.btnSmall}
                        onClick={async () => {
                          await workflowApi.cancelPrescription(rx.id, 'Cancelled by Doctor');
                          loadWorkbench();
                        }}
                      >
                        Cancel Rx
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          <span>Order Lab Investigations &amp; Review Verified Results</span>
          <Microscope size={16} color="#0f766e" />
        </h2>
        {labMessage && <div className={styles.bannerSuccess}>{labMessage}</div>}
        <div className={styles.formGrid} style={{ marginBottom: '12px' }}>
          <div>
            <label className={styles.fieldLabel}>Patient</label>
            <select
              className={styles.select}
              value={labOrderUhid}
              onChange={e => {
                const v = e.target.value;
                setLabOrderUhid(v);
                const pt = patients.find(p => p.uhid === v || p.id === v);
                setLabOrderPatientName(pt ? getPatientFullName(pt) : '');
              }}
            >
              <option value="">-- Select Patient --</option>
              {patients.map(p => (
                <option key={p.uhid} value={p.uhid}>
                  {p.uhid} — {getPatientFullName(p)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={styles.fieldLabel}>Select Lab Tests</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
              {labTests.map(t => {
                const checked = selectedTestIds.includes(t.id);
                return (
                  <label key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', cursor: 'pointer', padding: '4px 8px', border: '1px solid #cbd5e1', borderRadius: '6px', background: checked ? '#f0fdfa' : '#fff' }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setSelectedTestIds(prev => checked ? prev.filter(id => id !== t.id) : [...prev, t.id])}
                    />
                    <span>{t.code} ({t.name})</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
        <button
          type="button"
          className={styles.btnPrimary}
          style={{ marginBottom: '14px' }}
          disabled={!labOrderUhid || selectedTestIds.length === 0}
          onClick={async () => {
            setError('');
            setLabMessage('');
            try {
              const testsPayload = selectedTestIds.map(id => {
                const found = labTests.find(t => t.id === id);
                return { test_id: id, test_name: found?.name || id };
              });
              const created = await investigationApi.createInvestigationBatch({
                uhid: labOrderUhid,
                patient_name: labOrderPatientName || labOrderUhid,
                doctor_name: doctorName || 'Consultant Doctor',
                tests: testsPayload,
              });
              setLabMessage(`Ordered ${created.length} lab test(s) for ${labOrderPatientName}.`);
              setSelectedTestIds([]);
              loadWorkbench();
            } catch (err: any) {
              setError(err?.message || 'Failed to order investigations.');
            }
          }}
        >
          Send Investigation Order(s) to Lab
        </button>

        {completedLabs.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order / Lab ID</th>
                  <th>Patient</th>
                  <th>Test</th>
                  <th>Key Findings / Flags</th>
                  <th>Doctor Review</th>
                </tr>
              </thead>
              <tbody>
                {completedLabs.slice(0, 8).map(inv => (
                  <tr key={inv.id}>
                    <td><strong>{inv.order_no}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{inv.lab_id}</div></td>
                    <td>{inv.patient_name} ({inv.uhid})</td>
                    <td>{inv.test_name}</td>
                    <td>
                      {(inv.results || []).map((r, i) => (
                        <div key={i} style={{ fontSize: '12px' }}>
                          {r.parameter}: <strong>{r.value}</strong> {r.unit} [{r.flag || 'Normal'}]
                        </div>
                      ))}
                    </td>
                    <td>
                      {inv.doctor_reviewed ? (
                        <span className={styles.badgeGreen}>Reviewed</span>
                      ) : (
                        <button
                          type="button"
                          className={styles.btnSmall}
                          onClick={async () => {
                            await investigationApi.reviewLabResult(inv.id);
                            loadWorkbench();
                          }}
                        >
                          Mark Reviewed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GlobalBottomActionBar
        onPrint={() => window.print()}
        printLabel="Print Queue"
        statusMessage={`Doctor Workbench • ${appointments.length} OPD • ${admissions.length} IPD`}
      />
    </div>
  );
};

export default DoctorDashboard;
