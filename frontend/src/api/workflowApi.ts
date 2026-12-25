import { getApiBaseUrl, getAuthHeaders } from './apiConfig';

const API_BASE = getApiBaseUrl();

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.error || data.detail || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface AppointmentRecord {
  id: string;
  token_no: string;
  uhid?: string;
  patient_id?: string;
  patient_name: string;
  mobile?: string;
  doctor_name: string;
  department?: string;
  appointment_date: string;
  slot_time?: string;
  visit_type?: string;
  chief_complaint?: string;
  status: 'Scheduled' | 'Checked-In' | 'In-Consultation' | 'Completed' | 'Cancelled';
  created_at?: string;
}

export interface PharmacyDispenseItem {
  medicine_id: string;
  brand_name: string;
  generic_name?: string;
  batch_no?: string;
  qty: number;
  unit_price: number;
  line_total?: number;
  dosage?: string;
}

export interface PharmacyDispenseRecord {
  id: string;
  dispense_no: string;
  prescription_id?: string;
  rx_no?: string;
  uhid?: string;
  patient_name: string;
  doctor_name?: string;
  visit_id?: string;
  items: PharmacyDispenseItem[];
  total_amount: number;
  payment_mode: string;
  dispensed_by: string;
  dispensed_at: string;
  status: string;
}

export interface PrescriptionOrderItem {
  line_id: string;
  medicine_id: string;
  brand_name: string;
  generic_name?: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  prescribed_qty: number;
  dispensed_qty: number;
  status: 'Pending' | 'Partially Dispensed' | 'Dispensed' | 'Unavailable' | 'Cancelled';
}

export interface PrescriptionOrderRecord {
  id: string;
  rx_no: string;
  uhid: string;
  patient_id?: string;
  patient_name: string;
  doctor_name: string;
  visit_id?: string;
  diagnosis?: string;
  notes?: string;
  items: PrescriptionOrderItem[];
  status: 'Pending' | 'Partially Dispensed' | 'Dispensed' | 'Cancelled';
  created_at?: string;
}

export interface NursingTaskRecord {
  id: string;
  uhid: string;
  admission_id?: string;
  patient_name: string;
  bed_number?: string;
  task_type: 'Vitals' | 'MAR' | 'Handover';
  vitals?: {
    bp?: string;
    pulse?: string;
    temp?: string;
    spo2?: string;
    resp_rate?: string;
  };
  medication_name?: string;
  dose?: string;
  route?: string;
  handover_notes?: string;
  nurse_name: string;
  status: 'Due' | 'Administered' | 'Completed' | 'Held';
  recorded_at?: string;
  created_at?: string;
}

export interface RefundRequestRecord {
  id: string;
  uhid?: string;
  patient_name?: string;
  invoice_no?: string;
  requested_amount: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requested_by?: string;
  requested_at?: string;
  approved_by?: string;
  approved_at?: string;
  approval_notes?: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: string;
  vendor?: string;
  description: string;
  amount: number;
  payment_mode: string;
  voucher_no?: string;
  recorded_by?: string;
}

export interface CashierClosingRecord {
  id: string;
  closing_date: string;
  shift: string;
  cashier_name: string;
  opening_cash: number;
  cash_collected: number;
  upi_collected: number;
  card_collected: number;
  total_refunds: number;
  expected_drawer: number;
  actual_cash_counted: number;
  variance: number;
  status: string;
}

export interface TPAClaimRecord {
  id: string;
  uhid?: string;
  patient_name: string;
  ipd_no?: string;
  insurance_company: string;
  policy_number?: string;
  pre_auth_number?: string;
  tpa_reference?: string;
  settlement_ref?: string;
  claimed_amount: number;
  approved_amount: number;
  settled_amount?: number;
  deduction_amount?: number;
  claim_date?: string;
  status: 'Pre-Auth Requested' | 'Pre-Auth Approved' | 'Claim Submitted' | 'Settled' | 'Rejected';
  remarks?: string;
}

export interface SystemHealthSummary {
  success: boolean;
  data_dir_exists: boolean;
  collection_count: number;
  total_bytes: number;
  collections: Array<{ file: string; records: number; bytes: number }>;
}

export interface BranchRecord {
  id: string;
  code: string;
  name: string;
  city?: string;
  phone?: string;
  accreditation?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

export interface BloodBankUnitRecord {
  id: string;
  bag_no: string;
  blood_group: string;
  component: string;
  expiry_date: string;
  status: 'Available' | 'Reserved' | 'Issued' | 'Expired';
  reserved_uhid?: string;
  reserved_patient_name?: string;
  issued_uhid?: string;
  issued_patient_name?: string;
  branch_code?: string;
}

export const workflowApi = {
  async getAppointments(params?: { date?: string; doctor_name?: string; status?: string }): Promise<AppointmentRecord[]> {
    const qs = new URLSearchParams();
    if (params?.date) qs.set('appointment_date', params.date);
    if (params?.doctor_name) qs.set('doctor_name', params.doctor_name);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const data = await requestJson<{ appointments: AppointmentRecord[] }>(`${API_BASE}/appointments/${suffix}`);
    return data.appointments || [];
  },

  async createAppointment(payload: Partial<AppointmentRecord>): Promise<AppointmentRecord> {
    const data = await requestJson<{ appointment: AppointmentRecord }>(`${API_BASE}/appointments/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.appointment;
  },

  async updateAppointment(id: string, payload: Partial<AppointmentRecord>): Promise<AppointmentRecord> {
    const data = await requestJson<{ item: AppointmentRecord }>(`${API_BASE}/appointments/${encodeURIComponent(id)}/`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async getPharmacyDispenses(): Promise<PharmacyDispenseRecord[]> {
    const data = await requestJson<{ dispenses: PharmacyDispenseRecord[] }>(`${API_BASE}/pharmacy/dispense/`);
    return data.dispenses || [];
  },

  async dispenseMedicines(payload: {
    uhid?: string;
    patient_name: string;
    doctor_name?: string;
    visit_id?: string;
    prescription_id?: string;
    rx_no?: string;
    idempotency_key?: string;
    payment_mode: string;
    items: Array<{ medicine_id: string; brand_name: string; qty: number; unit_price?: number; dosage?: string }>;
  }): Promise<PharmacyDispenseRecord> {
    const data = await requestJson<{ dispense: PharmacyDispenseRecord }>(`${API_BASE}/pharmacy/dispense/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.dispense;
  },

  async getPrescriptions(params?: { status?: string; uhid?: string }): Promise<PrescriptionOrderRecord[]> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.uhid) qs.set('uhid', params.uhid);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const data = await requestJson<{ prescriptions: PrescriptionOrderRecord[] }>(`${API_BASE}/prescriptions/${suffix}`);
    return data.prescriptions || [];
  },

  async createPrescription(payload: {
    uhid: string;
    patient_name: string;
    doctor_name?: string;
    diagnosis?: string;
    notes?: string;
    items: Array<{
      medicine_id?: string;
      brand_name: string;
      generic_name?: string;
      dosage?: string;
      frequency?: string;
      duration?: string;
      prescribed_qty: number;
    }>;
  }): Promise<PrescriptionOrderRecord> {
    const data = await requestJson<{ prescription: PrescriptionOrderRecord }>(`${API_BASE}/prescriptions/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.prescription;
  },

  async cancelPrescription(id: string, reason = ''): Promise<PrescriptionOrderRecord> {
    const data = await requestJson<{ prescription: PrescriptionOrderRecord }>(`${API_BASE}/prescriptions/${encodeURIComponent(id)}/cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    return data.prescription;
  },

  async markPrescriptionItemUnavailable(id: string, lineId: string, reason = ''): Promise<PrescriptionOrderRecord> {
    const data = await requestJson<{ prescription: PrescriptionOrderRecord }>(`${API_BASE}/prescriptions/${encodeURIComponent(id)}/mark-unavailable/`, {
      method: 'POST',
      body: JSON.stringify({ line_id: lineId, reason }),
    });
    return data.prescription;
  },

  async returnPharmacyDispense(id: string, reason = ''): Promise<PharmacyDispenseRecord> {
    const data = await requestJson<{ dispense: PharmacyDispenseRecord }>(`${API_BASE}/pharmacy/dispense/${encodeURIComponent(id)}/return/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
    return data.dispense;
  },

  async getSuppliers(): Promise<Array<{ id: string; name: string; phone?: string; gst_no?: string }>> {
    const data = await requestJson<{ suppliers: Array<{ id: string; name: string; phone?: string; gst_no?: string }> }>(`${API_BASE}/suppliers/`);
    return data.suppliers || [];
  },

  async createSupplier(payload: { name: string; phone?: string; gst_no?: string }): Promise<any> {
    const data = await requestJson<{ item: any }>(`${API_BASE}/suppliers/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async getMedicineBatches(): Promise<Array<{ id: string; medicine_id: string; brand_name: string; batch_no: string; expiry_date: string; purchase_price: number; selling_price: number; qty_available: number }>> {
    const data = await requestJson<{ batches: any[] }>(`${API_BASE}/medicine-batches/`);
    return data.batches || [];
  },

  async receiveGRN(payload: {
    supplier_id?: string;
    supplier_name?: string;
    invoice_no?: string;
    items: Array<{ medicine_id: string; batch_no: string; expiry_date: string; qty: number; purchase_price?: number; selling_price?: number }>;
  }): Promise<any> {
    const data = await requestJson<{ grn: any }>(`${API_BASE}/grns/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.grn;
  },

  async getStockLedger(): Promise<Array<{ id: string; movement_type: string; ref_no: string; brand_name: string; batch_no: string; qty_change: number; timestamp: string }>> {
    const data = await requestJson<{ ledger: any[] }>(`${API_BASE}/stock-ledger/`);
    return data.ledger || [];
  },

  async getInventoryAlerts(): Promise<{ low_stock: any[]; expired_batches: any[]; expiring_soon: any[] }> {
    return requestJson(`${API_BASE}/inventory/alerts/`);
  },

  async getEmergencyVisits(): Promise<any[]> {
    const data = await requestJson<{ emergency_visits: any[] }>(`${API_BASE}/emergency-visits/`);
    return data.emergency_visits || [];
  },

  async registerEmergency(payload: { patient_name?: string; is_anonymous?: boolean; triage_level?: string; chief_complaint?: string; age?: string; gender?: string }): Promise<any> {
    const data = await requestJson<{ emergency_visit: any }>(`${API_BASE}/emergency-visits/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.emergency_visit;
  },

  async transitionEmergency(id: string, action: 'transfer-ipd' | 'discharge' | 'refer' | 'lama', payload: any = {}): Promise<any> {
    const data = await requestJson<{ emergency_visit: any }>(`${API_BASE}/emergency-visits/${encodeURIComponent(id)}/${action}/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.emergency_visit;
  },

  async getRadiologyOrders(): Promise<any[]> {
    const data = await requestJson<{ radiology_orders: any[] }>(`${API_BASE}/radiology-orders/`);
    return data.radiology_orders || [];
  },

  async createRadiologyOrder(payload: { uhid?: string; patient_name?: string; modality: string; study_name: string; scheduled_date?: string }): Promise<any> {
    const data = await requestJson<{ radiology_order: any }>(`${API_BASE}/radiology-orders/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.radiology_order;
  },

  async updateRadiologyOrder(id: string, payload: any): Promise<any> {
    const data = await requestJson<{ item: any }>(`${API_BASE}/radiology-orders/${encodeURIComponent(id)}/`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async getMedicalRecordSummary(uhid: string): Promise<any> {
    return requestJson(`${API_BASE}/patients/${encodeURIComponent(uhid)}/mr-summary/`);
  },

  async getSubStores(): Promise<any[]> {
    const data = await requestJson<{ substores: any[] }>(`${API_BASE}/substores/`);
    return data.substores || [];
  },

  async getStockTransfers(): Promise<any[]> {
    const data = await requestJson<{ transfers: any[] }>(`${API_BASE}/stock-transfers/`);
    return data.transfers || [];
  },

  async createStockTransfer(payload: { substore_id: string; items: Array<{ medicine_id: string; brand_name: string; qty: number }> }): Promise<any> {
    const data = await requestJson<{ transfer: any }>(`${API_BASE}/stock-transfers/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.transfer;
  },

  async transitionStockTransfer(id: string, action: 'dispatch' | 'receive'): Promise<any> {
    const data = await requestJson<{ transfer: any }>(`${API_BASE}/stock-transfers/${encodeURIComponent(id)}/${action}/`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    return data.transfer;
  },

  async getNursingTasks(uhid?: string): Promise<NursingTaskRecord[]> {
    const suffix = uhid ? `?uhid=${encodeURIComponent(uhid)}` : '';
    const data = await requestJson<{ tasks: NursingTaskRecord[] }>(`${API_BASE}/nursing-tasks/${suffix}`);
    return data.tasks || [];
  },

  async createNursingTask(payload: Partial<NursingTaskRecord>): Promise<NursingTaskRecord> {
    const data = await requestJson<{ item: NursingTaskRecord }>(`${API_BASE}/nursing-tasks/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async updateNursingTask(id: string, payload: Partial<NursingTaskRecord>): Promise<NursingTaskRecord> {
    const data = await requestJson<{ item: NursingTaskRecord }>(`${API_BASE}/nursing-tasks/${encodeURIComponent(id)}/`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async getRefundRequests(): Promise<RefundRequestRecord[]> {
    const data = await requestJson<{ refunds: RefundRequestRecord[] }>(`${API_BASE}/refund-requests/`);
    return data.refunds || [];
  },

  async createRefundRequest(payload: Partial<RefundRequestRecord>): Promise<RefundRequestRecord> {
    const data = await requestJson<{ refund: RefundRequestRecord }>(`${API_BASE}/refund-requests/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.refund;
  },

  async actOnRefundRequest(id: string, action: 'approve' | 'reject', notes = ''): Promise<RefundRequestRecord> {
    const data = await requestJson<{ refund: RefundRequestRecord }>(
      `${API_BASE}/refund-requests/${encodeURIComponent(id)}/${action}/`,
      { method: 'POST', body: JSON.stringify({ notes }) }
    );
    return data.refund;
  },

  async getExpenses(): Promise<ExpenseRecord[]> {
    const data = await requestJson<{ expenses: ExpenseRecord[] }>(`${API_BASE}/expenses/`);
    return data.expenses || [];
  },

  async createExpense(payload: Partial<ExpenseRecord>): Promise<ExpenseRecord> {
    const data = await requestJson<{ expense: ExpenseRecord }>(`${API_BASE}/expenses/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.expense;
  },

  async getCashierClosings(): Promise<CashierClosingRecord[]> {
    const data = await requestJson<{ closings: CashierClosingRecord[] }>(`${API_BASE}/cashier-closings/`);
    return data.closings || [];
  },

  async createCashierClosing(payload: Partial<CashierClosingRecord>): Promise<CashierClosingRecord> {
    const data = await requestJson<{ closing: CashierClosingRecord }>(`${API_BASE}/cashier-closings/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.closing;
  },

  async getTPAClaims(): Promise<TPAClaimRecord[]> {
    const data = await requestJson<{ claims: TPAClaimRecord[] }>(`${API_BASE}/tpa-claims/`);
    return data.claims || [];
  },

  async createTPAClaim(payload: Partial<TPAClaimRecord>): Promise<TPAClaimRecord> {
    const data = await requestJson<{ claim: TPAClaimRecord }>(`${API_BASE}/tpa-claims/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.claim;
  },

  async updateTPAClaim(id: string, payload: Partial<TPAClaimRecord>): Promise<TPAClaimRecord> {
    const data = await requestJson<{ item: TPAClaimRecord }>(`${API_BASE}/tpa-claims/${encodeURIComponent(id)}/`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async actOnTPAClaim(
    id: string,
    action: 'approve-preauth' | 'submit-claim' | 'settle' | 'reject',
    payload: Record<string, unknown> = {}
  ): Promise<TPAClaimRecord> {
    const data = await requestJson<{ claim: TPAClaimRecord }>(
      `${API_BASE}/tpa-claims/${encodeURIComponent(id)}/${action}/`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return data.claim;
  },

  async getSystemHealthSummary(): Promise<SystemHealthSummary> {
    return requestJson<SystemHealthSummary>(`${API_BASE}/system/health-summary/`);
  },

  getSystemBackupDownloadUrl(): string {
    const hdr = getAuthHeaders();
    const bearer = hdr.Authorization ? hdr.Authorization.replace('Bearer ', '') : '';
    const qs = bearer ? `?token=${encodeURIComponent(bearer)}` : '';
    return `${API_BASE}/system/backup/${qs}`;
  },

  async getBranches(): Promise<BranchRecord[]> {
    const data = await requestJson<{ branches: BranchRecord[] }>(`${API_BASE}/branches/`);
    return data.branches || [];
  },

  async createBranch(payload: Partial<BranchRecord>): Promise<BranchRecord> {
    const data = await requestJson<{ item: BranchRecord }>(`${API_BASE}/branches/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.item;
  },

  async getBloodUnits(): Promise<BloodBankUnitRecord[]> {
    const data = await requestJson<{ units: BloodBankUnitRecord[] }>(`${API_BASE}/blood-bank/`);
    return data.units || [];
  },

  async addBloodUnit(payload: Partial<BloodBankUnitRecord>): Promise<BloodBankUnitRecord> {
    const data = await requestJson<{ unit: BloodBankUnitRecord }>(`${API_BASE}/blood-bank/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.unit;
  },

  async actOnBloodUnit(id: string, action: 'reserve' | 'issue', payload: { uhid?: string; patient_name?: string }): Promise<BloodBankUnitRecord> {
    const data = await requestJson<{ unit: BloodBankUnitRecord }>(`${API_BASE}/blood-bank/${encodeURIComponent(id)}/${action}/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.unit;
  },

  async getFhirPatientBundle(uhid: string): Promise<Record<string, any>> {
    return requestJson<Record<string, any>>(`${API_BASE}/fhir/Patient/${encodeURIComponent(uhid)}/`);
  },

  async getDutyRoster(): Promise<DutyRosterRecord[]> {
    const data = await requestJson<{ rosters: DutyRosterRecord[] }>(`${API_BASE}/duty-roster/`);
    return data.rosters || [];
  },

  async createDutyShift(payload: Partial<DutyRosterRecord>): Promise<DutyRosterRecord> {
    const data = await requestJson<{ roster: DutyRosterRecord }>(`${API_BASE}/duty-roster/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.roster;
  },

  async markDutyAttendance(
    id: string,
    attendance_status: DutyRosterRecord['attendance_status'],
    notes = ''
  ): Promise<DutyRosterRecord> {
    const data = await requestJson<{ roster: DutyRosterRecord }>(
      `${API_BASE}/duty-roster/${encodeURIComponent(id)}/mark-attendance/`,
      {
        method: 'POST',
        body: JSON.stringify({ attendance_status, notes }),
      }
    );
    return data.roster;
  },

  async getAlertCenter(): Promise<AlertCenterResponse> {
    return requestJson<AlertCenterResponse>(`${API_BASE}/alerts/center/`);
  },

  async postNotification(payload: { title: string; message: string; severity?: string; target_role?: string }): Promise<HospitalNotificationRecord> {
    const data = await requestJson<{ notification: HospitalNotificationRecord }>(`${API_BASE}/alerts/center/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.notification;
  },

  async markNotificationRead(id: string): Promise<HospitalNotificationRecord> {
    const data = await requestJson<{ notification: HospitalNotificationRecord }>(
      `${API_BASE}/alerts/center/${encodeURIComponent(id)}/read/`,
      { method: 'POST', body: JSON.stringify({}) }
    );
    return data.notification;
  },
};

export interface DutyRosterRecord {
  id: string;
  staff_name: string;
  staff_role: string;
  department: string;
  duty_date: string;
  shift: 'Morning' | 'Evening' | 'Night' | 'On-Call';
  ward_or_room?: string;
  attendance_status: 'Scheduled' | 'Present' | 'On Leave' | 'Absent' | 'Completed';
  attendance_notes?: string;
}

export interface LiveHospitalAlert {
  id: string;
  category: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  route: string;
}

export interface HospitalNotificationRecord {
  id: string;
  title: string;
  message: string;
  severity: string;
  target_role: string;
  posted_by: string;
  read_by: string[];
  created_at?: string;
}

export interface AlertCenterResponse {
  success: boolean;
  live_alerts: LiveHospitalAlert[];
  notifications: HospitalNotificationRecord[];
  unread_count: number;
}
