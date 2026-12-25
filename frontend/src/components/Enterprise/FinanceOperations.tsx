import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, DollarSign, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { accountsApi } from '../../api/accountsApi';
import {
  workflowApi,
  type CashierClosingRecord,
  type ExpenseRecord,
  type RefundRequestRecord,
  type TPAClaimRecord,
} from '../../api/workflowApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

type TabKey = 'refunds' | 'expenses' | 'closing' | 'tpa';

const FinanceOperations: React.FC = () => {
  const [tab, setTab] = useState<TabKey>('refunds');
  const [refunds, setRefunds] = useState<RefundRequestRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [closings, setClosings] = useState<CashierClosingRecord[]>([]);
  const [claims, setClaims] = useState<TPAClaimRecord[]>([]);
  const [totalRevenueCollected, setTotalRevenueCollected] = useState(0);

  // Refund form
  const [rfdPatient, setRfdPatient] = useState('');
  const [rfdInvoice, setRfdInvoice] = useState('');
  const [rfdAmount, setRfdAmount] = useState('');
  const [rfdReason, setRfdReason] = useState('');

  // Expense form
  const [expCategory, setExpCategory] = useState('Pharmacy Purchase');
  const [expVendor, setExpVendor] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expMode, setExpMode] = useState('Bank Transfer');

  // Cashier closing form
  const [clsShift, setClsShift] = useState('Morning');
  const [clsOpening, setClsOpening] = useState('2000');
  const [clsCash, setClsCash] = useState('0');
  const [clsUpi, setClsUpi] = useState('0');
  const [clsCard, setClsCard] = useState('0');
  const [clsRefunds, setClsRefunds] = useState('0');
  const [clsActual, setClsActual] = useState('2000');

  // TPA Claim form
  const [tpaPatient, setTpaPatient] = useState('');
  const [tpaIpd, setTpaIpd] = useState('');
  const [tpaCompany, setTpaCompany] = useState('');
  const [tpaPolicy, setTpaPolicy] = useState('');
  const [tpaClaimed, setTpaClaimed] = useState('');
  const [tpaApproved, setTpaApproved] = useState('0');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canApproveRefund =
    authApi.hasPermission('finance_operations', 'approve') || authApi.hasPermission('accounts', 'approve');

  const loadAll = async () => {
    setError('');
    try {
      const [rfdList, expList, clsList, tpaList, accSum] = await Promise.all([
        workflowApi.getRefundRequests().catch(() => []),
        workflowApi.getExpenses().catch(() => []),
        workflowApi.getCashierClosings().catch(() => []),
        workflowApi.getTPAClaims().catch(() => []),
        accountsApi.getSummary({ period: 'all' }).catch(() => null),
      ]);
      setRefunds(rfdList);
      setExpenses(expList);
      setClosings(clsList);
      setClaims(tpaList);
      setTotalRevenueCollected(accSum?.financial_totals.total_collected ?? 0);
    } catch (err: any) {
      setError(err?.message || 'Unable to load financial operations.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const netOperatingSurplus = totalRevenueCollected - totalExpenses;

  const submitRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.createRefundRequest({
        patient_name: rfdPatient.trim(),
        invoice_no: rfdInvoice.trim(),
        requested_amount: Number(rfdAmount),
        reason: rfdReason.trim(),
      });
      setMessage(`Refund request ${rec.id} submitted (Pending Approval).`);
      setRfdAmount('');
      setRfdReason('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit refund request.');
    } finally {
      setSaving(false);
    }
  };

  const actRefund = async (id: string, action: 'approve' | 'reject') => {
    setError('');
    setMessage('');
    try {
      await workflowApi.actOnRefundRequest(id, action);
      setMessage(`Refund ${id} marked ${action === 'approve' ? 'Approved' : 'Rejected'}.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Refund approval action denied or failed.');
    }
  };

  const submitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.createExpense({
        category: expCategory,
        vendor: expVendor.trim(),
        description: expDesc.trim(),
        amount: Number(expAmount),
        payment_mode: expMode,
      });
      setMessage(`Expense voucher ${rec.id} saved.`);
      setExpVendor('');
      setExpDesc('');
      setExpAmount('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to record expense.');
    } finally {
      setSaving(false);
    }
  };

  const submitClosing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.createCashierClosing({
        shift: clsShift,
        opening_cash: Number(clsOpening),
        cash_collected: Number(clsCash),
        upi_collected: Number(clsUpi),
        card_collected: Number(clsCard),
        total_refunds: Number(clsRefunds),
        actual_cash_counted: Number(clsActual),
      });
      setMessage(`Shift closing ${rec.id} submitted. Drawer Variance: ₹${rec.variance.toFixed(2)}`);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit shift closing.');
    } finally {
      setSaving(false);
    }
  };

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const rec = await workflowApi.createTPAClaim({
        patient_name: tpaPatient.trim(),
        ipd_no: tpaIpd.trim(),
        insurance_company: tpaCompany.trim(),
        policy_number: tpaPolicy.trim(),
        claimed_amount: Number(tpaClaimed),
        approved_amount: Number(tpaApproved || 0),
      });
      setMessage(`TPA claim ${rec.id} created.`);
      setTpaPatient('');
      setTpaIpd('');
      setTpaClaimed('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to create TPA claim.');
    } finally {
      setSaving(false);
    }
  };

  const actOnClaim = async (
    cl: TPAClaimRecord,
    action: 'approve-preauth' | 'submit-claim' | 'settle' | 'reject'
  ) => {
    setError('');
    setMessage('');
    try {
      const payload: Record<string, unknown> = {};
      if (action === 'approve-preauth') {
        const amt = window.prompt('Enter Pre-Approved Amount (₹):', String(cl.approved_amount || cl.claimed_amount));
        if (amt === null) return;
        payload.approved_amount = Number(amt);
      } else if (action === 'settle') {
        const amt = window.prompt('Enter Final Settled Amount (₹):', String(cl.approved_amount || cl.claimed_amount));
        if (amt === null) return;
        payload.settled_amount = Number(amt);
      } else if (action === 'reject') {
        const reason = window.prompt('Enter Rejection Reason:');
        if (!reason || !reason.trim()) return;
        payload.remarks = reason.trim();
      }
      const updated = await workflowApi.actOnTPAClaim(cl.id, action, payload);
      setMessage(`TPA Claim ${updated.id} updated to '${updated.status}'.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Failed to update TPA claim.');
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <DollarSign size={24} color="#0f766e" />
            Finance Operations — Refunds, P&amp;L Expenses, Cashier Closing &amp; TPA Claims
          </h1>
          <p className={styles.headerSubtitle}>
            Controlled refund approvals, operating expense vouchers, cashier drawer reconciliation, and insurance TPA tracker.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={loadAll}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Pending Refunds</span>
          <span className={styles.kpiValue}>{refunds.filter(r => r.status === 'Pending').length}</span>
          <span className={styles.kpiSub}>Requires manager/accountant approval</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Total Expenses Recorded</span>
          <span className={styles.kpiValue}>₹{totalExpenses.toLocaleString('en-IN')}</span>
          <span className={styles.kpiSub}>
            Net Surplus vs Revenue: ₹{netOperatingSurplus.toLocaleString('en-IN')}
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Shift Closings</span>
          <span className={styles.kpiValue}>{closings.length}</span>
          <span className={styles.kpiSub}>Cash drawer reconciliations</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Active TPA Claims</span>
          <span className={styles.kpiValue}>{claims.filter(c => c.status !== 'Settled' && c.status !== 'Rejected').length}</span>
          <span className={styles.kpiSub}>Total claims logged: {claims.length}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(
          [
            ['refunds', 'Refund Approvals'],
            ['expenses', 'Expenses & P&L'],
            ['closing', 'Cashier Shift Closing'],
            ['tpa', 'Insurance / TPA Claims'],
          ] as Array<[TabKey, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={tab === key ? styles.btnPrimary : styles.btnSecondary}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {message && <div className={styles.bannerSuccess}>{message}</div>}
      {error && <div className={styles.bannerError}>{error}</div>}

      {tab === 'refunds' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={submitRefund}>
            <h2 className={styles.cardTitle}>Request Patient Refund</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Patient Name</label>
                <input className={styles.input} value={rfdPatient} onChange={e => setRfdPatient(e.target.value)} required />
              </div>
              <div>
                <label className={styles.fieldLabel}>Invoice / Receipt #</label>
                <input className={styles.input} value={rfdInvoice} onChange={e => setRfdInvoice(e.target.value)} />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Refund Amount (₹) *</label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  className={styles.input}
                  value={rfdAmount}
                  onChange={e => setRfdAmount(e.target.value)}
                  required
                />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Reason *</label>
                <textarea
                  rows={2}
                  className={styles.textarea}
                  value={rfdReason}
                  onChange={e => setRfdReason(e.target.value)}
                  required
                />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>
                  Submit Refund Request
                </button>
              </div>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Refund Approval Queue ({refunds.length})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID / Invoice</th>
                    <th>Patient</th>
                    <th>Amount</th>
                    <th>Reason</th>
                    <th>Status / Action</th>
                  </tr>
                </thead>
                <tbody>
                  {refunds.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No refund requests yet.</td></tr>
                  ) : (
                    refunds.map(r => (
                      <tr key={r.id}>
                        <td><strong>{r.id}</strong><div style={{ fontSize: '11.5px', color: '#64748b' }}>{r.invoice_no || '-'}</div></td>
                        <td>{r.patient_name || '-'}</td>
                        <td><strong>₹{Number(r.requested_amount).toFixed(2)}</strong></td>
                        <td>{r.reason}</td>
                        <td>
                          {r.status === 'Pending' && canApproveRefund ? (
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button type="button" className={styles.btnSmall} onClick={() => actRefund(r.id, 'approve')}>
                                <CheckCircle2 size={12} style={{ marginRight: '3px', verticalAlign: 'middle' }} /> Approve
                              </button>
                              <button type="button" className={styles.btnSmall} onClick={() => actRefund(r.id, 'reject')}>
                                <XCircle size={12} style={{ marginRight: '3px', verticalAlign: 'middle' }} /> Reject
                              </button>
                            </div>
                          ) : (
                            <span className={`${styles.badge} ${r.status === 'Approved' ? styles.badgeGreen : r.status === 'Rejected' ? styles.badgeRed : styles.badgeAmber}`}>
                              {r.status}
                            </span>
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
      )}

      {tab === 'expenses' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={submitExpense}>
            <h2 className={styles.cardTitle}>Record Hospital Expense Voucher</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Category</label>
                <select className={styles.select} value={expCategory} onChange={e => setExpCategory(e.target.value)}>
                  <option value="Pharmacy Purchase">Pharmacy Purchase</option>
                  <option value="Salary">Staff Payroll / Salaries</option>
                  <option value="Utilities">Electricity &amp; Utilities</option>
                  <option value="Maintenance">Equipment Maintenance</option>
                  <option value="Supplies">Medical Consumables</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Payment Mode</label>
                <select className={styles.select} value={expMode} onChange={e => setExpMode(e.target.value)}>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Vendor / Payee</label>
                <input className={styles.input} value={expVendor} onChange={e => setExpVendor(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Amount (₹) *</label>
                <input type="number" min={1} step="0.01" className={styles.input} value={expAmount} onChange={e => setExpAmount(e.target.value)} required />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Description *</label>
                <input className={styles.input} value={expDesc} onChange={e => setExpDesc(e.target.value)} required />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>Save Expense</button>
              </div>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Expense Ledger &amp; Operating P&amp;L ({expenses.length})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>Date</th><th>Category</th><th>Vendor / Description</th><th>Mode</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  {expenses.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No expense vouchers recorded yet.</td></tr>
                  ) : (
                    expenses.map(ex => (
                      <tr key={ex.id}>
                        <td>{ex.date}</td>
                        <td>{ex.category}</td>
                        <td><strong>{ex.vendor || '-'}</strong> — {ex.description}</td>
                        <td>{ex.payment_mode}</td>
                        <td><strong>₹{Number(ex.amount).toFixed(2)}</strong></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'closing' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={submitClosing}>
            <h2 className={styles.cardTitle}>Submit Daily Cashier Shift Closing</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Shift</label>
                <select className={styles.select} value={clsShift} onChange={e => setClsShift(e.target.value)}>
                  <option value="Morning">Morning</option>
                  <option value="Evening">Evening</option>
                  <option value="Night">Night</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel}>Opening Drawer Cash (₹)</label>
                <input type="number" min={0} className={styles.input} value={clsOpening} onChange={e => setClsOpening(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Cash Collected (₹)</label>
                <input type="number" min={0} className={styles.input} value={clsCash} onChange={e => setClsCash(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>UPI Collected (₹)</label>
                <input type="number" min={0} className={styles.input} value={clsUpi} onChange={e => setClsUpi(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Card Collected (₹)</label>
                <input type="number" min={0} className={styles.input} value={clsCard} onChange={e => setClsCard(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Cash Refunds Issued (₹)</label>
                <input type="number" min={0} className={styles.input} value={clsRefunds} onChange={e => setClsRefunds(e.target.value)} />
              </div>
              <div className={styles.fullSpan}>
                <label className={styles.fieldLabel}>Actual Physical Cash Counted (₹) *</label>
                <input type="number" min={0} className={styles.input} value={clsActual} onChange={e => setClsActual(e.target.value)} required />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>Submit Shift Closing</button>
              </div>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Shift Closing Log ({closings.length})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>Date / Shift</th><th>Cashier</th><th>Expected</th><th>Counted</th><th>Variance</th></tr>
                </thead>
                <tbody>
                  {closings.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No shift closings submitted yet.</td></tr>
                  ) : (
                    closings.map(c => (
                      <tr key={c.id}>
                        <td>{c.closing_date} ({c.shift})</td>
                        <td>{c.cashier_name}</td>
                        <td>₹{Number(c.expected_drawer).toFixed(2)}</td>
                        <td>₹{Number(c.actual_cash_counted).toFixed(2)}</td>
                        <td>
                          <span className={`${styles.badge} ${c.variance === 0 ? styles.badgeGreen : styles.badgeAmber}`}>
                            ₹{Number(c.variance).toFixed(2)}
                          </span>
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

      {tab === 'tpa' && (
        <div className={styles.twoCol}>
          <form className={styles.card} onSubmit={submitClaim}>
            <h2 className={styles.cardTitle}>Log Insurance / TPA Claim</h2>
            <div className={styles.formGrid}>
              <div>
                <label className={styles.fieldLabel}>Patient Name *</label>
                <input className={styles.input} value={tpaPatient} onChange={e => setTpaPatient(e.target.value)} required />
              </div>
              <div>
                <label className={styles.fieldLabel}>IPD No</label>
                <input className={styles.input} value={tpaIpd} onChange={e => setTpaIpd(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>TPA / Insurance Co *</label>
                <input className={styles.input} value={tpaCompany} onChange={e => setTpaCompany(e.target.value)} required />
              </div>
              <div>
                <label className={styles.fieldLabel}>Policy #</label>
                <input className={styles.input} value={tpaPolicy} onChange={e => setTpaPolicy(e.target.value)} />
              </div>
              <div>
                <label className={styles.fieldLabel}>Claimed Amount (₹) *</label>
                <input type="number" min={1} className={styles.input} value={tpaClaimed} onChange={e => setTpaClaimed(e.target.value)} required />
              </div>
              <div>
                <label className={styles.fieldLabel}>Pre-Approved (₹)</label>
                <input type="number" min={0} className={styles.input} value={tpaApproved} onChange={e => setTpaApproved(e.target.value)} />
              </div>
              <div className={styles.fullSpan}>
                <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }} disabled={saving}>
                  <CreditCard size={15} /> Create TPA Claim
                </button>
              </div>
            </div>
          </form>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>
              <span>Insurance / TPA Tracker ({claims.length})</span>
              <span style={{ fontSize: '12px', color: '#475569', fontWeight: 500 }}>
                Outstanding: ₹{claims.filter(c => c.status !== 'Settled' && c.status !== 'Rejected').reduce((s, c) => s + Number(c.claimed_amount || 0), 0).toFixed(0)}
              </span>
            </h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>ID / Ref</th><th>Patient</th><th>Insurer</th><th>Claimed / Approved / Settled</th><th>Status &amp; Actions</th></tr>
                </thead>
                <tbody>
                  {claims.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No TPA claims logged yet.</td></tr>
                  ) : (
                    claims.map(cl => (
                      <tr key={cl.id}>
                        <td>
                          <strong>{cl.id}</strong>
                          {cl.pre_auth_number && <div style={{ fontSize: '11px', color: '#64748b' }}>PA: {cl.pre_auth_number}</div>}
                        </td>
                        <td>{cl.patient_name} {cl.ipd_no ? `(${cl.ipd_no})` : ''}</td>
                        <td>{cl.insurance_company}</td>
                        <td>
                          ₹{Number(cl.claimed_amount).toFixed(0)} / ₹{Number(cl.approved_amount).toFixed(0)} / ₹{Number(cl.settled_amount || 0).toFixed(0)}
                          {Number(cl.deduction_amount || 0) > 0 && (
                            <div style={{ fontSize: '11px', color: '#b45309' }}>Deducted: ₹{Number(cl.deduction_amount).toFixed(0)}</div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span className={`${styles.badge} ${cl.status === 'Settled' ? styles.badgeGreen : cl.status === 'Rejected' ? styles.badgeRed : styles.badgeBlue}`}>{cl.status}</span>
                            {cl.status === 'Pre-Auth Requested' && (
                              <button type="button" className={styles.btnSmall} onClick={() => actOnClaim(cl, 'approve-preauth')}>
                                Approve Pre-Auth
                              </button>
                            )}
                            {(cl.status === 'Pre-Auth Requested' || cl.status === 'Pre-Auth Approved') && (
                              <button type="button" className={styles.btnSmall} onClick={() => actOnClaim(cl, 'submit-claim')}>
                                Submit Claim
                              </button>
                            )}
                            {cl.status !== 'Settled' && cl.status !== 'Rejected' && (
                              <>
                                <button type="button" className={styles.btnSmall} onClick={() => actOnClaim(cl, 'settle')}>
                                  <ShieldCheck size={12} /> Settle
                                </button>
                                <button type="button" className={styles.btnSmall} onClick={() => actOnClaim(cl, 'reject')}>
                                  Reject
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
      )}

      <GlobalBottomActionBar
        onPrint={() => window.print()}
        printLabel="Print Report"
        statusMessage={`Finance Operations • ${refunds.length} refunds • ${expenses.length} expenses`}
      />
    </div>
  );
};

export default FinanceOperations;
