import React, { useEffect, useState } from 'react';
import { Database, Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { getApiBaseUrl, getAuthHeaders } from '../../api/apiConfig';
import { authApi } from '../../api/authApi';
import { workflowApi, type SystemHealthSummary } from '../../api/workflowApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const SystemHealthBackup: React.FC = () => {
  const [summary, setSummary] = useState<SystemHealthSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const canExport = authApi.hasPermission('system_health', 'export');

  const loadHealth = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await workflowApi.getSystemHealthSummary();
      setSummary(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load system health summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const downloadBackup = async () => {
    setError('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/system/backup/`, {
        headers: { ...getAuthHeaders() },
      });
      if (!res.ok) throw new Error(`Backup download failed (${res.status})`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mixu_hospital_sanitized_backup_${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || 'Unable to download sanitized backup.');
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <Database size={24} color="#0f766e" />
            System Health &amp; Sanitized JSON Backup
          </h1>
          <p className={styles.headerSubtitle}>
            Inspect local repository collection counts, storage footprint, and export sanitized backups (credentials &amp; active tokens stripped).
          </p>
        </div>
        <div className={styles.headerActions}>
          {canExport && (
            <button type="button" className={styles.btnPrimary} onClick={downloadBackup}>
              <Download size={15} /> Download Sanitized Backup (.zip)
            </button>
          )}
          <button type="button" className={styles.btnSecondary} onClick={loadHealth} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Data Directory Status</span>
          <span className={styles.kpiValue}>{summary?.data_dir_exists ? 'Healthy' : 'Missing'}</span>
          <span className={styles.kpiSub}>Active MIXU_DATA_DIR verified</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>JSON Collections</span>
          <span className={styles.kpiValue}>{summary?.collection_count ?? 0}</span>
          <span className={styles.kpiSub}>Tracked data files</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Total Storage Footprint</span>
          <span className={styles.kpiValue}>{((summary?.total_bytes ?? 0) / 1024).toFixed(1)} KB</span>
          <span className={styles.kpiSub}>Atomic lock-protected JSON</span>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          <span>Data Collection Inventory</span>
          <ShieldCheck size={17} color="#0f766e" />
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Collection File</th>
                <th>Record Count</th>
                <th>Size (Bytes)</th>
              </tr>
            </thead>
            <tbody>
              {!summary || summary.collections.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
                    {loading ? 'Inspecting data directory...' : 'No JSON collections found.'}
                  </td>
                </tr>
              ) : (
                summary.collections.map(c => (
                  <tr key={c.file}>
                    <td><code>{c.file}</code></td>
                    <td><strong>{c.records}</strong></td>
                    <td>{c.bytes.toLocaleString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <GlobalBottomActionBar
        onPrint={() => window.print()}
        printLabel="Print Health Report"
        statusMessage={`Collections: ${summary?.collection_count ?? 0}`}
      />
    </div>
  );
};

export default SystemHealthBackup;
