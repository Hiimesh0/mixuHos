/**
 * Role-Based Access Control (RBAC), User Management, and Authentication API Service
 * Backed by Django backend `/api/auth/`, `/api/roles/`, `/api/users/`, `/api/demo-requests/`, `/api/audit-logs/`
 * with client-side localStorage caching and offline demonstration fallback.
 */

import { getApiBaseUrl, clearOperationalBrowserCaches, isOfflineDemoMode } from './apiConfig';

const API_BASE = getApiBaseUrl();

export interface PagePermission {
  access: boolean;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  print: boolean;
  export: boolean;
  approve?: boolean;
  dispense?: boolean;
}

export type PermissionMatrix = Record<string, PagePermission>;

export interface RoleRecord {
  id: string;
  name: string;
  description: string;
  landing_route?: string;
  is_system?: boolean;
  is_active: boolean;
  permissions: PermissionMatrix;
}

export interface UserRecord {
  id: string;
  username: string;
  full_name: string;
  email: string;
  phone?: string;
  role_id: string;
  is_active: boolean;
  department?: string;
  employee_id?: string;
  created_at?: string;
  last_login?: string | null;
  password?: string;
}

export interface AuditLogRecord {
  id: string;
  timestamp: string;
  user_id: string;
  username: string;
  role: string;
  action: string;
  module: string;
  record_id?: string;
  success: boolean;
  details?: string;
}

export interface DemoRequestRecord {
  id: string;
  enquiry_id: string;
  hospital_name: string;
  contact_person: string;
  email: string;
  phone: string;
  hospital_type: string;
  bed_count: string;
  preferred_date?: string;
  message?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  approved_at?: string | null;
  access_expiry?: string | null;
  internal_notes?: string;
  provisioned_user?: string;
}

export interface AuthSession {
  token: string;
  user: UserRecord;
  role: RoleRecord | null;
  permissions: PermissionMatrix;
}

// Registered application pages (synchronized 1:1 with backend ALL_PAGES & App routes)
export const REGISTERED_PAGES = [
  { id: 'hospital_dashboard', name: 'Hospital Operations Dashboard', route: '/hospital-dashboard', category: 'General' },
  { id: 'doctor_dashboard', name: 'Doctor Clinical Workbench', route: '/doctor-dashboard', category: 'Clinical' },
  { id: 'dashboard', name: 'Today Report Dashboard', route: '/today-report-dashboard', category: 'Diagnostics' },
  { id: 'appointments', name: 'Appointments & OPD Queue', route: '/appointments', category: 'OPD' },
  { id: 'patient_registration', name: 'Patient Registration', route: '/patient-registration', category: 'OPD' },
  { id: 'all_patient_history', name: 'All Patient History', route: '/all-patient-history', category: 'OPD' },
  { id: 'patient_history', name: 'Patient History & EMR', route: '/patient-history', category: 'Clinical' },
  { id: 'patient_registration_list', name: 'Patient Registration List', route: '/patient-registration-list', category: 'OPD' },
  { id: 'patient_past_info', name: 'Patient Past Info & Timeline', route: '/patient-past-info', category: 'Clinical' },
  { id: 'indoor_register', name: 'Indoor Register (Admissions)', route: '/indoor-register', category: 'IPD' },
  { id: 'indoor_summary', name: 'Indoor Summary Chart', route: '/indoor-summary', category: 'IPD' },
  { id: 'indoor_option', name: 'Indoor Options & Transfer', route: '/indoor-option', category: 'IPD' },
  { id: 'nursing_station', name: 'Nursing Station (Vitals & MAR)', route: '/nursing-station', category: 'IPD' },
  { id: 'dr_visit_procedure', name: 'Dr Visit & Procedure Log', route: '/dr-visit-procedure', category: 'Clinical' },
  { id: 'inpatient_bill', name: 'Inpatient Comprehensive Bill', route: '/inpatient-bill', category: 'Billing' },
  { id: 'billing', name: 'OPD Billing Desk', route: '/billing', category: 'Billing' },
  { id: 'bill_preview', name: 'Bill Preview & Tax Invoice', route: '/bill-preview', category: 'Billing' },
  { id: 'deposit_entry', name: 'Deposit Entry & Advances', route: '/deposit-entry', category: 'Billing' },
  { id: 'inpatient_receipt', name: 'Inpatient Payment Receipts', route: '/inpatient-receipt', category: 'Billing' },
  { id: 'part_payment', name: 'Part-Payment Settlement', route: '/part-payment', category: 'Billing' },
  { id: 'discharge_card', name: 'Discharge Card & Summary', route: '/discharge-card', category: 'Clinical' },
  { id: 'room_charges', name: 'Room & Bed Charges', route: '/room-charges', category: 'IPD' },
  { id: 'room_status', name: 'Room & Ward Status Board', route: '/room-status', category: 'IPD' },
  { id: 'ot_entry', name: 'OT Entry & Surgical Log', route: '/ot-entry', category: 'Surgical' },
  { id: 'operation_charges', name: 'Operation Charges Tariff', route: '/operation-charges', category: 'Surgical' },
  { id: 'accounts', name: 'Accounts & Financial Reports', route: '/accounts', category: 'Finance' },
  { id: 'finance_operations', name: 'Finance Ops (Refunds, Expenses, Closing, TPA)', route: '/finance-operations', category: 'Finance' },
  { id: 'pharmacy_dispensing', name: 'Pharmacy Dispensing & Stock', route: '/pharmacy-dispensing', category: 'Pharmacy' },
  { id: 'lab_queue', name: 'Lab Sample & Verification Queue', route: '/lab-queue', category: 'Diagnostics' },
  { id: 'investigation_ordered', name: 'Investigation Ordered', route: '/investigation-ordered', category: 'Diagnostics' },
  { id: 'echo_report', name: '2D Echocardiography Study', route: '/echo-report', category: 'Diagnostics' },
  { id: 'bed_master', name: 'Bed Master & Tariffs', route: '/bed-master', category: 'Masters' },
  { id: 'doctor_master', name: 'Doctor Master Directory', route: '/doctor-master', category: 'Masters' },
  { id: 'medicine_master', name: 'Medicine & Pharmacy Master', route: '/medicine-master', category: 'Masters' },
  { id: 'department_master', name: 'Department Master', route: '/department-master', category: 'Masters' },
  { id: 'room_type_master', name: 'Room Type Master', route: '/room-type-master', category: 'Masters' },
  { id: 'report_template', name: 'Clinical Report Templates', route: '/report-template', category: 'Masters' },
  { id: 'standard_prescription_master', name: 'Standard Prescription Master', route: '/standard-prescription-master', category: 'Masters' },
  { id: 'clinical_notes_template', name: 'Clinical Notes Template', route: '/clinical-notes-template', category: 'Masters' },
  { id: 'advice_master', name: 'Advice Master', route: '/advice-master', category: 'Masters' },
  { id: 'operation_group_master', name: 'Operation Group Master', route: '/operation-group-master', category: 'Masters' },
  { id: 'visiting_type_master', name: 'Visiting Type Master', route: '/visiting-type-master', category: 'Masters' },
  { id: 'visit_procedure_header_master', name: 'Visit Procedure Header Master', route: '/visit-procedure-header-master', category: 'Masters' },
  { id: 'opd_patient_category', name: 'OPD Patient Category', route: '/opd-patient-category', category: 'Masters' },
  { id: 'opd_charges_master', name: 'OPD Charges Master', route: '/opd-charges-master', category: 'Masters' },
  { id: 'insurance_company_master', name: 'Insurance Company Master', route: '/insurance-company-master', category: 'Masters' },
  { id: 'opd_charges_profile', name: 'OPD Charges Profile', route: '/opd-charges-profile', category: 'Masters' },
  { id: 'short_form_master', name: 'Short Form Master', route: '/short-form-master', category: 'Diagnostics' },
  { id: 'death_certificate', name: 'Death Certificate', route: '/death-certificate', category: 'Certificates' },
  { id: 'medical_certificate', name: 'Medical Certificate', route: '/medical-certificate', category: 'Certificates' },
  { id: 'mlc_certificate', name: 'MLC Certificate', route: '/mlc-certificate', category: 'Certificates' },
  { id: 'certificate_template', name: 'Certificate Template', route: '/certificate-template', category: 'Certificates' },
  { id: 'contact_list', name: 'Contact Directory', route: '/contact-list', category: 'Utility' },
  { id: 'intercomm_display', name: 'Intercomm Display', route: '/intercomm-display', category: 'Utility' },
  { id: 'roles_permissions', name: 'Roles & Granular Permissions', route: '/roles', category: 'Administration' },
  { id: 'user_management', name: 'User Management', route: '/users', category: 'Administration' },
  { id: 'demo_requests', name: 'Demo Request Management', route: '/demo-requests', category: 'Administration' },
  { id: 'audit_logs', name: 'Security Audit Logs', route: '/audit-logs', category: 'Administration' },
  { id: 'system_health', name: 'System Health & Backup', route: '/system-health', category: 'Administration' },
  { id: 'enterprise_p3', name: 'Enterprise P3 (Branches, Blood Bank, FHIR)', route: '/enterprise-p3', category: 'Administration' },
];

const ROLE_LANDING_MAP: Record<string, string> = {
  super_admin: '/hospital-dashboard',
  hospital_admin: '/hospital-dashboard',
  doctor: '/doctor-dashboard',
  receptionist: '/patient-registration',
  nurse: '/nursing-station',
  pharmacist: '/pharmacy-dispensing',
  lab_technician: '/lab-queue',
  billing_cashier: '/billing',
  accountant: '/accounts',
  it_admin: '/users',
};

export const authApi = {
  /**
   * Log in user against backend or cached credentials
   */
  async login(username: string, password: string): Promise<AuthSession> {
    let networkError = false;
    try {
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const session: AuthSession = {
          token: data.token,
          user: data.user,
          role: data.role,
          permissions: data.permissions || {}
        };
        this.setStoredSession(session);
        return session;
      }
      throw new Error(data.error || 'Invalid username or password.');
    } catch (err: any) {
      if (err instanceof TypeError) {
        networkError = true;
      } else {
        throw err;
      }
    }

    if (networkError && (import.meta as any).env?.VITE_ALLOW_OFFLINE_DEMO === 'true') {
      if (username.toLowerCase() === 'admin' && password === 'pass123') {
        const session: AuthSession = {
          token: 'LOCAL-DEMO-TOKEN',
          user: {
            id: 'USR-DEMO',
            username: 'admin',
            full_name: 'Demo Administrator',
            email: 'admin@mixuhospital.com',
            role_id: 'super_admin',
            is_active: true
          },
          role: {
            id: 'super_admin',
            name: 'Super Admin',
            description: 'Demo session',
            is_active: true,
            permissions: REGISTERED_PAGES.reduce((acc, p) => {
              acc[p.id] = { access: true, view: true, create: true, edit: true, delete: true, print: true, export: true };
              return acc;
            }, {} as PermissionMatrix)
          },
          permissions: REGISTERED_PAGES.reduce((acc, p) => {
            acc[p.id] = { access: true, view: true, create: true, edit: true, delete: true, print: true, export: true };
            return acc;
          }, {} as PermissionMatrix)
        };
        this.setStoredSession(session);
        return session;
      }
    }

    throw new Error('Unable to reach local Mixu backend for authentication.');
  },

  setStoredSession(session: AuthSession) {
    localStorage.setItem('mixu_session', JSON.stringify(session));
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userName', session.user.full_name);
    localStorage.setItem('userRole', session.role?.name || session.user.role_id);
  },

  getStoredSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem('mixu_session');
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore
    }
    return null;
  },

  logout() {
    const existing = this.getStoredSession();
    if (existing?.token) {
      fetch(`${API_BASE}/auth/logout/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${existing.token}`,
        },
      }).catch(() => {
        // Best-effort revocation
      });
    }
    localStorage.removeItem('mixu_session');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    clearOperationalBrowserCaches();
  },

  /**
   * Check if the currently logged in user has a specific permission
   */
  hasPermission(pageId: string, operation: keyof PagePermission = 'access'): boolean {
    const session = this.getStoredSession();
    if (!session) return false;
    if (session.user?.role_id === 'super_admin') return true;

    const pagePerm = session.permissions?.[pageId];
    if (!pagePerm) return false;
    if (!pagePerm.access) return false;
    return Boolean(pagePerm[operation]);
  },

  getLandingRouteForSession(): string {
    const session = this.getStoredSession();
    if (!session) return '/login';
    if (session.role?.landing_route) return session.role.landing_route;
    const roleId = session.user?.role_id || '';
    if (ROLE_LANDING_MAP[roleId]) return ROLE_LANDING_MAP[roleId];
    const firstAllowed = REGISTERED_PAGES.find(p => session.permissions?.[p.id]?.access);
    return firstAllowed?.route || '/patient-registration';
  },

  // ROLES API
  async getRoles(): Promise<RoleRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/roles/`);
      if (res.ok) {
        const data = await res.json();
        return data.roles || [];
      }
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to load roles (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to reach roles service.');
      }
    }
    const local = localStorage.getItem('mixu_roles');
    if (local) return JSON.parse(local);

    return [
      {
        id: 'super_admin',
        name: 'Super Admin',
        description: 'Full institutional authority across all modules.',
        is_system: true,
        is_active: true,
        permissions: REGISTERED_PAGES.reduce((acc, p) => {
          acc[p.id] = { access: true, view: true, create: true, edit: true, delete: true, print: true, export: true };
          return acc;
        }, {} as PermissionMatrix)
      },
      {
        id: 'doctor',
        name: 'Consultant Doctor',
        description: 'Clinical care, prescriptions, 2D Echo, and discharge summaries.',
        is_system: false,
        is_active: true,
        permissions: REGISTERED_PAGES.reduce((acc, p) => {
          const isClin = ['patient_registration', 'patient_history', 'dr_visit_procedure', 'echo_report', 'discharge_card'].includes(p.id);
          acc[p.id] = { access: isClin, view: true, create: isClin, edit: isClin, delete: false, print: true, export: false };
          return acc;
        }, {} as PermissionMatrix)
      }
    ];
  },

  async saveRole(role: RoleRecord): Promise<RoleRecord> {
    const isEdit = Boolean(role.id);
    const url = isEdit ? `${API_BASE}/roles/${role.id}/` : `${API_BASE}/roles/`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(role)
      });
      if (res.ok) {
        const data = await res.json();
        return data.role;
      }
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to save role (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to save role on backend.');
      }
    }
    const roles = await this.getRoles();
    const idx = roles.findIndex(r => r.id === role.id);
    if (idx >= 0) {
      roles[idx] = role;
    } else {
      roles.push(role);
    }
    localStorage.setItem('mixu_roles', JSON.stringify(roles));
    return role;
  },

  async deleteRole(roleId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/roles/${roleId}/`, { method: 'DELETE' });
      if (res.ok) return true;
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to delete role (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to delete role on backend.');
      }
    }
    const roles = (await this.getRoles()).filter(r => r.id !== roleId);
    localStorage.setItem('mixu_roles', JSON.stringify(roles));
    return true;
  },

  // USERS API
  async getUsers(): Promise<UserRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/users/`);
      if (res.ok) {
        const data = await res.json();
        return data.users || [];
      }
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to load users (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to reach users service.');
      }
    }
    const local = localStorage.getItem('mixu_users');
    if (local) return JSON.parse(local);

    return [
      {
        id: 'USR-000001',
        username: 'admin',
        full_name: 'System Administrator',
        email: 'admin@mixuhospital.com',
        phone: '+91 98765 00001',
        role_id: 'super_admin',
        is_active: true,
        department: 'Administration'
      },
      {
        id: 'USR-000002',
        username: 'dr_mahale',
        full_name: 'Dr. Nilesh Mahale',
        email: 'nilesh.mahale@mixuhospital.com',
        phone: '+91 98765 00002',
        role_id: 'doctor',
        is_active: true,
        department: 'Cardiology'
      }
    ];
  },

  async saveUser(user: Partial<UserRecord>): Promise<UserRecord> {
    const isEdit = Boolean(user.id);
    const url = isEdit ? `${API_BASE}/users/${user.id}/` : `${API_BASE}/users/`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      });
      if (res.ok) {
        const data = await res.json();
        return data.user;
      }
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to save user (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to save user on backend.');
      }
    }
    const users = await this.getUsers();
    if (isEdit) {
      const idx = users.findIndex(u => u.id === user.id);
      if (idx >= 0) users[idx] = { ...users[idx], ...user } as UserRecord;
    } else {
      const created = {
        id: `USR-${Math.floor(100000 + Math.random() * 900000)}`,
        ...user,
        is_active: true,
        created_at: new Date().toISOString()
      } as UserRecord;
      users.push(created);
      user = created;
    }
    localStorage.setItem('mixu_users', JSON.stringify(users));
    return user as UserRecord;
  },

  async deleteUser(userId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/`, { method: 'DELETE' });
      if (res.ok) return true;
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to delete user (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to delete user on backend.');
      }
    }
    const users = (await this.getUsers()).filter(u => u.id !== userId);
    localStorage.setItem('mixu_users', JSON.stringify(users));
    return true;
  },

  // AUDIT LOGS
  async getAuditLogs(params?: { search?: string; module?: string }): Promise<AuditLogRecord[]> {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.module && params.module !== 'all') qs.set('module', params.module);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await fetch(`${API_BASE}/audit-logs/${suffix}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch audit logs (${res.status})`);
    }
    const data = await res.json();
    return data.logs || [];
  },

  // DEMO REQUESTS
  async getDemoRequests(): Promise<DemoRequestRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/demo-requests/`);
      if (res.ok) {
        const data = await res.json();
        return data.requests || [];
      }
      if (!isOfflineDemoMode()) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.detail || `Failed to load demo requests (${res.status})`);
      }
    } catch (err) {
      if (!isOfflineDemoMode()) {
        throw err instanceof Error ? err : new Error('Unable to reach demo requests service.');
      }
    }
    const local = localStorage.getItem('mixu_demo_requests');
    return local ? JSON.parse(local) : [];
  },

  async approveDemoRequest(enquiryId: string, durationDays: number, notes: string): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/demo-requests/${enquiryId}/approve/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duration_days: durationDays, internal_notes: notes })
      });
      if (res.ok) return await res.json();
    } catch {
      // Local fallback
    }
    const list = await this.getDemoRequests();
    const req = list.find(r => r.id === enquiryId || r.enquiry_id === enquiryId);
    if (req) {
      req.status = 'Approved';
      req.approved_at = new Date().toISOString();
      req.internal_notes = notes;
      localStorage.setItem('mixu_demo_requests', JSON.stringify(list));
    }
    return { success: true, message: 'Demo request approved locally.' };
  },

  async rejectDemoRequest(enquiryId: string, notes: string): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/demo-requests/${enquiryId}/reject/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ internal_notes: notes })
      });
      if (res.ok) return await res.json();
    } catch {
      // Local fallback
    }
    const list = await this.getDemoRequests();
    const req = list.find(r => r.id === enquiryId || r.enquiry_id === enquiryId);
    if (req) {
      req.status = 'Rejected';
      req.internal_notes = notes;
      localStorage.setItem('mixu_demo_requests', JSON.stringify(list));
    }
    return { success: true, message: 'Demo request rejected.' };
  }
};
