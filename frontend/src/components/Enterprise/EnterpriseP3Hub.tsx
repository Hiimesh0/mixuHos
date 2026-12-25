import React, { useEffect, useState } from 'react';
import { Building2, Download, Droplets, FileJson, Plus, RefreshCw } from 'lucide-react';
import { patientApi, getPatientFullName, type PatientRecord } from '../../api/patientApi';
import { workflowApi, type BloodBankUnitRecord, type BranchRecord } from '../../api/workflowApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

type P3Tab = 'branches' | 'blood_bank' | 'fhir';

const EnterpriseP3Hub: React.FC = () => {
  const [tab, setTab] = useState<P3Tab>('branches');
  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [units, setUnits] = useState<BloodBankUnitRecord[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);

  // Branch form
  const [brCode, setBrCode] = useState('');
  const [brName, setBrName] = useState('');
  const [brCity, setBrCity] = useState('');
  const [brPhone, setBrPhone] = useState('');

  // Blood unit form
  const [bagNo, setBagNo] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [component, setComponent] = useState('PRBC');
  const [expiryDate, setExpiryDate] = useState('');
  const [targetUhid, setTargetUhid] = useState('');
  const [targetName, setTargetName] = useState('');

  // FHIR export
  const [fhirUhid, setFhirUhid] = useState('');
  const [fhirBundle, setFhirBundle] = useState<Record<string, any> | null>(null);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setError('');
    try {
      const [brList, unitList, ptsRes] = await Promise.all([
        workflowApi.getBranches().catch(() => []),
        workflowApi.getBloodUnits().catch(() => []),
        patientApi.getPatients().catch(() => ({ patients: [] as PatientRecord[] })),
      ]);
      setBranches(brList);
      setUnits(unitList);
      const pts = ptsRes.patients || [];
      setPatients(pts);
      if (!fhirUhid && pts.length > 0) setFhirUhid(pts[0].uhid);
      if (!targetUhid && pts.length > 0) {
        setTargetUhid(pts[0].uhid);
        setTargetName(getPatientFullName(pts[0]));
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load P3 enterprise workspace.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.createBranch({
        code: brCode.trim().toUpperCase(),
        name: brName.trim(),
        city: brCity.trim(),
        phone: brPhone.trim(),
      });
      setMessage(`Branch '${rec.name}' (${rec.code}) added.`);
      setBrCode('');
      setBrName('');
      setBrCity('');
      setBrPhone('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to add branch.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddBloodUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.addBloodUnit({
        bag_no: bagNo.trim().toUpperCase(),
        blood_group: bloodGroup,
        component,
        expiry_date: expiryDate,
      });
      setMessage(`Blood unit ${rec.bag_no} (${rec.blood_group} ${rec.component}) added to inventory.`);
      setBagNo('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to register blood unit.');
    } finally {
      setSaving(false);
    }
  };

  const actBloodUnit = async (unit: BloodBankUnitRecord, action: 'reserve' | 'issue') => {
    setError('');
    setMessage('');
    try {
      await workflowApi.actOnBloodUnit(unit.id, action, {
        uhid: targetUhid || unit.reserved_uhid,
        patient_name: targetName || unit.reserved_patient_name || 'Inpatient',
      });
      setMessage(`Bag ${unit.bag_no} ${action === 'reserve' ? 'cross-matched & reserved' : 'issued'} successfully.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || `Failed to ${action} blood unit.`);
    }
  };

  const fetchFhirBundle = async () => {
    if (!fhirUhid) return;
    setError('');
    try {
      const bundle = await workflowApi.getFhirPatientBundle(fhirUhid);
      setFhirBundle(bundle);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate HL7 FHIR R4 Bundle.');
    }
  };

  const downloadFhirJson = () => {
    if (!fhirBundle) return;
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/fhir+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fhir_bundle_${fhirUhid}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <Building2 size={24} color="#0f766e" />
            Enterprise P3 Hub — Multi-Branch, Blood Bank &amp; HL7 FHIR R4
          </h1>
          <p className={styles.headerSubtitle}>
            Manage multi-campus hospital branches, blood component cross-matching &amp; issue, and HL7 FHIR R4 patient bundles.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadAll}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" className={tab === 'branches' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('branches')}>
          <Building2 size={15} /> Multi-Branch Directory ({branches.length})
        </button>
        <button type="button" className={tab === 'blood_bank' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('blood_bank')}>
          <Droplets size={15} /> Blood Bank &amp; Cross-Match ({units.length})
        </button>
        <button type="button" className={tab === 'fhir' ? styles.btnPrimary : styles.btnSecondary} onClick={() => setTab('fhir')}>
          <FileJson size={15} /> HL7 FHIR R4 Export &amp; SQL Migration
        </button>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      {tab === 'branches' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={handleCreateBranch}>
            <h2 className={styles.cardTitle}>
              <span>Add Hospital Campus / Branch</span>
              <Plus size={16} color="#0f766e" />
            </h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Branch Code *</label>
                <input className={styles.input} value={brCode} onChange={e => setBrCode(e.target.value)} placeholder="SURAT-WEST" required />
              </div>
              <div>
                <label className={styles.fieldLabel}>City</label>
                <input className={styles.input} value={brCity} onChange={e => setBrCity(e.target.value)} placeholder="Surat" />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Facility Name *</label>
                <input className={styles.input} value={brName} onChange={e => setBrName(e.target.value)} required />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Contact Phone</label>
                <input className={styles.input} value={brPhone} onChange={e => setBrPhone(e.target.value)} />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>
                  Save Branch
                </button>
              </div>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Registered Hospital Branches ({branches.length})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Code</th><th>Facility Name</th><th>City</th><th>Phone</th><th>Type</th></tr></thead>
                <tbody>
                  {branches.map(b => (
                    <tr key={b.id}>
                      <td><strong>{b.code}</strong></td>
                      <td>{b.name}</td>
                      <td>{b.city || '-'}</td>
                      <td>{b.phone || '-'}</td>
                      <td><span className={`${styles.badge} ${b.is_primary ? styles.badgeGreen : styles.badgeBlue}`}>{b.is_primary ? 'Primary' : 'Branch'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'blood_bank' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={handleAddBloodUnit}>
            <h2 className={styles.cardTitle}>Register Blood Component Unit</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Bag Number *</label>
                <input className={styles.input} value={bagNo} onChange={e => setBagNo(e.target.value)} placeholder="BB-2026-001" required />
              </div>
              <div>
                <label className={styles.fieldLabel}>Blood Group *</label>
                <select className={styles.select} value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Component</label>
                <select className={styles.select} value={component} onChange={e => setComponent(e.target.value)}>
                  <option value="PRBC">Packed RBC (PRBC)</option>
                  <option value="FFP">Fresh Frozen Plasma (FFP)</option>
                  <option value="Platelets">Platelet Concentrate</option>
                  <option value="Whole Blood">Whole Blood</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Expiry Date *</label>
                <input type="date" className={styles.input} value={expiryDate} onChange={e => setExpiryDate(e.target.value)} required />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>Add Blood Unit</button>
              </div>
            </div>

            <div style={{ marginTop: '18px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
              <label className={styles.fieldLabel}>Target Patient for Cross-Match / Issue</label>
              <select
                className={styles.select}
                value={targetUhid}
                onChange={e => {
                  setTargetUhid(e.target.value);
                  const pt = patients.find(p => p.uhid === e.target.value);
                  if (pt) setTargetName(getPatientFullName(pt));
                }}
              >
                <option value="">-- Select Registered Patient --</option>
                {patients.map(p => <option key={p.uhid} value={p.uhid}>{p.uhid} — {getPatientFullName(p)}</option>)}
              </select>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Blood Bank Inventory ({units.length})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Bag #</th><th>Group / Component</th><th>Expiry</th><th>Status</th><th>Cross-Match / Issue</th></tr></thead>
                <tbody>
                  {units.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No blood bags registered yet.</td></tr>
                  ) : (
                    units.map(u => (
                      <tr key={u.id}>
                        <td><strong>{u.bag_no}</strong></td>
                        <td><strong>{u.blood_group}</strong> • {u.component}</td>
                        <td>{u.expiry_date}</td>
                        <td>
                          <span className={`${styles.badge} ${u.status === 'Available' ? styles.badgeGreen : u.status === 'Reserved' ? styles.badgeAmber : styles.badgeSlate}`}>
                            {u.status}
                          </span>
                          {u.reserved_uhid && <div style={{ fontSize: '11px', color: '#64748b' }}>{u.reserved_uhid}</div>}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {u.status === 'Available' && (
                              <button type="button" className={styles.btnSmall} onClick={() => actBloodUnit(u, 'reserve')}>Reserve</button>
                            )}
                            {(u.status === 'Available' || u.status === 'Reserved') && (
                              <button type="button" className={styles.btnSmall} onClick={() => actBloodUnit(u, 'issue')}>Issue</button>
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

      {tab === 'fhir' && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>HL7 FHIR R4 Patient Bundle Generator &amp; Relational SQL Migration</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '14px' }}>
            <select className={styles.select} style={{ maxWidth: '340px' }} value={fhirUhid} onChange={e => setFhirUhid(e.target.value)}>
              <option value="">-- Select Patient UHID --</option>
              {patients.map(p => <option key={p.uhid} value={p.uhid}>{p.uhid} — {getPatientFullName(p)}</option>)}
            </select>
            <button type="button" className={styles.btnPrimary} onClick={fetchFhirBundle} disabled={!fhirUhid}>
              Generate FHIR R4 Bundle
            </button>
            {fhirBundle && (
              <button type="button" className={styles.btnSecondary} onClick={downloadFhirJson}>
                <Download size={15} /> Download FHIR JSON
              </button>
            )}
          </div>
          {fhirBundle && (
            <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '14px', borderRadius: '10px', fontSize: '12px', overflowX: 'auto', maxHeight: '340px' }}>
              {JSON.stringify(fhirBundle, null, 2)}
            </pre>
          )}
          <div style={{ marginTop: '16px', padding: '12px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px', color: '#334155' }}>
            <strong>PostgreSQL / SQLite Migration Command:</strong> Run{' '}
            <code>MIXU_DB_ENGINE=postgresql python manage.py migrate</code> followed by{' '}
            <code>MIXU_DB_ENGINE=postgresql python manage.py migrate_json_to_db</code> to migrate all JSON collections into normalized ORM tables without touching existing JSON backups.
          </div>
        </div>
      )}

      <GlobalBottomActionBar
        onPrint={() => window.print()}
        printLabel="Print P3 Summary"
        statusMessage={`Branches: ${branches.length} • Blood Units: ${units.length}`}
      />
    </div>
  );
};

export default EnterpriseP3Hub;
