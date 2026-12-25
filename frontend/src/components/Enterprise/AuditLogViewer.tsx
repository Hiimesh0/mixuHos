import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, ShieldAlert, Search } from 'lucide-react';
import { authApi, type AuditLogRecord } from '../../api/authApi';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar/GlobalBottomActionBar';
import styles from './EnterpriseWorkflow.module.css';

const AuditLogViewer: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await authApi.getAuditLogs({ search, module: moduleFilter });
      setLogs(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to fetch security audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [moduleFilter]);

  const exportCsv = () => {
    const header = ['ID', 'Timestamp', 'Username', 'Role', 'Action', 'Module', 'Record ID', 'Success', 'Details'];
    const rows = logs.map(l => [
      l.id,
      l.timestamp,
      l.username,
      l.role,
      l.action,
      l.module,
      l.record_id || '',
      String(l.success),
      (l.details || '').replace(/"/g, '""'),
    ]);
    const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mixu_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>
            <ShieldAlert size={24} color="#dc2626" />
            Security Audit Log Viewer
          </h1>
          <p className={styles.headerSubtitle}>
            Immutable record of authentication events, role updates, user management, and administrative actions.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnSecondary} onClick={exportCsv} disabled={logs.length === 0}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className={styles.btnPrimary} onClick={loadLogs} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className={styles.bannerError}>{error}</div>}

      <div className={styles.card}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '11px', color: '#64748b' }} />
            <input
              className={styles.input}
              style={{ paddingLeft: '32px' }}
              placeholder="Search by username, action, record ID, or details..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') loadLogs();
              }}
            />
          </div>
          <select
            className={styles.select}
            style={{ width: 'auto', minWidth: '180px' }}
            value={moduleFilter}
            onChange={e => setModuleFilter(e.target.value)}
          >
            <option value="all">All Modules</option>
            <option value="Authentication">Authentication</option>
            <option value="Auth">Initial Auth</option>
            <option value="UserManagement">User Management</option>
            <option value="Roles">Roles &amp; Permissions</option>
            <option value="Marketing">Demo Requests</option>
          </select>
          <button type="button" className={styles.btnSecondary} onClick={loadLogs}>
            Apply Search
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Role</th>
                <th>Action</th>
                <th>Module</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: '24px' }}>
                    {loading ? 'Loading security logs...' : 'No audit events match the filter.'}
                  </td>
                </tr>
              ) : (
                logs.map(l => (
                  <tr key={l.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                      {new Date(l.timestamp).toLocaleString('en-IN')}
                    </td>
                    <td><strong>{l.username}</strong></td>
                    <td>{l.role}</td>
                    <td><code>{l.action}</code></td>
                    <td>{l.module}</td>
                    <td>
                      <span className={`${styles.badge} ${l.success ? styles.badgeGreen : styles.badgeRed}`}>
                        {l.success ? 'Success' : 'Blocked'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: '#475569' }}>
                      {l.record_id ? `[${l.record_id}] ` : ''}
                      {l.details || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <GlobalBottomActionBar
        onPrint={() => window.print()}
        printLabel="Print Audit Log"
        statusMessage={`Showing ${logs.length} audit entries`}
      />
    </div>
  );
};

export default AuditLogViewer;
