import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  X,
  RefreshCw,
  UserPlus,
  History,
  FileText,
  Printer,
  Receipt,
  ExternalLink,
  RotateCcw,
  Calendar,
  Filter,
  AlertCircle,
  UserCheck
} from 'lucide-react';
import { patientApi, getPatientFullName, type PatientRecord } from '../../api/patientApi';
import { doctorApi } from '../../api/masterApi';
import { openPatientStickerPdf } from '../../utils/patientStickerGenerator';
import { openPatientBillPdf } from '../../utils/patientBillGenerator';
import { formatDoctorName } from '../../utils/doctorUtils';
import {
  getKolkataDateString,
  isRegisteredTodayIST,
  formatISTDateTime
} from '../../utils/dateUtils';
import {
  fetchAllPatientsReportSummary,
  EMPTY_REPORT_SUMMARY,
  type PatientReportSummary
} from '../../utils/patientReportsHelper';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar';
import PatientReportingHistoryModal from '../common/PatientReportingHistoryModal/PatientReportingHistoryModal';
import styles from './AllPatientHistory.module.css';

type ReportFilterOption =
  | 'all'
  | 'with_reports'
  | 'without_reports'
  | 'echo'
  | 'investigation'
  | 'discharge'
  | 'certificate';

const REPORT_FILTER_OPTIONS: { value: ReportFilterOption; label: string }[] = [
  { value: 'all', label: 'All Patients' },
  { value: 'with_reports', label: 'With Reports' },
  { value: 'without_reports', label: 'Without Reports' },
  { value: 'echo', label: '2D Echo Reports' },
  { value: 'investigation', label: 'Lab Investigations' },
  { value: 'discharge', label: 'Discharge Summaries' },
  { value: 'certificate', label: 'Certificates' },
];

const AllPatientHistory: React.FC = () => {
  const navigate = useNavigate();

  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [reportSummaryMap, setReportSummaryMap] = useState<Record<string, PatientReportSummary>>({});
  const [dynamicDoctors, setDynamicDoctors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [busyBillUhid, setBusyBillUhid] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [doctorFilter, setDoctorFilter] = useState<string>('All');
  const [reportFilter, setReportFilter] = useState<ReportFilterOption>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);

  // Reporting History Popup Card
  const [reportingHistoryPatient, setReportingHistoryPatient] = useState<PatientRecord | null>(null);

  const loadPatientDatabase = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [patientsRes, summaryRes, doctorsRes] = await Promise.allSettled([
        patientApi.getPatients(),
        fetchAllPatientsReportSummary(),
        doctorApi.getDoctors({ active_only: false }),
      ]);

      if (patientsRes.status === 'fulfilled') {
        const rawList = patientsRes.value?.patients || [];
        // Deduplicate strictly by normalized UHID while preserving latest record ordering
        const seen = new Set<string>();
        const deduped: PatientRecord[] = [];
        for (const p of rawList) {
          const key = (p.uhid || String(p.id || '')).trim().toUpperCase();
          if (!key || seen.has(key)) continue;
          seen.add(key);
          deduped.push(p);
        }
        deduped.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setPatients(deduped);
      } else {
        setErrorMessage('Failed to load patient records from backend.');
      }

      if (summaryRes.status === 'fulfilled' && summaryRes.value) {
        setReportSummaryMap(summaryRes.value);
      }

      if (doctorsRes.status === 'fulfilled' && doctorsRes.value?.doctors) {
        setDynamicDoctors(
          doctorsRes.value.doctors.map(d => formatDoctorName(d.title, d.drName))
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load All Patient History.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatientDatabase();
  }, [loadPatientDatabase]);

  const availableDoctors = useMemo(() => {
    const docs = new Set<string>(dynamicDoctors);
    patients.forEach(p => {
      if (p.hospitalDoctor) docs.add(p.hospitalDoctor);
    });
    return Array.from(docs).sort();
  }, [patients, dynamicDoctors]);

  const stats = useMemo(() => {
    let todayCount = 0;
    let withReportsCount = 0;
    patients.forEach(p => {
      if (isRegisteredTodayIST(p.createdAt)) todayCount += 1;
      const summary = reportSummaryMap[(p.uhid || '').toUpperCase()];
      if (summary && summary.total > 0) withReportsCount += 1;
    });
    return {
      total: patients.length,
      todayCount,
      withReportsCount,
    };
  }, [patients, reportSummaryMap]);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return patients.filter(patient => {
      // 1. Text search (name, UHID, mobile, referenceBy)
      if (q) {
        const fullName = getPatientFullName(patient).toLowerCase();
        const refBy = (patient.referenceBy || patient.ref_by || '').toLowerCase();
        const matches =
          fullName.includes(q) ||
          (patient.uhid || '').toLowerCase().includes(q) ||
          (patient.mobile || '').toLowerCase().includes(q) ||
          refBy.includes(q);
        if (!matches) return false;
      }

      // 2. IST Registration Date Range
      if (fromDate || toDate) {
        const istRegDate = getKolkataDateString(patient.createdAt);
        if (!istRegDate) return false;
        if (fromDate && istRegDate < fromDate) return false;
        if (toDate && istRegDate > toDate) return false;
      }

      // 3. Category Filter
      if (categoryFilter !== 'All' && patient.category !== categoryFilter) {
        return false;
      }

      // 4. Doctor Filter
      if (doctorFilter !== 'All' && patient.hospitalDoctor !== doctorFilter) {
        return false;
      }

      // 5. Reports Filter (real backend relationships)
      if (reportFilter !== 'all') {
        const summary =
          reportSummaryMap[(patient.uhid || '').toUpperCase()] || EMPTY_REPORT_SUMMARY;
        if (reportFilter === 'with_reports' && summary.total === 0) return false;
        if (reportFilter === 'without_reports' && summary.total > 0) return false;
        if (reportFilter === 'echo' && summary.echo === 0) return false;
        if (reportFilter === 'investigation' && summary.investigation === 0) return false;
        if (reportFilter === 'discharge' && summary.discharge === 0) return false;
        if (reportFilter === 'certificate' && summary.certificate === 0) return false;
      }

      return true;
    });
  }, [
    patients,
    searchQuery,
    fromDate,
    toDate,
    categoryFilter,
    doctorFilter,
    reportFilter,
    reportSummaryMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedPatients = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredPatients.slice(start, start + pageSize);
  }, [filteredPatients, safeCurrentPage, pageSize]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    fromDate !== '' ||
    toDate !== '' ||
    categoryFilter !== 'All' ||
    doctorFilter !== 'All' ||
    reportFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setFromDate('');
    setToDate('');
    setCategoryFilter('All');
    setDoctorFilter('All');
    setReportFilter('all');
    setCurrentPage(1);
  };

  const handleOpenPatientBill = async (patient: PatientRecord) => {
    setBusyBillUhid(patient.uhid);
    try {
      const existing = await patientApi.getPatientBill(patient.uhid);
      if (existing) {
        await openPatientBillPdf(existing, patientApi.getPatientBillPdfUrl(patient.uhid));
        return;
      }
      const created = await patientApi.createOrGetPatientBill(patient.uhid, {
        uhid: patient.uhid,
        patientName: getPatientFullName(patient),
        age: `${patient.age} ${patient.ageUnit || 'Years'}`,
        sex: patient.sex || 'Male',
        mobile: patient.mobile || '',
        doctorName: patient.hospitalDoctor || 'Dr. NILESH MAHALE',
        paymentType: 'Cash',
        amountReceived: 500,
        discountType: 'percentage',
        discountValue: 0,
        discountDoctor: patient.hospitalDoctor || '',
        discountRemark: '',
        items: [{ serviceName: 'Consultation Charge', amount: 500 }],
      });
      await openPatientBillPdf(created, patientApi.getPatientBillPdfUrl(patient.uhid));
    } catch (err: any) {
      setErrorMessage(err?.message || `Unable to open bill for ${patient.uhid}.`);
    } finally {
      setBusyBillUhid(null);
    }
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxButtons = 7;
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      const start = Math.max(1, safeCurrentPage - 3);
      const end = Math.min(totalPages, start + maxButtons - 1);
      for (let i = start; i <= end; i++) pages.push(i);
    }
    return pages;
  }, [totalPages, safeCurrentPage]);

  return (
    <div className={`${styles.container} hasBottomActionBar`}>
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>
              <Users size={22} color="var(--primary)" />
              All Patient History
            </h1>
          </div>
          <p className={styles.subtitle}>
            Complete hospital patient directory (historical &amp; today&apos;s IST registrations), report availability filters, and reporting history popups.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={loadPatientDatabase}
            disabled={isLoading}
          >
            <RefreshCw size={14} />
            <span>{isLoading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => navigate('/patient-registration')}
          >
            <UserPlus size={15} />
            <span>Patient Registration</span>
          </button>
        </div>
      </header>

      {/* Summary KPI Row */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total Patient Records</span>
          <span className={styles.statValue}>{stats.total}</span>
          <span className={styles.statHint}>Unique patients by UHID</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Today&apos;s Registrations (IST)</span>
          <span className={`${styles.statValue} ${styles.statValueAccent}`}>{stats.todayCount}</span>
          <span className={styles.statHint}>Also shown on Registration page</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Patients With Reports</span>
          <span className={styles.statValue}>{stats.withReportsCount}</span>
          <span className={styles.statHint}>Echo, Lab, Discharge, Certificate</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Matching Current Filter</span>
          <span className={styles.statValue}>{filteredPatients.length}</span>
          <span className={styles.statHint}>
            {hasActiveFilters ? 'Filtered subset' : 'Full directory'}
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <section className={styles.toolbarCard} aria-label="Patient History Search and Filters">
        <div className={styles.searchRow}>
          <div className={styles.searchBox}>
            <Search size={17} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by Patient Name, UHID (e.g. UHID-1001), Mobile Number, or Reference By..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search all patient history"
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                aria-label="Clear search query"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        <div className={styles.filtersGrid}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              <Calendar size={13} /> From Reg. Date (IST)
            </label>
            <input
              type="date"
              className={styles.filterInput}
              value={fromDate}
              onChange={e => {
                setFromDate(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              <Calendar size={13} /> To Reg. Date (IST)
            </label>
            <input
              type="date"
              className={styles.filterInput}
              value={toDate}
              onChange={e => {
                setToDate(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Category</label>
            <select
              className={styles.filterSelect}
              value={categoryFilter}
              onChange={e => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Categories</option>
              <option value="NEW">NEW</option>
              <option value="OLD">OLD</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Hospital Doctor</label>
            <select
              className={styles.filterSelect}
              value={doctorFilter}
              onChange={e => {
                setDoctorFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Doctors</option>
              {availableDoctors.map(doc => (
                <option key={doc} value={doc}>
                  {doc}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              <Filter size={13} /> Filter by Reports
            </label>
            <select
              className={styles.filterSelect}
              value={reportFilter}
              onChange={e => {
                setReportFilter(e.target.value as ReportFilterOption);
                setCurrentPage(1);
              }}
              aria-label="Filter by Reports"
            >
              {REPORT_FILTER_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.filterFooterRow}>
          <div className={styles.reportQuickPills} role="group" aria-label="Quick report filters">
            {REPORT_FILTER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={`${styles.quickPill} ${
                  reportFilter === opt.value ? styles.quickPillActive : ''
                }`}
                onClick={() => {
                  setReportFilter(opt.value);
                  setCurrentPage(1);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className={styles.resultsSummary}>
            <span>
              Showing <strong>{filteredPatients.length}</strong> of <strong>{patients.length}</strong> patients
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                className={styles.resetFiltersBtn}
                onClick={handleResetFilters}
              >
                <RotateCcw size={12} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {fromDate && toDate && fromDate > toDate && (
          <div style={{ color: '#b91c1c', fontSize: '0.8rem', fontWeight: 600 }}>
            From Date cannot be later than To Date. Please adjust the registration date range.
          </div>
        )}
      </section>

      {errorMessage && (
        <div className={styles.alertError} role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={17} />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className={styles.emptyCard}>
          <RefreshCw size={28} color="var(--primary)" />
          <p style={{ margin: 0, fontWeight: 600 }}>Loading hospital patient directory...</p>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className={styles.emptyCard}>
          <Search size={34} color="var(--text-muted)" style={{ opacity: 0.6 }} />
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>No matching patient records</h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Try adjusting your search query, date range, or Reports filter.
          </p>
          {hasActiveFilters && (
            <button type="button" className={styles.btnSecondary} onClick={handleResetFilters}>
              <RotateCcw size={14} /> Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ width: '115px' }}>UHID</th>
                  <th>Patient Name &amp; Reference</th>
                  <th style={{ width: '125px' }}>Age / Sex</th>
                  <th style={{ width: '118px' }}>Contact</th>
                  <th>Hospital Doctor</th>
                  <th style={{ width: '155px' }}>Registered (IST)</th>
                  <th style={{ width: '165px' }}>Reports</th>
                  <th style={{ textAlign: 'center', width: '280px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPatients.map(p => {
                  const summary =
                    reportSummaryMap[(p.uhid || '').toUpperCase()] || EMPTY_REPORT_SUMMARY;
                  const refBy = (p.referenceBy || p.ref_by || '').trim();
                  const isToday = isRegisteredTodayIST(p.createdAt);

                  return (
                    <tr key={p.uhid}>
                      <td className={styles.uhidCell}>{p.uhid}</td>
                      <td>
                        <div className={styles.nameBlock}>
                          <div className={styles.nameRow}>
                            <span>{getPatientFullName(p)}</span>
                            <span className={styles.categoryBadge}>{p.category}</span>
                            {isToday && <span className={styles.todayMiniBadge}>TODAY</span>}
                          </div>
                          {refBy && <span className={styles.refText}>Ref By: {refBy}</span>}
                        </div>
                      </td>
                      <td>
                        {p.age} {p.ageUnit || 'Years'} • {p.sex}
                      </td>
                      <td>
                        <a
                          href={`tel:${p.mobile}`}
                          style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}
                        >
                          {p.mobile}
                        </a>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{p.hospitalDoctor || '—'}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatISTDateTime(p.createdAt)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`${styles.reportBtn} ${
                            summary.total === 0 ? styles.reportBtnZero : ''
                          }`}
                          onClick={() => setReportingHistoryPatient(p)}
                          title="Open Patient Reporting History popup"
                        >
                          <FileText size={12} />
                          <span>{summary.total > 0 ? `${summary.total} Reports` : 'No Reports'}</span>
                        </button>
                        {summary.total > 0 && (
                          <div className={styles.reportBreakdown}>
                            {summary.echo > 0 && <span className={styles.miniTypeTag}>Echo {summary.echo}</span>}
                            {summary.investigation > 0 && <span className={styles.miniTypeTag}>Lab {summary.investigation}</span>}
                            {summary.discharge > 0 && <span className={styles.miniTypeTag}>Dis {summary.discharge}</span>}
                            {summary.certificate > 0 && <span className={styles.miniTypeTag}>Cert {summary.certificate}</span>}
                          </div>
                        )}
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={`${styles.btnRowAction} ${styles.btnRowPrimary}`}
                            onClick={() => setReportingHistoryPatient(p)}
                            title="Open Patient Reporting History card popup"
                          >
                            <History size={13} />
                            Reporting History
                          </button>
                          <button
                            type="button"
                            className={styles.btnRowAction}
                            onClick={() => navigate(`/patient-registration?id=${encodeURIComponent(p.uhid)}`)}
                            title="Open patient in Registration"
                          >
                            <UserCheck size={13} />
                            Open
                          </button>
                          <button
                            type="button"
                            className={styles.btnIconOnly}
                            onClick={() => navigate(`/patient-past-info?id=${encodeURIComponent(p.uhid)}`)}
                            title="Open Clinical Past Info Timeline"
                          >
                            <ExternalLink size={13} />
                          </button>
                          <button
                            type="button"
                            className={styles.btnIconOnly}
                            onClick={() => openPatientStickerPdf(p, patientApi.getStickerPdfUrl(p.uhid))}
                            title="Print Patient Sticker"
                          >
                            <Printer size={13} />
                          </button>
                          <button
                            type="button"
                            className={styles.btnIconOnly}
                            onClick={() => handleOpenPatientBill(p)}
                            disabled={busyBillUhid === p.uhid}
                            title="Print / Open Patient Bill"
                          >
                            <Receipt size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards (< 768px) */}
          <div className={styles.mobileList}>
            {paginatedPatients.map(p => {
              const summary =
                reportSummaryMap[(p.uhid || '').toUpperCase()] || EMPTY_REPORT_SUMMARY;
              const refBy = (p.referenceBy || p.ref_by || '').trim();
              return (
                <div key={p.uhid} className={styles.mobileCard}>
                  <div className={styles.mobileRow}>
                    <span className={styles.mobileLabel}>Patient Name:</span>
                    <strong>{getPatientFullName(p)}</strong>
                  </div>
                  <div className={styles.mobileRow}>
                    <span className={styles.mobileLabel}>UHID:</span>
                    <span className={styles.uhidCell}>{p.uhid}</span>
                  </div>
                  <div className={styles.mobileRow}>
                    <span className={styles.mobileLabel}>Age / Sex:</span>
                    <span>{p.age} {p.ageUnit || 'Years'} • {p.sex}</span>
                  </div>
                  <div className={styles.mobileRow}>
                    <span className={styles.mobileLabel}>Mobile:</span>
                    <span>{p.mobile}</span>
                  </div>
                  {refBy && (
                    <div className={styles.mobileRow}>
                      <span className={styles.mobileLabel}>Reference By:</span>
                      <span>{refBy}</span>
                    </div>
                  )}
                  <div className={styles.mobileRow}>
                    <span className={styles.mobileLabel}>Registered (IST):</span>
                    <span>{formatISTDateTime(p.createdAt)}</span>
                  </div>
                  <div className={styles.mobileRow}>
                    <span className={styles.mobileLabel}>Reports:</span>
                    <span>{summary.total > 0 ? `${summary.total} Reports` : 'No Reports'}</span>
                  </div>
                  <div className={styles.mobileActions}>
                    <button
                      type="button"
                      className={`${styles.btnRowAction} ${styles.btnRowPrimary}`}
                      onClick={() => setReportingHistoryPatient(p)}
                    >
                      <History size={13} />
                      Reporting History
                    </button>
                    <button
                      type="button"
                      className={styles.btnRowAction}
                      onClick={() => navigate(`/patient-registration?id=${encodeURIComponent(p.uhid)}`)}
                    >
                      <UserCheck size={13} />
                      Open
                    </button>
                    <button
                      type="button"
                      className={styles.btnRowAction}
                      onClick={() => navigate(`/patient-past-info?id=${encodeURIComponent(p.uhid)}`)}
                    >
                      <ExternalLink size={13} />
                      Timeline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className={styles.paginationRow}>
            <div className={styles.paginationMeta}>
              <span>
                Page <strong>{safeCurrentPage}</strong> of <strong>{totalPages}</strong> ({filteredPatients.length} records)
              </span>
              <select
                className={styles.pageSizeSelect}
                value={pageSize}
                onChange={e => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Records per page"
              >
                <option value={15}>15 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            {totalPages > 1 && (
              <div className={styles.paginationControls}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                >
                  Previous
                </button>
                {pageNumbers.map(num => (
                  <button
                    key={num}
                    type="button"
                    className={`${styles.pageBtn} ${num === safeCurrentPage ? styles.pageBtnActive : ''}`}
                    onClick={() => setCurrentPage(num)}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Centered Scrollable Patient Reporting History Popup Card */}
      <PatientReportingHistoryModal
        isOpen={Boolean(reportingHistoryPatient)}
        patient={reportingHistoryPatient}
        onClose={() => setReportingHistoryPatient(null)}
      />

      {/* Global Fixed Bottom Action Bar */}
      <GlobalBottomActionBar
        extraActions={
          <>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={loadPatientDatabase}
              disabled={isLoading}
            >
              <RefreshCw size={15} />
              <span>{isLoading ? 'Refreshing...' : 'Refresh Directory'}</span>
            </button>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => navigate('/patient-registration')}
            >
              <UserPlus size={15} />
              <span>New Registration</span>
            </button>
          </>
        }
        statusMessage={`Showing ${filteredPatients.length} of ${patients.length} patients • Today IST: ${stats.todayCount}`}
      />
    </div>
  );
};

export default AllPatientHistory;
