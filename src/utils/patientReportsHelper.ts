/**
 * Aggregates patient-linked reports using real backend APIs and existing offline fallbacks.
 * Supports:
 *  - 2D Echo Reports (echoReportApi)
 *  - Lab / Diagnostic Investigations (investigationApi)
 *  - Discharge Summaries (dischargeApi)
 *  - Medical / MLC / Death Certificates (certificateApi)
 */

import { echoReportApi, type EchoReportRecord } from '../api/echoReportApi';
import {
  investigationApi,
  certificateApi,
  type InvestigationRecord,
  type CertificateRecord,
} from '../api/clinicalApi';
import { dischargeApi, type DischargeRecord } from '../api/hospitalApi';
import { openEchoReportPrintView } from './echoReportPrintGenerator';
import { openInvestigationPrint, openDischargePrint, openCertificatePrint } from './universalPrintGenerator';

export type PatientReportCategory = 'echo' | 'investigation' | 'discharge' | 'certificate';

export interface PatientReportSummary {
  echo: number;
  investigation: number;
  discharge: number;
  certificate: number;
  total: number;
}

export interface PatientReportItem {
  id: string;
  category: PatientReportCategory;
  report_type: string;
  report_name: string;
  date: string;
  status: string;
  doctor: string;
  summary: string;
  raw: EchoReportRecord | InvestigationRecord | DischargeRecord | CertificateRecord | Record<string, any>;
}

const API_BASE_URL = (() => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:8000/api';
    }
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) {
      return `http://${host}:8000/api`;
    }
  }
  return 'http://127.0.0.1:8000/api';
})();

export const EMPTY_REPORT_SUMMARY: PatientReportSummary = {
  echo: 0,
  investigation: 0,
  discharge: 0,
  certificate: 0,
  total: 0,
};

/**
 * Fetch report counts per UHID across all patients.
 * Queries /api/patients/reports-summary/ first, and gracefully aggregates from
 * individual clinical APIs / local JSON fallbacks if offline.
 */
export async function fetchAllPatientsReportSummary(): Promise<Record<string, PatientReportSummary>> {
  try {
    const res = await fetch(`${API_BASE_URL}/patients/reports-summary/`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.summary) {
        return data.summary;
      }
    }
  } catch {
    // Offline fallback below
  }

  const [echoRes, invRes, disRes, certRes] = await Promise.allSettled([
    echoReportApi.getReports(),
    investigationApi.getInvestigations(),
    dischargeApi.getDischarges(),
    certificateApi.getCertificates(),
  ]);

  const map: Record<string, PatientReportSummary> = {};
  const ensure = (uhid?: string) => {
    const key = String(uhid || '').trim().toUpperCase();
    if (!key) return null;
    if (!map[key]) {
      map[key] = { ...EMPTY_REPORT_SUMMARY };
    }
    return map[key];
  };

  if (echoRes.status === 'fulfilled' && echoRes.value?.reports) {
    echoRes.value.reports.forEach(r => {
      const b = ensure(r.uhid);
      if (b) {
        b.echo += 1;
        b.total += 1;
      }
    });
  }

  if (invRes.status === 'fulfilled' && Array.isArray(invRes.value)) {
    invRes.value.forEach(inv => {
      const b = ensure(inv.uhid || inv.patient_id);
      if (b) {
        b.investigation += 1;
        b.total += 1;
      }
    });
  }

  if (disRes.status === 'fulfilled' && Array.isArray(disRes.value)) {
    disRes.value.forEach(dis => {
      const b = ensure(dis.uhid || dis.patient_id);
      if (b) {
        b.discharge += 1;
        b.total += 1;
      }
    });
  }

  if (certRes.status === 'fulfilled' && Array.isArray(certRes.value)) {
    certRes.value.forEach(cert => {
      const b = ensure(cert.uhid || cert.patient_id);
      if (b) {
        b.certificate += 1;
        b.total += 1;
      }
    });
  }

  return map;
}

/**
 * Fetch complete reporting history for a specific patient UHID.
 */
export async function fetchPatientReportingHistory(uhid: string): Promise<{
  items: PatientReportItem[];
  counts: PatientReportSummary;
}> {
  const cleanUhid = String(uhid || '').trim();
  if (!cleanUhid) {
    return { items: [], counts: { ...EMPTY_REPORT_SUMMARY } };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/patients/${encodeURIComponent(cleanUhid)}/reports/`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.reports)) {
        const c = data.counts || {};
        const counts: PatientReportSummary = {
          echo: c.echo || 0,
          investigation: c.investigation || 0,
          discharge: c.discharge || 0,
          certificate: c.certificate || 0,
          total: data.count ?? data.reports.length,
        };
        return { items: data.reports, counts };
      }
    }
  } catch {
    // Offline fallback below
  }

  const targetUpper = cleanUhid.toUpperCase();
  const [echoRes, invRes, disRes, certRes] = await Promise.allSettled([
    echoReportApi.getReports(cleanUhid),
    investigationApi.getInvestigations({ uhid: cleanUhid }),
    dischargeApi.getDischarges({ uhid: cleanUhid }),
    certificateApi.getCertificates({ uhid: cleanUhid }),
  ]);

  const items: PatientReportItem[] = [];
  const counts: PatientReportSummary = { ...EMPTY_REPORT_SUMMARY };

  if (echoRes.status === 'fulfilled' && echoRes.value?.reports) {
    const echos = echoRes.value.reports.filter(r => (r.uhid || '').trim().toUpperCase() === targetUpper);
    counts.echo = echos.length;
    echos.forEach(rep => {
      items.push({
        id: rep.id,
        category: 'echo',
        report_type: '2D Echo Report',
        report_name: `2D Echocardiography (${rep.id})`,
        date: rep.reportDate || (rep.createdAt ? rep.createdAt.slice(0, 10) : ''),
        status: rep.status || 'Draft',
        doctor: rep.consultantDr || rep.referredBy || '',
        summary: rep.c_o || rep.conclusion || '',
        raw: rep,
      });
    });
  }

  if (invRes.status === 'fulfilled' && Array.isArray(invRes.value)) {
    const invs = invRes.value.filter(
      inv => ((inv.uhid || inv.patient_id || '').trim().toUpperCase() === targetUpper)
    );
    counts.investigation = invs.length;
    invs.forEach(inv => {
      items.push({
        id: inv.id || inv.order_no,
        category: 'investigation',
        report_type: `Investigation (${inv.category || 'Lab'})`,
        report_name: inv.test_name || inv.order_no || 'Lab Investigation',
        date: inv.order_date || (inv.created_at ? inv.created_at.slice(0, 10) : ''),
        status: inv.sample_status || (inv as any).status || 'Pending',
        doctor: inv.doctor_name || (inv as any).ordering_doctor || '',
        summary: inv.impression || `${(inv.results || []).length} parameters`,
        raw: inv,
      });
    });
  }

  if (disRes.status === 'fulfilled' && Array.isArray(disRes.value)) {
    const diss = disRes.value.filter(
      dis => ((dis.uhid || dis.patient_id || '').trim().toUpperCase() === targetUpper)
    );
    counts.discharge = diss.length;
    diss.forEach(dis => {
      items.push({
        id: dis.id || dis.discharge_no,
        category: 'discharge',
        report_type: 'Discharge Summary',
        report_name: `Discharge Card (${dis.discharge_no || dis.id})`,
        date: dis.discharge_date || (dis.created_at ? dis.created_at.slice(0, 10) : ''),
        status: dis.condition_on_discharge || 'Discharged',
        doctor: dis.discharging_doctor_name || '',
        summary: dis.final_diagnosis || '',
        raw: dis,
      });
    });
  }

  if (certRes.status === 'fulfilled' && Array.isArray(certRes.value)) {
    const certs = certRes.value.filter(
      cert => ((cert.uhid || cert.patient_id || '').trim().toUpperCase() === targetUpper)
    );
    counts.certificate = certs.length;
    certs.forEach((cert: any) => {
      const cType = cert.certificate_type || cert.cert_type || 'Medical Certificate';
      items.push({
        id: cert.id || cert.certificate_no,
        category: 'certificate',
        report_type: 'Certificate',
        report_name: `${cType} (${cert.certificate_no || cert.id})`,
        date: cert.issue_date || (cert.created_at ? cert.created_at.slice(0, 10) : ''),
        status: 'Issued',
        doctor: cert.issuing_doctor || cert.doctor_name || '',
        summary: cert.diagnosis || cert.details?.disease_name || '',
        raw: cert,
      });
    });
  }

  counts.total = counts.echo + counts.investigation + counts.discharge + counts.certificate;
  items.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  return { items, counts };
}

/**
 * Trigger the existing print view for a specific report item.
 */
export function printPatientReportItem(item: PatientReportItem): void {
  if (item.category === 'echo') {
    openEchoReportPrintView(item.raw as EchoReportRecord);
  } else if (item.category === 'investigation') {
    openInvestigationPrint(item.raw as InvestigationRecord);
  } else if (item.category === 'discharge') {
    openDischargePrint(item.raw as DischargeRecord);
  } else if (item.category === 'certificate') {
    openCertificatePrint(item.raw as CertificateRecord);
  }
}
