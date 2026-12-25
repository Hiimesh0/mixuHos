import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  FileText,
  Printer,
  Eye,
  HeartPulse,
  Microscope,
  FileCheck2,
  ClipboardCheck,
  ExternalLink,
  Calendar,
  User,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { getPatientFullName, type PatientRecord } from '../../../api/patientApi';
import {
  fetchPatientReportingHistory,
  printPatientReportItem,
  type PatientReportItem,
  type PatientReportCategory,
  type PatientReportSummary,
  EMPTY_REPORT_SUMMARY
} from '../../../utils/patientReportsHelper';
import { formatISTDate } from '../../../utils/dateUtils';
import styles from './PatientReportingHistoryModal.module.css';

interface PatientReportingHistoryModalProps {
  isOpen: boolean;
  patient: PatientRecord | null;
  onClose: () => void;
}

type ReportTab = 'all' | PatientReportCategory;

export const PatientReportingHistoryModal: React.FC<PatientReportingHistoryModalProps> = ({
  isOpen,
  patient,
  onClose
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<PatientReportItem[]>([]);
  const [counts, setCounts] = useState<PatientReportSummary>(EMPTY_REPORT_SUMMARY);
  const [activeTab, setActiveTab] = useState<ReportTab>('all');
  const [expandedReportKey, setExpandedReportKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !patient) return;
    let active = true;
    setLoading(true);
    setError(null);
    setActiveTab('all');
    setExpandedReportKey(null);

    const uhid = patient.uhid || patient.id;
    fetchPatientReportingHistory(uhid)
      .then(res => {
        if (!active) return;
        setReports(res.items);
        setCounts(res.counts);
      })
      .catch(err => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load reporting history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, patient]);

  // Close cleanly on Escape without losing selected patient
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filteredReports = useMemo(() => {
    if (activeTab === 'all') return reports;
    return reports.filter(r => r.category === activeTab);
  }, [reports, activeTab]);

  if (!isOpen || !patient) return null;

  const fullName = getPatientFullName(patient);
  const uhid = patient.uhid || patient.id;

  const getCategoryIcon = (cat: PatientReportCategory) => {
    switch (cat) {
      case 'echo':
        return <HeartPulse size={15} />;
      case 'investigation':
        return <Microscope size={15} />;
      case 'discharge':
        return <ClipboardCheck size={15} />;
      case 'certificate':
        return <FileCheck2 size={15} />;
    }
  };

  const getStatusClass = (statusText: string) => {
    const s = (statusText || '').toLowerCase();
    if (s.includes('final') || s.includes('complet') || s.includes('deliv') || s.includes('issued') || s.includes('recov')) {
      return styles.statusSuccess;
    }
    if (s.includes('draft') || s.includes('pending') || s.includes('collect')) {
      return styles.statusWarning;
    }
    return styles.statusNeutral;
  };

  const handleOpenModule = (item: PatientReportItem) => {
    onClose();
    if (item.category === 'echo') {
      navigate(`/echo-report?uhid=${encodeURIComponent(uhid)}`);
    } else if (item.category === 'investigation') {
      navigate(`/investigation-ordered?uhid=${encodeURIComponent(uhid)}`);
    } else if (item.category === 'discharge') {
      navigate(`/discharge-card?uhid=${encodeURIComponent(uhid)}`);
    } else if (item.category === 'certificate') {
      navigate(`/patient-past-info?id=${encodeURIComponent(uhid)}`);
    }
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reporting-history-modal-title"
      onClick={onClose}
    >
      <div className={styles.card} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <div className={styles.titleRow}>
              <div className={styles.titleIcon}>
                <FileText size={20} />
              </div>
              <h3 id="reporting-history-modal-title" className={styles.title}>
                Patient Reporting History
              </h3>
              <span className={styles.uhidBadge}>{uhid}</span>
            </div>
            <p className={styles.subtitle}>
              <strong>{fullName}</strong> • {patient.age} {patient.ageUnit || 'Yrs'} / {patient.sex} •{' '}
              Mobile: {patient.mobile || '—'}
              {patient.referenceBy ? ` • Ref: ${patient.referenceBy}` : ''}
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close Patient Reporting History"
            title="Close (Esc)"
          >
            <X size={20} />
          </button>
        </div>

        {/* Summary Strip */}
        <div className={styles.summaryGrid}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Total Reports</span>
            <span className={styles.summaryValue}>{counts.total}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Lab Investigations</span>
            <span className={styles.summaryValue} style={{ color: '#0369a1' }}>{counts.investigation}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>2D Echo Studies</span>
            <span className={styles.summaryValue} style={{ color: '#be123c' }}>{counts.echo}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Discharge & Certificates</span>
            <span className={styles.summaryValue} style={{ color: '#047857' }}>
              {counts.discharge + counts.certificate}
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className={styles.tabsRow}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'all' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Reports ({counts.total})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'investigation' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('investigation')}
          >
            Lab & Radiology ({counts.investigation})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'echo' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('echo')}
          >
            2D Echo ({counts.echo})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'discharge' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('discharge')}
          >
            Discharge ({counts.discharge})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'certificate' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('certificate')}
          >
            Certificates ({counts.certificate})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className={styles.body}>
          {loading ? (
            <div className={styles.stateBox}>
              <Loader2 size={28} className={styles.spin} color="var(--primary)" />
              <span>Loading reporting history for {uhid}...</span>
            </div>
          ) : error ? (
            <div className={styles.errorBox} role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className={styles.emptyBox}>
              <FileText size={36} color="var(--text-muted)" style={{ opacity: 0.45 }} />
              <div className={styles.emptyTitle}>
                {reports.length === 0
                  ? 'No reports recorded for this patient yet'
                  : 'No reports match the selected category'}
              </div>
              <p className={styles.emptySub}>
                Any 2D Echo studies, laboratory investigations, discharge cards, or medical certificates linked to{' '}
                <strong>{uhid}</strong> will appear here automatically.
              </p>
            </div>
          ) : (
            <div className={styles.reportList}>
              {filteredReports.map((item, idx) => {
                const rowKey = `${item.category}-${item.id}-${idx}`;
                const isExpanded = expandedReportKey === rowKey;
                return (
                  <div key={rowKey} className={styles.reportRowCard}>
                    <div className={styles.reportRowMain}>
                      <div className={styles.reportMetaLeft}>
                        <div className={`${styles.catIconBox} ${styles[`cat_${item.category}`]}`}>
                          {getCategoryIcon(item.category)}
                        </div>
                        <div className={styles.reportTextBlock}>
                          <div className={styles.reportTitleLine}>
                            <span className={styles.reportName}>{item.report_name}</span>
                            <span className={styles.typePill}>{item.report_type}</span>
                            <span className={`${styles.statusPill} ${getStatusClass(item.status)}`}>
                              {item.status}
                            </span>
                          </div>
                          <div className={styles.reportSubLine}>
                            <span className={styles.metaItem}>
                              <Calendar size={12} /> {formatISTDate(item.date)}
                            </span>
                            {item.doctor && (
                              <span className={styles.metaItem}>
                                <User size={12} /> {item.doctor}
                              </span>
                            )}
                            {item.summary && (
                              <span className={styles.metaSummary} title={item.summary}>
                                {item.summary}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className={styles.reportRowActions}>
                        <button
                          type="button"
                          className={styles.actionBtnSecondary}
                          onClick={() => setExpandedReportKey(isExpanded ? null : rowKey)}
                          title="View report summary details"
                        >
                          <Eye size={14} />
                          <span>{isExpanded ? 'Hide' : 'View'}</span>
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                        <button
                          type="button"
                          className={styles.actionBtnPrint}
                          onClick={() => printPatientReportItem(item)}
                          title="Print formatted report"
                        >
                          <Printer size={14} />
                          <span>Print</span>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={styles.expandedDetails}>
                        <div className={styles.detailGrid}>
                          <div>
                            <span className={styles.detailLabel}>Report ID:</span>{' '}
                            <strong>{item.id}</strong>
                          </div>
                          <div>
                            <span className={styles.detailLabel}>Date:</span>{' '}
                            <strong>{formatISTDate(item.date)}</strong>
                          </div>
                          <div>
                            <span className={styles.detailLabel}>Consultant / Doctor:</span>{' '}
                            <strong>{item.doctor || '—'}</strong>
                          </div>
                          <div>
                            <span className={styles.detailLabel}>Status:</span>{' '}
                            <strong>{item.status}</strong>
                          </div>
                        </div>
                        {item.summary && (
                          <div className={styles.detailSummaryBlock}>
                            <span className={styles.detailLabel}>Clinical Findings / Indication / Impression:</span>
                            <p className={styles.detailSummaryText}>{item.summary}</p>
                          </div>
                        )}
                        <div className={styles.detailFooterLinks}>
                          <button
                            type="button"
                            className={styles.linkModuleBtn}
                            onClick={() => handleOpenModule(item)}
                          >
                            <ExternalLink size={13} /> Open in Module
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button
            type="button"
            className={styles.footerTimelineBtn}
            onClick={() => {
              onClose();
              navigate(`/patient-past-info?id=${encodeURIComponent(uhid)}`);
            }}
          >
            <ExternalLink size={14} />
            Open Full Clinical EHR Timeline
          </button>
          <button type="button" className={styles.footerCloseBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientReportingHistoryModal;
