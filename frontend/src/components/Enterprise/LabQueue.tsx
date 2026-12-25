import React, { useEffect, useState } from 'react';
import { CheckCircle2, FlaskConical, RefreshCw } from 'lucide-react';
import { investigationApi, type InvestigationRecord } from '../../api/clinicalApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const LabQueue: React.FC = () => {
  const [investigations, setInvestigations] = useState<InvestigationRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<InvestigationRecord | null>(null);
  const [labIdInput, setLabIdInput] = useState('');
  const [resultValue, setResultValue] = useState('');
  const [editableResults, setEditableResults] = useState<InvestigationRecord['results']>([]);
  const [impression, setImpression] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadQueue = async () => {
    setError('');
    try {
      const list = await investigationApi.getInvestigations();
      setInvestigations(list);
    } catch (err: any) {
      setError(err?.message || 'Unable to fetch diagnostic investigation queue.');
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const openOrder = (inv: InvestigationRecord) => {
    setSelected(inv);
    setLabIdInput(inv.lab_id || inv.sample_barcode || `LAB-${inv.id.slice(-4)}`);
    setResultValue(inv.results?.[0]?.value || '');
    setEditableResults(inv.results ? inv.results.map(r => ({ ...r })) : []);
    setImpression(inv.impression || '');
    setMessage('');
    setError('');
  };

  const transitionOrder = async (inv: InvestigationRecord, nextStatus: InvestigationRecord['sample_status']) => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (nextStatus === 'Sample Collected') {
        const collected = await investigationApi.collectSample(inv.id);
        setMessage(`Sample collected (${collected.sample_barcode || collected.lab_id}) for ${inv.order_no || inv.id}.`);
      } else {
        await investigationApi.updateInvestigation(inv.id, {
          sample_status: nextStatus,
          lab_id: inv.lab_id || `LAB-${inv.id.slice(-4)}`,
        });
        setMessage(`Order ${inv.order_no || inv.id} moved to '${nextStatus}'.`);
      }
      await loadQueue();
    } catch (err: any) {
      setError(err?.message || 'Failed to update sample status.');
    } finally {
      setSaving(false);
    }
  };

  const saveAndVerifyResult = async (markVerified: boolean) => {
    if (!selected) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updatedResults =
        editableResults && editableResults.length > 0
          ? editableResults
          : [{ parameter: selected.test_name, value: resultValue || 'Normal', unit: '', ref_range: 'Standard' }];

      const updated = await investigationApi.enterLabResults(selected.id, {
        lab_id: labIdInput.trim() || selected.lab_id,
        results: updatedResults,
        impression: impression.trim(),
        verify: markVerified,
      });
      setSelected(updated);
      setEditableResults(updated.results || []);
      setMessage(
        markVerified
          ? `Report ${updated.order_no || updated.id} verified & marked Completed.`
          : `Results saved for ${updated.order_no || updated.id}.`
      );
      await loadQueue();
    } catch (err: any) {
      setError(err?.message || 'Failed to save lab result.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = investigations.filter(i => statusFilter === 'all' || i.sample_status === statusFilter);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <FlaskConical size={24} color="#0f766e" />
            Lab Sample Collection &amp; Verification Queue
          </h1>
          <p className={styles.headerSubtitle}>
            Track specimen collection, assign Lab Sample IDs, enter diagnostic findings, and verify final reports.
          </p>
        </div>
        <div className={styles.headerActions}>
          <select
            className={styles.select}
            style={{ width: 'auto', minWidth: '170px' }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending Collection</option>
            <option value="Sample Collected">Sample Collected</option>
            <option value="Processing">Processing</option>
            <option value="Completed">Completed / Verified</option>
          </select>
          <button type="button" className={styles.btnSecondary} onClick={loadQueue}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.twoCol}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>
            <span>Result Entry &amp; Verification</span>
            {selected && <span className={`${styles.badge} ${styles.badgeBlue}`}>{selected.order_no || selected.id}</span>}
          </h2>
          {!selected ? (
            <p style={{ fontSize: '13.5px', color: '#64748b' }}>
              Select any order from the queue table to enter specimen results or perform pathologist verification.
            </p>
          ) : (
            <div className={styles.formGrid}>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Patient &amp; Ordered Test</label>
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>
                  {selected.patient_name} ({selected.uhid}) — {selected.test_name}
                </div>
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Lab / Sample Barcode ID</label>
                <input className={styles.input} value={labIdInput} onChange={e => setLabIdInput(e.target.value)} />
              </div>
              {editableResults.length > 0 ? (
                <div className={styles.fullSpan}>
                  <label className={styles.fieldLabel}>Structured Analyte Results &amp; Reference Ranges</label>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Parameter</th>
                          <th>Value</th>
                          <th>Unit</th>
                          <th>Ref Range</th>
                          <th>Flag</th>
                        </tr>
                      </thead>
                      <tbody>
                        {editableResults.map((row, idx) => (
                          <tr key={`${row.parameter}-${idx}`}>
                            <td><strong>{row.parameter}</strong></td>
                            <td>
                              <input
                                className={styles.input}
                                style={{ padding: '4px 8px', fontSize: '12.5px' }}
                                value={row.value}
                                onChange={e => {
                                  const val = e.target.value;
                                  setEditableResults(prev => prev.map((r, i) => (i === idx ? { ...r, value: val } : r)));
                                }}
                                placeholder="Enter value"
                              />
                            </td>
                            <td>{row.unit || '-'}</td>
                            <td>{row.ref_range || '-'}</td>
                            <td>
                              <span
                                className={`${styles.badge} ${
                                  row.flag === 'High' || row.flag === 'Low' || row.flag === 'Critical'
                                    ? styles.badgeAmber
                                    : styles.badgeGreen
                                }`}
                              >
                                {row.flag || 'Normal'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className={styles.fullSpan}>
                  <label className={styles.fieldLabel}>Primary Observed Result</label>
                  <input
                    className={styles.input}
                    value={resultValue}
                    onChange={e => setResultValue(e.target.value)}
                    placeholder="e.g. 13.8 g/dL"
                  />
                </div>
              )}
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Clinical Impression / Verifier Notes</label>
                <textarea
                  rows={3}
                  className={styles.textarea}
                  value={impression}
                  onChange={e => setImpression(e.target.value)}
                  placeholder="Pathologist / Diagnostic interpretation..."
                />
              </div>
              <div className={styles.fullSpan} style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  style={{ flex: 1 }}
                  disabled={saving}
                  onClick={() => saveAndVerifyResult(false)}
                >
                  Save Draft Result
                </button>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  style={{ flex: 1 }}
                  disabled={saving}
                  onClick={() => saveAndVerifyResult(true)}
                >
                  <CheckCircle2 size={15} /> Verify &amp; Complete
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Investigation Worklist ({filtered.length})</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order / Lab ID</th>
                  <th>Patient</th>
                  <th>Test / Category</th>
                  <th>Status</th>
                  <th>Step Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                      No investigations in this filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map(inv => (
                    <tr key={inv.id}>
                      <td>
                        <strong>{inv.order_no || inv.id}</strong>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{inv.lab_id || 'Unassigned'}</div>
                      </td>
                      <td>
                        <div>{inv.patient_name}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{inv.uhid}</div>
                      </td>
                      <td>
                        <div>{inv.test_name}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{inv.category}</div>
                      </td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            inv.sample_status === 'Completed' || inv.sample_status === 'Delivered'
                              ? styles.badgeGreen
                              : inv.sample_status === 'Processing'
                                ? styles.badgeAmber
                                : styles.badgeBlue
                          }`}
                        >
                          {inv.sample_status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {inv.sample_status === 'Pending' && (
                            <button
                              type="button"
                              className={styles.btnSmall}
                              onClick={() => transitionOrder(inv, 'Sample Collected')}
                            >
                              Collect
                            </button>
                          )}
                          {inv.sample_status === 'Sample Collected' && (
                            <button
                              type="button"
                              className={styles.btnSmall}
                              onClick={() => transitionOrder(inv, 'Processing')}
                            >
                              Process
                            </button>
                          )}
                          <button type="button" className={styles.btnSmall} onClick={() => openOrder(inv)}>
                            Enter / Verify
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
      </div>

      <GlobalBottomActionBar
        onSave={() => saveAndVerifyResult(true)}
        saveLabel="Verify Selected"
        saveDisabled={!selected}
        onPrint={() => window.print()}
        isSaving={saving}
        statusMessage={`Lab Queue • ${filtered.length} investigation orders`}
      />
    </div>
  );
};

export default LabQueue;
