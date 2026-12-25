import React, { useEffect, useState } from 'react';
import { Activity, FileText, Package, Radio, RefreshCw, Siren } from 'lucide-react';
import { workflowApi } from '../../api/workflowApi';
import { medicineApi, type MedicineRecord } from '../../api/masterApi';
import { bedApi, type BedRecord } from '../../api/hospitalApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

type HubTab = 'emergency' | 'radiology' | 'mrd' | 'substores';

interface ClinicalOperationsHubProps {
  initialTab?: HubTab;
}

const ClinicalOperationsHub: React.FC<ClinicalOperationsHubProps> = ({ initialTab = 'emergency' }) => {
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [erList, setErList] = useState<any[]>([]);
  const [radList, setRadList] = useState<any[]>([]);
  const [substores, setSubstores] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [beds, setBeds] = useState<BedRecord[]>([]);
  const [medicines, setMedicines] = useState<MedicineRecord[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // ER form
  const [erName, setErName] = useState('');
  const [erAnon, setErAnon] = useState(false);
  const [erTriage, setErTriage] = useState('Red - Resuscitation');
  const [erComplaint, setErComplaint] = useState('');
  const [transferBedNo, setTransferBedNo] = useState('GEN-01');

  // Radiology form
  const [radUhid, setRadUhid] = useState('');
  const [radModality, setRadModality] = useState('X-Ray');
  const [radStudy, setRadStudy] = useState('Chest PA View');

  // MRD lookup
  const [mrdUhid, setMrdUhid] = useState('');
  const [mrdSummary, setMrdSummary] = useState<any>(null);

  // Sub-store transfer
  const [subId, setSubId] = useState('SUB-000001');
  const [trfMedId, setTrfMedId] = useState('');
  const [trfQty, setTrfQty] = useState(5);

  const loadAll = async () => {
    setError('');
    try {
      const [er, rad, subs, trfs, bedRes, medRes] = await Promise.all([
        workflowApi.getEmergencyVisits().catch(() => []),
        workflowApi.getRadiologyOrders().catch(() => []),
        workflowApi.getSubStores().catch(() => []),
        workflowApi.getStockTransfers().catch(() => []),
        bedApi.getBeds().catch(() => []),
        medicineApi.getMedicines({ active_only: true }).catch(() => ({ medicines: [] as MedicineRecord[] })),
      ]);
      setErList(er);
      setRadList(rad);
      setSubstores(subs);
      if (subs.length > 0 && !subId) setSubId(subs[0].id);
      setTransfers(trfs);
      setBeds(bedRes);
      const meds = medRes.medicines || [];
      setMedicines(meds);
      if (meds.length > 0 && !trfMedId) setTrfMedId(meds[0].id);
    } catch (err: any) {
      setError(err?.message || 'Unable to load clinical operations.');
    }
  };

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <Activity size={24} color="#0f766e" />
            Clinical &amp; Specialty Operations Hub
          </h1>
          <p className={styles.headerSubtitle}>
            Emergency &amp; Triage, Radiology (X-Ray/USG/CT/MRI), Longitudinal Medical Records (Patient 360), and Sub-Store Transfers.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadAll}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button type="button" className={tab === 'emergency' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('emergency')}>
          <Siren size={14} /> Emergency &amp; Triage ({erList.length})
        </button>
        <button type="button" className={tab === 'radiology' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('radiology')}>
          <Radio size={14} /> Radiology ({radList.length})
        </button>
        <button type="button" className={tab === 'mrd' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('mrd')}>
          <FileText size={14} /> Medical Records (MRD)
        </button>
        <button type="button" className={tab === 'substores' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('substores')}>
          <Package size={14} /> Sub-Stores &amp; Transfers ({substores.length})
        </button>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      {tab === 'emergency' && (
        <div className={styles.twoCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Emergency Intake &amp; Triage</h2>
            <div className={styles.formGrid}>
              <div className={styles.fullSpan}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={erAnon} onChange={e => setErAnon(e.target.checked)} />
                  <span>Anonymous / Unknown Emergency Patient</span>
                </label>
              </div>
              <div>
                <label className={styles.fieldLabel}>Patient Name</label>
                <input className={styles.input} value={erName} onChange={e => setErName(e.target.value)} placeholder={erAnon ? 'Unknown Emergency Patient' : 'Patient Name'} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Triage Category</label>
                <select className={styles.select} value={erTriage} onChange={e => setErTriage(e.target.value)}>
                  <option value="Red - Resuscitation">Red - Resuscitation</option>
                  <option value="Orange - Emergency">Orange - Emergency</option>
                  <option value="Yellow - Urgent">Yellow - Urgent</option>
                  <option value="Green - Non-Urgent">Green - Non-Urgent</option>
                </select>
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Chief Complaint / Trauma Details</label>
                <input className={styles.input} value={erComplaint} onChange={e => setErComplaint(e.target.value)} placeholder="e.g. Chest pain / RTA" />
              </div>
              <div className={styles.fullSpan}>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={async () => {
                    setError('');
                    try {
                      const created = await workflowApi.registerEmergency({
                        patient_name: erName,
                        is_anonymous: erAnon,
                        triage_level: erTriage,
                        chief_complaint: erComplaint,
                      });
                      setMessage(`Registered ${created.er_no} (${created.triage_level}).`);
                      setErName('');
                      setErComplaint('');
                      loadAll();
                    } catch (err: any) {
                      setError(err?.message || 'Failed to register ER visit.');
                    }
                  }}
                >
                  Register Emergency Case
                </button>
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Active &amp; Recent ER Cases</h2>
            <div style={{ marginBottom: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px' }}>Transfer to Vacant Bed:</span>
              <select className={styles.select} style={{ width: 'auto' }} value={transferBedNo} onChange={e => setTransferBedNo(e.target.value)}>
                {beds.filter(b => b.status === 'Vacant').map(b => (
                  <option key={b.id} value={b.bed_number}>{b.bed_number} ({b.ward_name})</option>
                ))}
              </select>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>ER No</th><th>Patient</th><th>Triage</th><th>Outcome</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {erList.map(e => (
                    <tr key={e.id}>
                      <td><strong>{e.er_no}</strong></td>
                      <td>{e.patient_name} ({e.uhid})</td>
                      <td>{e.triage_level}</td>
                      <td>{e.outcome}</td>
                      <td>
                        {e.status === 'Active' && (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button type="button" className={styles.btnSmall} onClick={async () => { await workflowApi.transitionEmergency(e.id, 'transfer-ipd', { bed_number: transferBedNo }); loadAll(); }}>Admit IPD</button>
                            <button type="button" className={styles.btnSmall} onClick={async () => { await workflowApi.transitionEmergency(e.id, 'discharge'); loadAll(); }}>Discharge</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'radiology' && (
        <div className={styles.twoCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>New Radiology Order (X-Ray / USG / CT / MRI)</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Patient UHID</label>
                <input className={styles.input} value={radUhid} onChange={e => setRadUhid(e.target.value)} placeholder="UHID" />
              </div>
              <div>
                <label className={styles.fieldLabel}>Modality</label>
                <select className={styles.select} value={radModality} onChange={e => setRadModality(e.target.value)}>
                  <option value="X-Ray">X-Ray</option>
                  <option value="Ultrasound">Ultrasound</option>
                  <option value="CT">CT Scan</option>
                  <option value="MRI">MRI</option>
                </select>
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Study Name</label>
                <input className={styles.input} value={radStudy} onChange={e => setRadStudy(e.target.value)} />
              </div>
              <div className={styles.fullSpan}>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={async () => {
                    const created = await workflowApi.createRadiologyOrder({ uhid: radUhid, patient_name: radUhid || 'Patient', modality: radModality, study_name: radStudy });
                    setMessage(`Ordered ${created.rad_no} (${created.modality}).`);
                    loadAll();
                  }}
                >
                  Create Radiology Order
                </button>
              </div>
            </div>
          </div>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Radiology Worklist</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Rad No</th><th>Patient</th><th>Modality / Study</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {radList.map(r => (
                    <tr key={r.id}>
                      <td><strong>{r.rad_no}</strong></td>
                      <td>{r.uhid || r.patient_name}</td>
                      <td>{r.modality} — {r.study_name}</td>
                      <td>{r.status}</td>
                      <td>
                        {r.status !== 'Verified' && (
                          <button type="button" className={styles.btnSmall} onClick={async () => { await workflowApi.updateRadiologyOrder(r.id, { status: 'Verified', impression: 'Normal study' }); loadAll(); }}>
                            Verify Report
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'mrd' && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Medical Records (Patient 360 Longitudinal Summary)</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input className={styles.input} style={{ maxWidth: '280px' }} value={mrdUhid} onChange={e => setMrdUhid(e.target.value)} placeholder="Enter Patient UHID..." />
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={async () => {
                setError('');
                try {
                  const res = await workflowApi.getMedicalRecordSummary(mrdUhid.trim());
                  setMrdSummary(res);
                } catch (err: any) {
                  setError(err?.message || 'Patient not found.');
                  setMrdSummary(null);
                }
              }}
            >
              Load Patient 360
            </button>
          </div>
          {mrdSummary && (
            <div style={{ fontSize: '13.5px', lineHeight: 1.7 }}>
              <strong>{mrdSummary.patient?.firstName} {mrdSummary.patient?.lastName} ({mrdSummary.patient?.uhid})</strong>
              <div>Visits: {mrdSummary.visits?.length || 0} | Prescriptions: {mrdSummary.prescriptions?.length || 0} | Lab Orders: {mrdSummary.investigations?.length || 0} | Radiology: {mrdSummary.radiology?.length || 0} | Echo: {mrdSummary.echo_reports?.length || 0} | OT: {mrdSummary.ot_entries?.length || 0} | Admissions: {mrdSummary.admissions?.length || 0} | Discharges: {mrdSummary.discharges?.length || 0} | ER: {mrdSummary.emergency_visits?.length || 0}</div>
            </div>
          )}
        </div>
      )}

      {tab === 'substores' && (
        <div className={styles.twoCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Request Main Store -&gt; Sub-Store Transfer</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Target Sub-Store</label>
                <select className={styles.select} value={subId} onChange={e => setSubId(e.target.value)}>
                  {substores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Medicine / Consumable</label>
                <select className={styles.select} value={trfMedId} onChange={e => setTrfMedId(e.target.value)}>
                  {medicines.map(m => <option key={m.id} value={m.id}>{m.brandName} (Stock: {m.stockQty ?? 0})</option>)}
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Quantity</label>
                <input type="number" min={1} className={styles.input} value={trfQty} onChange={e => setTrfQty(Math.max(1, Number(e.target.value)))} />
              </div>
              <div className={styles.fullSpan}>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={async () => {
                    const med = medicines.find(m => m.id === trfMedId);
                    if (!med) return;
                    const trf = await workflowApi.createStockTransfer({
                      substore_id: subId,
                      items: [{ medicine_id: med.id, brand_name: med.brandName, qty: trfQty }],
                    });
                    setMessage(`Transfer request ${trf.trf_no} created.`);
                    loadAll();
                  }}
                >
                  Request Stock Transfer
                </button>
              </div>
            </div>
          </div>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Stock Transfers</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Transfer #</th><th>Sub-Store</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {transfers.map(t => (
                    <tr key={t.id}>
                      <td><strong>{t.trf_no}</strong></td>
                      <td>{t.substore_name}</td>
                      <td>{t.status}</td>
                      <td>
                        {t.status === 'Requested' && <button type="button" className={styles.btnSmall} onClick={async () => { await workflowApi.transitionStockTransfer(t.id, 'dispatch'); loadAll(); }}>Dispatch</button>}
                        {t.status === 'Dispatched' && <button type="button" className={styles.btnSmall} onClick={async () => { await workflowApi.transitionStockTransfer(t.id, 'receive'); loadAll(); }}>Receive</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <GlobalBottomActionBar onPrint={() => window.print()} statusMessage="Clinical & Specialty Operations" />
    </div>
  );
};

export default ClinicalOperationsHub;
