import React, { useEffect, useState } from 'react';
import { BedDouble, CheckSquare, HeartPulse, Plus, RefreshCw } from 'lucide-react';
import { admissionApi, bedApi, type AdmissionRecord, type BedRecord } from '../../api/hospitalApi';
import { workflowApi, type NursingTaskRecord } from '../../api/workflowApi';
import { authApi } from '../../api/authApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const NursingStation: React.FC = () => {
  const session = authApi.getStoredSession();
  const nurseDefaultName = session?.user?.full_name || 'Ward Nurse';

  const [admissions, setAdmissions] = useState<AdmissionRecord[]>([]);
  const [beds, setBeds] = useState<BedRecord[]>([]);
  const [tasks, setTasks] = useState<NursingTaskRecord[]>([]);
  const [selectedAdmissionId, setSelectedAdmissionId] = useState('');
  const [taskType, setTaskType] = useState<'Vitals' | 'MAR' | 'Handover'>('Vitals');
  const [bp, setBp] = useState('120/80');
  const [pulse, setPulse] = useState('76');
  const [temp, setTemp] = useState('98.4');
  const [spo2, setSpo2] = useState('98%');
  const [medicationName, setMedicationName] = useState('');
  const [dose, setDose] = useState('');
  const [route, setRoute] = useState('Oral');
  const [handoverNotes, setHandoverNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadStation = async () => {
    setError('');
    try {
      const [admList, bedList, taskList] = await Promise.all([
        admissionApi.getAdmissions({ status: 'Admitted' }),
        bedApi.getBeds(),
        workflowApi.getNursingTasks(),
      ]);
      setAdmissions(admList);
      setBeds(bedList);
      setTasks(taskList);
      if (!selectedAdmissionId && admList.length > 0) {
        setSelectedAdmissionId(admList[0].id);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load nursing station.');
    }
  };

  useEffect(() => {
    loadStation();
  }, []);

  const selectedAdmission = admissions.find(a => a.id === selectedAdmissionId);

  const handleSaveTask = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setMessage('');
    if (!selectedAdmission) {
      setError('Select an active admitted inpatient first.');
      return;
    }
    setSaving(true);
    try {
      await workflowApi.createNursingTask({
        uhid: selectedAdmission.uhid,
        admission_id: selectedAdmission.id,
        patient_name: selectedAdmission.patient_name,
        bed_number: selectedAdmission.bed_number,
        task_type: taskType,
        vitals: taskType === 'Vitals' ? { bp, pulse, temp, spo2 } : undefined,
        medication_name: taskType === 'MAR' ? medicationName : undefined,
        dose: taskType === 'MAR' ? dose : undefined,
        route: taskType === 'MAR' ? route : undefined,
        handover_notes: handoverNotes.trim() || undefined,
        nurse_name: nurseDefaultName,
        status: taskType === 'MAR' ? 'Due' : 'Completed',
        recorded_at: new Date().toISOString(),
      });
      setMessage(`${taskType} entry recorded for ${selectedAdmission.patient_name} (${selectedAdmission.bed_number}).`);
      setMedicationName('');
      setDose('');
      setHandoverNotes('');
      await loadStation();
    } catch (err: any) {
      setError(err?.message || 'Unable to record nursing task.');
    } finally {
      setSaving(false);
    }
  };

  const markAdministered = async (t: NursingTaskRecord) => {
    try {
      await workflowApi.updateNursingTask(t.id, { status: 'Administered' });
      await loadStation();
    } catch (err: any) {
      setError(err?.message || 'Failed to update MAR status.');
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <HeartPulse size={24} color="#0f766e" />
            Nursing Station — Vitals, MAR &amp; Shift Handover
          </h1>
          <p className={styles.headerSubtitle}>
            Monitor occupied ward beds, chart patient vitals, track Medication Administration Records (MAR), and record shift notes.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadStation}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Admitted Patients</span>
          <span className={styles.kpiValue}>{admissions.length}</span>
          <span className={styles.kpiSub}>Active IPD under ward care</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Occupied Beds</span>
          <span className={styles.kpiValue}>{beds.filter(b => b.status === 'Occupied').length}</span>
          <span className={styles.kpiSub}>Out of {beds.length} total beds</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Due MAR Doses</span>
          <span className={styles.kpiValue}>{tasks.filter(t => t.task_type === 'MAR' && t.status === 'Due').length}</span>
          <span className={styles.kpiSub}>Pending bedside administration</span>
        </div>
      </div>

      <div className={styles.twoCol}>
        <form className={styles.card} onSubmit={handleSaveTask}>
          <h2 className={styles.cardTitle}>
            <span>Record Nursing Chart Entry</span>
            <Plus size={16} color="#0f766e" />
          </h2>
          <div className={styles.formGrid}>
            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Admitted Patient &amp; Bed *</label>
              <select
                className={styles.select}
                value={selectedAdmissionId}
                onChange={e => setSelectedAdmissionId(e.target.value)}
              >
                {admissions.length === 0 ? (
                  <option value="">No active IPD admissions</option>
                ) : (
                  admissions.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.bed_number} — {a.patient_name} ({a.uhid})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Entry Type</label>
              <select
                className={styles.select}
                value={taskType}
                onChange={e => setTaskType(e.target.value as 'Vitals' | 'MAR' | 'Handover')}
              >
                <option value="Vitals">Vitals Monitoring</option>
                <option value="MAR">MAR (Medication Administration)</option>
                <option value="Handover">Shift Handover Note</option>
              </select>
            </div>

            {taskType === 'Vitals' && (
              <>
                <div>
                  <label className={styles.fieldLabel}>BP (mmHg)</label>
                  <input className={styles.input} value={bp} onChange={e => setBp(e.target.value)} />
                </div>
                <div>
                  <label className={styles.fieldLabel}>Pulse (/min)</label>
                  <input className={styles.input} value={pulse} onChange={e => setPulse(e.target.value)} />
                </div>
                <div>
                  <label className={styles.fieldLabel}>Temp (°F)</label>
                  <input className={styles.input} value={temp} onChange={e => setTemp(e.target.value)} />
                </div>
                <div>
                  <label className={styles.fieldLabel}>SpO2</label>
                  <input className={styles.input} value={spo2} onChange={e => setSpo2(e.target.value)} />
                </div>
              </>
            )}

            {taskType === 'MAR' && (
              <>
                <div className={styles.fullSpan}>
                  <label className={styles.fieldLabel}>Medication Name *</label>
                  <input
                    className={styles.input}
                    value={medicationName}
                    onChange={e => setMedicationName(e.target.value)}
                    required
                    placeholder="e.g. Inj. Ceftriaxone 1g"
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel}>Dose</label>
                  <input className={styles.input} value={dose} onChange={e => setDose(e.target.value)} placeholder="1g BD" />
                </div>
                <div>
                  <label className={styles.fieldLabel}>Route</label>
                  <select className={styles.select} value={route} onChange={e => setRoute(e.target.value)}>
                    <option value="Oral">Oral</option>
                    <option value="IV">IV</option>
                    <option value="IM">IM</option>
                    <option value="SC">Subcutaneous</option>
                    <option value="Nebulization">Nebulization</option>
                  </select>
                </div>
              </>
            )}

            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Clinical / Shift Handover Notes</label>
              <textarea
                rows={2}
                className={styles.textarea}
                value={handoverNotes}
                onChange={e => setHandoverNotes(e.target.value)}
                placeholder="Observations, IV intake/output, or shift instructions..."
              />
            </div>

            <div className={styles.fullSpan}>
              <button
                type="submit"
                className={styles.btnPrimary}
                style={{ width: '100%' }}
                disabled={saving || !selectedAdmission}
              >
                {saving ? 'Saving...' : 'Save Nursing Entry'}
              </button>
            </div>
          </div>
        </form>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>
            <span>Nursing Log &amp; MAR Sheet ({tasks.length})</span>
            <BedDouble size={16} color="#0284c7" />
          </h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Bed / Patient</th>
                  <th>Type</th>
                  <th>Details</th>
                  <th>Nurse</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                      No nursing tasks recorded yet.
                    </td>
                  </tr>
                ) : (
                  tasks.map(t => (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.bed_number || '-'}</strong>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{t.patient_name}</div>
                      </td>
                      <td><span className={`${styles.badge} ${styles.badgeSlate}`}>{t.task_type}</span></td>
                      <td style={{ fontSize: '12.5px' }}>
                        {t.task_type === 'Vitals' && t.vitals
                          ? `BP ${t.vitals.bp} • P ${t.vitals.pulse} • T ${t.vitals.temp} • SpO2 ${t.vitals.spo2}`
                          : t.task_type === 'MAR'
                            ? `${t.medication_name} (${t.dose || '-'}, ${t.route || '-'})`
                            : t.handover_notes || '-'}
                        {t.task_type !== 'Handover' && t.handover_notes && (
                          <div style={{ color: '#64748b', fontSize: '11.5px' }}>{t.handover_notes}</div>
                        )}
                      </td>
                      <td>{t.nurse_name}</td>
                      <td>
                        {t.status === 'Due' ? (
                          <button type="button" className={styles.btnSmall} onClick={() => markAdministered(t)}>
                            <CheckSquare size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            Mark Administered
                          </button>
                        ) : (
                          <span className={`${styles.badge} ${styles.badgeGreen}`}>{t.status}</span>
                        )}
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
        onSave={() => handleSaveTask()}
        saveLabel="Save Chart"
        saveDisabled={!selectedAdmission}
        onPrint={() => window.print()}
        isSaving={saving}
        statusMessage={`Nursing Station • ${admissions.length} admitted patients`}
      />
    </div>
  );
};

export default NursingStation;
