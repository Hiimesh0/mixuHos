import React, { useEffect, useState } from 'react';
import { Pill, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { medicineApi, type MedicineRecord } from '../../api/masterApi';
import { patientApi, getPatientFullName, type PatientRecord } from '../../api/patientApi';
import { workflowApi, type PharmacyDispenseRecord, type PrescriptionOrderRecord } from '../../api/workflowApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

interface CartLine {
  medicine_id: string;
  brand_name: string;
  available_stock: number;
  unit_price: number;
  qty: number;
  dosage: string;
}

const PharmacyDispensing: React.FC = () => {
  const [medicines, setMedicines] = useState<MedicineRecord[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [dispenses, setDispenses] = useState<PharmacyDispenseRecord[]>([]);
  const [rxQueue, setRxQueue] = useState<PrescriptionOrderRecord[]>([]);
  const [activeRx, setActiveRx] = useState<PrescriptionOrderRecord | null>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<{ low_stock: any[]; expired_batches: any[]; expiring_soon: any[] }>({ low_stock: [], expired_batches: [], expiring_soon: [] });
  const [grnMedId, setGrnMedId] = useState('');
  const [grnBatchNo, setGrnBatchNo] = useState('');
  const [grnExpiry, setGrnExpiry] = useState('2028-12-31');
  const [grnQty, setGrnQty] = useState(50);
  const [grnSupplier, setGrnSupplier] = useState('');
  const [grnInvoice, setGrnInvoice] = useState('');
  const [uhid, setUhid] = useState('');
  const [patientName, setPatientName] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [selectedMedId, setSelectedMedId] = useState('');
  const [qty, setQty] = useState(1);
  const [dosage, setDosage] = useState('1-0-1 After Food');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadPharmacy = async () => {
    setError('');
    try {
      const [medsRes, ptsRes, dispList, rxList, batchList, ledgerList, alertRes] = await Promise.all([
        medicineApi.getMedicines({ active_only: true }),
        patientApi.getPatients(),
        workflowApi.getPharmacyDispenses(),
        workflowApi.getPrescriptions().catch(() => []),
        workflowApi.getMedicineBatches().catch(() => []),
        workflowApi.getStockLedger().catch(() => []),
        workflowApi.getInventoryAlerts().catch(() => ({ low_stock: [], expired_batches: [], expiring_soon: [] })),
      ]);
      const medList = medsRes.medicines || [];
      setMedicines(medList);
      if (!selectedMedId && medList.length > 0) setSelectedMedId(medList[0].id);
      if (!grnMedId && medList.length > 0) setGrnMedId(medList[0].id);
      setPatients(ptsRes.patients || []);
      setDispenses(dispList);
      setRxQueue(rxList.filter(r => r.status === 'Pending' || r.status === 'Partially Dispensed'));
      setBatches(batchList);
      setLedger(ledgerList);
      setAlerts(alertRes);
    } catch (err: any) {
      setError(err?.message || 'Unable to load pharmacy data.');
    }
  };

  useEffect(() => {
    loadPharmacy();
  }, []);

  const handlePatientSelect = (val: string) => {
    setUhid(val);
    const pt = patients.find(p => p.uhid === val || p.id === val);
    if (pt) setPatientName(getPatientFullName(pt));
  };

  const addToCart = () => {
    setError('');
    const med = medicines.find(m => m.id === selectedMedId);
    if (!med) return;
    const stock = Number(med.stockQty ?? 0);
    const price = Number(med.sellingPrice ?? 0);
    if (qty <= 0 || qty > stock) {
      setError(`Invalid quantity for ${med.brandName}. Available stock: ${stock}.`);
      return;
    }
    setCart(prev => {
      const idx = prev.findIndex(c => c.medicine_id === med.id);
      if (idx >= 0) {
        const nextQty = prev[idx].qty + qty;
        if (nextQty > stock) {
          setError(`Total requested exceeds available stock (${stock}) for ${med.brandName}.`);
          return prev;
        }
        return prev.map((c, i) => (i === idx ? { ...c, qty: nextQty, dosage } : c));
      }
      return [
        ...prev,
        {
          medicine_id: med.id,
          brand_name: med.brandName,
          available_stock: stock,
          unit_price: price,
          qty,
          dosage,
        },
      ];
    });
  };

  const handleDispense = async () => {
    setError('');
    setMessage('');
    if (cart.length === 0) {
      setError('Add at least one medicine to dispense.');
      return;
    }
    setSaving(true);
    try {
      const rec = await workflowApi.dispenseMedicines({
        uhid: uhid || undefined,
        patient_name: patientName.trim() || 'Walk-in Patient',
        prescription_id: activeRx?.id,
        rx_no: activeRx?.rx_no,
        idempotency_key: `DSP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        payment_mode: paymentMode,
        items: cart.map(c => ({
          medicine_id: c.medicine_id,
          brand_name: c.brand_name,
          qty: c.qty,
          unit_price: c.unit_price,
          dosage: c.dosage,
        })),
      });
      setMessage(`Dispensed ${rec.dispense_no} (Total ₹${rec.total_amount.toFixed(2)}). Inventory updated.`);
      setCart([]);
      setActiveRx(null);
      await loadPharmacy();
    } catch (err: any) {
      setError(err?.message || 'Dispense failed.');
    } finally {
      setSaving(false);
    }
  };

  const cartTotal = cart.reduce((acc, c) => acc + c.unit_price * c.qty, 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <Pill size={24} color="#0f766e" />
            Pharmacy Dispensing &amp; Live Stock Deduction
          </h1>
          <p className={styles.headerSubtitle}>
            Dispense patient prescriptions with batch lookup and automatic stock deduction from Medicine Master.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadPharmacy}>
            <RefreshCw size={15} /> Refresh Inventory
          </button>
        </div>
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      {(alerts.low_stock.length > 0 || alerts.expired_batches.length > 0 || alerts.expiring_soon.length > 0) && (
        <div className={styles.card} style={{ marginBottom: '16px', background: '#fffbeb', borderColor: '#fde68a' }}>
          <strong style={{ fontSize: '13.5px', color: '#92400e' }}>
            Inventory Alerts: {alerts.low_stock.length} Low Stock • {alerts.expired_batches.length} Expired Batches • {alerts.expiring_soon.length} Expiring Within 90 Days
          </strong>
        </div>
      )}

      {rxQueue.length > 0 && (
        <div className={styles.card} style={{ marginBottom: '16px' }}>
          <h2 className={styles.cardTitle}>
            <span>Doctor Prescription Queue ({rxQueue.length} Pending)</span>
          </h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rx No</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Medicines (Dispensed / Prescribed)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rxQueue.map(rx => (
                  <tr key={rx.id}>
                    <td><strong>{rx.rx_no}</strong></td>
                    <td>{rx.patient_name} ({rx.uhid})</td>
                    <td>{rx.doctor_name}</td>
                    <td>
                      {rx.items.map(it => (
                        <div key={it.line_id} style={{ fontSize: '12.5px', marginBottom: '3px' }}>
                          {it.brand_name} ({it.dosage}, {it.frequency}): <strong>{it.dispensed_qty}/{it.prescribed_qty}</strong> [{it.status}]
                          {it.status === 'Pending' && (
                            <button
                              type="button"
                              className={styles.btnSmall}
                              style={{ marginLeft: '6px', padding: '1px 6px', fontSize: '11px' }}
                              onClick={async () => {
                                await workflowApi.markPrescriptionItemUnavailable(rx.id, it.line_id, 'Out of stock');
                                loadPharmacy();
                              }}
                            >
                              Unavailable
                            </button>
                          )}
                        </div>
                      ))}
                    </td>
                    <td><span className={styles.badgeInfo}>{rx.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                          onClick={() => {
                            setActiveRx(rx);
                            setUhid(rx.uhid);
                            setPatientName(rx.patient_name);
                            const nextCart: CartLine[] = [];
                            for (const it of rx.items) {
                              if (it.status === 'Unavailable' || it.status === 'Dispensed' || it.status === 'Cancelled') continue;
                              const rem = Math.max(0, it.prescribed_qty - it.dispensed_qty);
                              if (rem <= 0) continue;
                              const med = medicines.find(m => m.id === it.medicine_id || m.brandName.toLowerCase() === it.brand_name.toLowerCase());
                              const avail = Number(med?.stockQty ?? 0);
                              const take = Math.min(rem, avail);
                              if (med && take > 0) {
                                nextCart.push({
                                  medicine_id: med.id,
                                  brand_name: med.brandName,
                                  available_stock: avail,
                                  unit_price: Number(med.sellingPrice ?? 0),
                                  qty: take,
                                  dosage: `${it.dosage} ${it.frequency}`,
                                });
                              }
                            }
                            setCart(nextCart);
                            setMessage(`Loaded ${rx.rx_no} (${nextCart.length} available items) into Dispense Counter.`);
                          }}
                        >
                          Load Rx
                        </button>
                        <button
                          type="button"
                          className={styles.btnSmall}
                          onClick={async () => {
                            await workflowApi.cancelPrescription(rx.id, 'Cancelled at Pharmacy');
                            loadPharmacy();
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className={styles.twoCol}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Dispense Counter</h2>
          <div className={styles.formGrid}>
            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Patient UHID (Optional)</label>
              <select className={styles.select} value={uhid} onChange={e => handlePatientSelect(e.target.value)}>
                <option value="">-- Walk-in / Direct Sale --</option>
                {patients.map(p => (
                  <option key={p.uhid} value={p.uhid}>
                    {p.uhid} — {getPatientFullName(p)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.fieldLabel}>Patient Name</label>
              <input
                className={styles.input}
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                placeholder="Walk-in Patient"
              />
            </div>
            <div>
              <label className={styles.fieldLabel}>Payment Mode</label>
              <select className={styles.select} value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="IPD Credit">IPD Credit</option>
              </select>
            </div>

            <div className={styles.fullSpan}>
              <label className={styles.fieldLabel}>Medicine (with Live Stock)</label>
              <select className={styles.select} value={selectedMedId} onChange={e => setSelectedMedId(e.target.value)}>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.brandName} ({m.strength || m.dosageForm}) — Stock: {m.stockQty ?? 0} • ₹{m.sellingPrice ?? 0}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.fieldLabel}>Quantity</label>
              <input
                type="number"
                min={1}
                className={styles.input}
                value={qty}
                onChange={e => setQty(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className={styles.fieldLabel}>Dosage Instructions</label>
              <input className={styles.input} value={dosage} onChange={e => setDosage(e.target.value)} />
            </div>
            <div className={styles.fullSpan}>
              <button type="button" className={styles.btnSecondary} style={{ width: '100%' }} onClick={addToCart}>
                <Plus size={15} /> Add Item to Dispense List
              </button>
            </div>
          </div>

          {cart.length > 0 && (
            <div style={{ marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 700 }}>
                <span>Current Slip ({cart.length} items)</span>
                <span>Total: ₹{cartTotal.toFixed(2)}</span>
              </div>
              {cart.map(c => (
                <div
                  key={c.medicine_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 0',
                    borderBottom: '1px dashed #e2e8f0',
                    fontSize: '13px',
                  }}
                >
                  <div>
                    <strong>{c.brand_name}</strong> × {c.qty} (₹{(c.unit_price * c.qty).toFixed(2)})
                  </div>
                  <button
                    type="button"
                    className={styles.btnSmall}
                    onClick={() => setCart(prev => prev.filter(item => item.medicine_id !== c.medicine_id))}
                    aria-label={`Remove ${c.brand_name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className={styles.btnPrimary}
                style={{ width: '100%', marginTop: '12px' }}
                onClick={handleDispense}
                disabled={saving}
              >
                {saving ? 'Dispensing...' : `Confirm Dispense & Deduct Stock (₹${cartTotal.toFixed(2)})`}
              </button>
            </div>
          )}
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Recent Pharmacy Dispenses ({dispenses.length})</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Dispense #</th>
                  <th>Patient</th>
                  <th>Medicines</th>
                  <th>Amount</th>
                  <th>Status / Action</th>
                </tr>
              </thead>
              <tbody>
                {dispenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                      No medicines dispensed yet.
                    </td>
                  </tr>
                ) : (
                  dispenses.map(d => (
                    <tr key={d.id}>
                      <td><strong>{d.dispense_no}</strong></td>
                      <td>
                        <div>{d.patient_name}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{d.uhid || 'Walk-in'}</div>
                      </td>
                      <td style={{ fontSize: '12.5px' }}>
                        {d.items.map(i => `${i.brand_name} × ${i.qty}`).join(', ')}
                      </td>
                      <td><strong>₹{Number(d.total_amount).toFixed(2)}</strong></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <span className={`${styles.badge} ${styles.badgeGreen}`}>{d.status || d.payment_mode}</span>
                          {d.status !== 'Returned' && (
                            <button
                              type="button"
                              className={styles.btnSmall}
                              onClick={async () => {
                                await workflowApi.returnPharmacyDispense(d.id, 'Patient return');
                                setMessage(`Returned ${d.dispense_no} to inventory.`);
                                loadPharmacy();
                              }}
                            >
                              Return
                            </button>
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

      <div className={styles.twoCol} style={{ marginTop: '16px' }}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>GRN Stock Inward &amp; Batch Entry</h2>
          <div className={styles.formGrid}>
            <div>
              <label className={styles.fieldLabel}>Medicine</label>
              <select className={styles.select} value={grnMedId} onChange={e => setGrnMedId(e.target.value)}>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.brandName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.fieldLabel}>Batch Number</label>
              <input className={styles.input} value={grnBatchNo} onChange={e => setGrnBatchNo(e.target.value)} placeholder="e.g. B-2026-01" />
            </div>
            <div>
              <label className={styles.fieldLabel}>Expiry Date</label>
              <input type="date" className={styles.input} value={grnExpiry} onChange={e => setGrnExpiry(e.target.value)} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Quantity Received</label>
              <input type="number" min={1} className={styles.input} value={grnQty} onChange={e => setGrnQty(Math.max(1, Number(e.target.value)))} />
            </div>
            <div>
              <label className={styles.fieldLabel}>Supplier Name</label>
              <input className={styles.input} value={grnSupplier} onChange={e => setGrnSupplier(e.target.value)} placeholder="e.g. MedPlus Distributors" />
            </div>
            <div>
              <label className={styles.fieldLabel}>Invoice No</label>
              <input className={styles.input} value={grnInvoice} onChange={e => setGrnInvoice(e.target.value)} placeholder="INV-001" />
            </div>
            <div className={styles.fullSpan}>
              <button
                type="button"
                className={styles.btnPrimary}
                disabled={!grnMedId || !grnBatchNo.trim()}
                onClick={async () => {
                  setError('');
                  try {
                    const grn = await workflowApi.receiveGRN({
                      supplier_name: grnSupplier.trim() || 'Direct Supplier',
                      invoice_no: grnInvoice.trim(),
                      items: [{ medicine_id: grnMedId, batch_no: grnBatchNo.trim(), expiry_date: grnExpiry, qty: grnQty }],
                    });
                    setMessage(`GRN ${grn.grn_no} received. Batch stock updated.`);
                    setGrnBatchNo('');
                    loadPharmacy();
                  } catch (err: any) {
                    setError(err?.message || 'GRN receive failed.');
                  }
                }}
              >
                Receive GRN &amp; Create Batch
              </button>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Active Batches (FEFO) &amp; Stock Ledger</h2>
          <div className={styles.tableWrap} style={{ maxHeight: '220px', overflowY: 'auto', marginBottom: '10px' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {batches.map(b => (
                  <tr key={b.id}>
                    <td>{b.brand_name}</td>
                    <td><strong>{b.batch_no}</strong></td>
                    <td>{b.expiry_date}</td>
                    <td>{b.qty_available}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Recent Stock Movements ({ledger.length})</div>
          <div className={styles.tableWrap} style={{ maxHeight: '160px', overflowY: 'auto' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Ref</th>
                  <th>Medicine</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {ledger.slice(0, 10).map(l => (
                  <tr key={l.id}>
                    <td>{l.movement_type}</td>
                    <td>{l.ref_no}</td>
                    <td>{l.brand_name}</td>
                    <td><strong>{l.qty_change > 0 ? `+${l.qty_change}` : l.qty_change}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <GlobalBottomActionBar
        onSave={handleDispense}
        saveLabel="Confirm Dispense"
        saveDisabled={cart.length === 0}
        onPrint={() => window.print()}
        isSaving={saving}
        isDirty={cart.length > 0}
        statusMessage={`Cart: ${cart.length} items • ₹${cartTotal.toFixed(2)}`}
      />
    </div>
  );
};

export default PharmacyDispensing;
