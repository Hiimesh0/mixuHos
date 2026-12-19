import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  RotateCcw,
  Save,
  Edit2,
  Printer,
  ScanLine,
  Barcode,
  Camera,
  FileText,
  Receipt,
  Lock,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  UserPlus,
  UserCheck,
  Users,
  Clock,
  History,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { patientApi, getPatientFullName } from '../../api/patientApi';
import { doctorApi } from '../../api/masterApi';
import type { PatientRecord, PatientFormData, PatientBillRecord, ChargeItem } from '../../api/patientApi';
import { useAutoDismissNotification } from '../../hooks/useAutoDismissNotification';
import { useFormKeyboardNavigation } from '../../hooks/useFormKeyboardNavigation';
import { openPatientStickerPdf } from '../../utils/patientStickerGenerator';
import { openPatientBillPdf } from '../../utils/patientBillGenerator';
import { formatDoctorName } from '../../utils/doctorUtils';
import {
  isRegisteredTodayIST,
  formatISTDate,
  formatISTDateTime,
  getKolkataDateString
} from '../../utils/dateUtils';
import {
  fetchAllPatientsReportSummary,
  EMPTY_REPORT_SUMMARY,
  type PatientReportSummary
} from '../../utils/patientReportsHelper';
import GlobalBottomActionBar from '../common/GlobalBottomActionBar';
import PatientReportingHistoryModal from '../common/PatientReportingHistoryModal/PatientReportingHistoryModal';
import styles from './PatientRegistration.module.css';

const BarcodeCameraModal = React.lazy(() => import('./BarcodeCameraModal').then(m => ({ default: m.BarcodeCameraModal })));

interface DynamicBillRow {
  id: string;
  chargeName: string;
  amount: number | string;
  isCustom?: boolean;
}

const defaultFormState: PatientFormData = {
  category: 'NEW',
  firstName: '',
  middleName: '',
  lastName: '',
  birthDate: '',
  age: '',
  ageUnit: 'Years',
  ageMonths: '',
  ageDays: '',
  sex: 'Male',
  hospitalDoctor: 'Dr. NILESH MAHALE',
  referenceBy: '',
  religion: 'Hindu',
  maritalStatus: '',
  weight: '',
  height: '',
  mobile: '',
  email: '',
  streetAddress: '',
  city: 'SURAT',
  state: 'GUJARAT',
  pinCode: '',
  autoSms: true,
  estimate: '',
  aadharNo: '',
  panNo: '',
  mediclaim: '',
  membershipId: '',
  employeeId: '',
  companyName: '',
  remark: ''
};

const AVAILABLE_DOCTORS = [
  'Dr. NILESH MAHALE',
  'Dr. ASHOK PATEL',
  'Dr. SHARMA',
  'Dr. R. K. DESAI',
  'DR. NIKUNJ VITHALANI',
  'DR. ANAND SHAH',
  'Dr. DEVANG DESAI / JIGAR PATEL'
];

/**
 * Accurately calculates Years, Months, and Days from Birth Date.
 */
const calculateAgeFromBirthDate = (birthDateStr: string) => {
  if (!birthDateStr) return { years: '', months: '', days: '' };
  const birth = new Date(birthDateStr);
  const today = new Date();
  if (isNaN(birth.getTime()) || birth > today) {
    return { years: '', months: '', days: '' };
  }
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return {
    years: String(Math.max(0, years)),
    months: String(Math.max(0, months)),
    days: String(Math.max(0, days))
  };
};

const getTodayFormattedExample = (): string => {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const PatientRegistration: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<PatientFormData>(defaultFormState);
  const [initialEditData, setInitialEditData] = useState<PatientFormData | null>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showLockedBanner, setShowLockedBanner] = useState<boolean>(false);
  const [isLockedBannerFading, setIsLockedBannerFading] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isPrintingSticker, setIsPrintingSticker] = useState<boolean>(false);
  const [scannedBarcode, setScannedBarcode] = useState<string>('');
  const [loadedSavedPatient, setLoadedSavedPatient] = useState<PatientRecord | null>(null);

  // Auto-hide "Patient Registered — Record Locked" banner after 5 seconds without unlocking the record
  useEffect(() => {
    if (!isLocked) {
      setShowLockedBanner(false);
      setIsLockedBannerFading(false);
      return;
    }

    setShowLockedBanner(true);
    setIsLockedBannerFading(false);

    const fadeTimer = window.setTimeout(() => {
      setIsLockedBannerFading(true);
    }, 4650);

    const hideTimer = window.setTimeout(() => {
      setShowLockedBanner(false);
      setIsLockedBannerFading(false);
    }, 5000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [isLocked, loadedSavedPatient?.uhid, editId]);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [pendingScannedPatient, setPendingScannedPatient] = useState<PatientRecord | null>(null);
  const [showUnsavedConfirmModal, setShowUnsavedConfirmModal] = useState<boolean>(false);

  // Collapsible Registration Sections state
  const [isDemographicsOpen, setIsDemographicsOpen] = useState<boolean>(false);
  const [isAddressOpen, setIsAddressOpen] = useState<boolean>(false);
  const [isOtherOpen, setIsOtherOpen] = useState<boolean>(false);

  // Dynamic Billing States
  const [chargeMaster, setChargeMaster] = useState<ChargeItem[]>([]);
  const [dynamicDoctors, setDynamicDoctors] = useState<string[]>(AVAILABLE_DOCTORS);

  // Dynamic authoritative doctor list from Doctor Master
  useEffect(() => {
    doctorApi
      .getDoctors({ active_only: true })
      .then(res => {
        if (res.doctors && res.doctors.length > 0) {
          const names = res.doctors.map(d => formatDoctorName(d.title, d.drName));
          setDynamicDoctors(prev => Array.from(new Set([...names, ...prev.map(p => formatDoctorName(undefined, p))])));
        }
      })
      .catch(() => { });
  }, []);
  const [isGeneratingBill, setIsGeneratingBill] = useState<boolean>(false);
  const [isBillCardOpen, setIsBillCardOpen] = useState<boolean>(false);
  const [billPaymentType, setBillPaymentType] = useState<string>('Cash');
  const [billAmountReceived, setBillAmountReceived] = useState<number | string>(500);
  const [billDiscountType, setBillDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [billDiscountValue, setBillDiscountValue] = useState<number | string>(0);
  const [billDiscountDoctor, setBillDiscountDoctor] = useState<string>('Dr. NILESH MAHALE');
  const [billDiscountRemark, setBillDiscountRemark] = useState<string>('');
  const [discountError, setDiscountError] = useState<string>('');
  const [activeBillPatient, setActiveBillPatient] = useState<PatientRecord | null>(null);
  const [existingPatientBill, setExistingPatientBill] = useState<PatientBillRecord | null>(null);
  const [billRows, setBillRows] = useState<DynamicBillRow[]>([
    { id: 'row-1', chargeName: 'Consultation Charge', amount: 500 }
  ]);

  const { notification, setNotification, dismissNotification } = useAutoDismissNotification<{
    type: 'success' | 'error';
    message: string;
    uhid?: string;
    persistent?: boolean;
  }>();

  // Fast keyboard navigation via Enter key
  const { formRef, handleKeyDown: handleFormKeyDown } = useFormKeyboardNavigation();

  // Search Lookup Modal & Today's Patients + Reporting History Popup state
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [lookupQuery, setLookupQuery] = useState<string>('');
  const [lookupPatients, setLookupPatients] = useState<PatientRecord[]>([]);
  const [reportSummaryMap, setReportSummaryMap] = useState<Record<string, PatientReportSummary>>({});
  const [reportingHistoryPatient, setReportingHistoryPatient] = useState<PatientRecord | null>(null);

  // Load patients and report summary counts from backend
  const fetchBackendMeta = useCallback(async () => {
    try {
      const [patientData, repSummary] = await Promise.all([
        patientApi.getPatients(),
        fetchAllPatientsReportSummary(),
      ]);
      setLookupPatients(patientData.patients || []);
      setReportSummaryMap(repSummary || {});
    } catch {
      // Backend offline fallback handled gracefully
    }
  }, []);

  useEffect(() => {
    fetchBackendMeta();
  }, [fetchBackendMeta]);

  // Load Charge Master
  useEffect(() => {
    patientApi
      .getChargeMaster()
      .then(charges => {
        if (charges && charges.length > 0) {
          setChargeMaster(charges);
        }
      })
      .catch(() => {
        // Handled gracefully via default fallback
      });
  }, []);

  // Check URL query parameters for ?id=UHID-XXXX (Edit/Locked Mode)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idParam = params.get('id');

    if (idParam) {
      setIsEditMode(true);
      setEditId(idParam);
      setIsLocked(true);
      patientApi
        .getPatientById(idParam)
        .then(res => {
          if (res.patient) {
            const p = res.patient;
            const { years, months, days } = calculateAgeFromBirthDate(p.birthDate || '');
            const loaded: PatientFormData = {
              category: p.category || 'NEW',
              firstName: p.firstName || '',
              middleName: p.middleName || '',
              lastName: p.lastName || '',
              birthDate: p.birthDate || '',
              age: p.age || years || '',
              ageUnit: p.ageUnit || 'Years',
              ageMonths: p.ageMonths || months || '',
              ageDays: p.ageDays || days || '',
              sex: p.sex || 'Male',
              hospitalDoctor: p.hospitalDoctor || 'Dr. NILESH MAHALE',
              referenceBy: p.referenceBy || p.ref_by || '',
              religion: p.religion || 'Hindu',
              maritalStatus: p.maritalStatus || '',
              weight: p.weight || '',
              height: p.height || '',
              mobile: p.mobile || '',
              email: p.email || '',
              streetAddress: p.streetAddress || '',
              city: p.city || 'SURAT',
              state: p.state || 'GUJARAT',
              pinCode: p.pinCode || '',
              autoSms: p.autoSms !== undefined ? p.autoSms : true,
              estimate: p.estimate || '',
              aadharNo: p.aadharNo || '',
              panNo: p.panNo || '',
              mediclaim: p.mediclaim || '',
              membershipId: p.membershipId || '',
              employeeId: p.employeeId || '',
              companyName: p.companyName || '',
              remark: p.remark || ''
            };
            setFormData(loaded);
            setInitialEditData(loaded);
            setLoadedSavedPatient(p);
            setNotification({
              type: 'success',
              message: `Loaded patient ${p.uhid} (${p.firstName} ${p.lastName}). Record is locked.`
            });
          }
        })
        .catch(err => {
          setNotification({
            type: 'error',
            message: `Could not load patient '${idParam}': ${err.message}`
          });
        });
    } else {
      setIsEditMode(false);
      setIsLocked(false);
      setEditId(null);
      setFormData(defaultFormState);
      setInitialEditData(null);
      setLoadedSavedPatient(null);
    }
  }, [location.search, setNotification]);

  // Handle Birth Date change to auto-calculate Age in Years, Months, and Days
  const handleBirthDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateVal = e.target.value;
    const todayStr = new Date().toISOString().split('T')[0];
    if (dateVal && dateVal > todayStr) {
      setNotification({ type: 'error', message: 'Birth Date cannot be in the future.' });
      return;
    }
    if (!dateVal) {
      setFormData(prev => ({
        ...prev,
        birthDate: '',
        age: '',
        ageMonths: '',
        ageDays: '',
      }));
      return;
    }
    const { years, months, days } = calculateAgeFromBirthDate(dateVal);
    setFormData(prev => ({
      ...prev,
      birthDate: dateVal,
      age: years,
      ageMonths: months,
      ageDays: days,
      ageUnit: 'Years'
    }));
  };

  // Handle Age Years change to approximate Birth Date consistently
  const handleYearsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const parsedYears = parseInt(val, 10);
    setFormData(prev => {
      const updated = { ...prev, age: val };
      if (!isNaN(parsedYears) && parsedYears >= 0 && parsedYears <= 130) {
        const currentYear = new Date().getFullYear();
        const birthYear = currentYear - parsedYears;
        const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
        const currentDay = String(new Date().getDate()).padStart(2, '0');
        updated.birthDate = `${birthYear}-${currentMonth}-${currentDay}`;
      }
      return updated;
    });
  };

  const handleMonthsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const parsed = parseInt(val, 10);
    if (val !== '' && (isNaN(parsed) || parsed < 0 || parsed > 11)) return;
    setFormData(prev => ({ ...prev, ageMonths: val }));
  };

  const handleDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const parsed = parseInt(val, 10);
    if (val !== '' && (isNaN(parsed) || parsed < 0 || parsed > 30)) return;
    setFormData(prev => ({ ...prev, ageDays: val }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  // Submit Handler: Supports both Create and Update operations with Record Locking
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || isLocked) return;

    // Validate Required Fields
    const trimmedFirstName = formData.firstName.trim();
    if (!trimmedFirstName) {
      setNotification({ type: 'error', message: 'First Name is required.', persistent: true });
      return;
    }
    if (trimmedFirstName.length < 2) {
      setNotification({ type: 'error', message: 'First Name must contain at least 2 characters.', persistent: true });
      return;
    }

    const trimmedAge = formData.age.trim();
    if (!trimmedAge) {
      setNotification({ type: 'error', message: 'Age in years is required.', persistent: true });
      return;
    }
    const ageNum = parseInt(trimmedAge, 10);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 130) {
      setNotification({ type: 'error', message: 'Please enter a valid age between 0 and 130.', persistent: true });
      return;
    }

    const trimmedMobile = formData.mobile.trim();
    if (!trimmedMobile) {
      setNotification({ type: 'error', message: 'Mobile Number is required.', persistent: true });
      return;
    }
    const cleanMobile = trimmedMobile.replace(/[-+\s]/g, '');
    if (!cleanMobile.match(/^[0-9]{10,15}$/)) {
      setNotification({ type: 'error', message: 'Please enter a valid 10-15 digit mobile number.', persistent: true });
      return;
    }

    if (!formData.hospitalDoctor.trim()) {
      setNotification({ type: 'error', message: 'Hospital Doctor is required.', persistent: true });
      return;
    }

    setIsSubmitting(true);
    dismissNotification();

    try {
      if (isEditMode && editId) {
        // UPDATE EXISTING PATIENT
        const res = await patientApi.updatePatient(editId, formData);
        setNotification({
          type: 'success',
          message: `Patient ${res.patient.firstName} ${res.patient.lastName} (${res.patient.uhid}) updated successfully! Record locked.`,
          uhid: res.patient.uhid
        });
        setInitialEditData(formData);
        setLoadedSavedPatient(res.patient);
        setIsLocked(true);
        fetchBackendMeta();
      } else {
        // CREATE NEW PATIENT
        const res = await patientApi.createPatient(formData);
        const newUhid = res.patient.uhid;
        setNotification({
          type: 'success',
          message: `Patient ${res.patient.firstName} ${res.patient.lastName} registered successfully with ${newUhid}! Record locked.`,
          uhid: newUhid
        });
        setLoadedSavedPatient(res.patient);
        setIsEditMode(true);
        setEditId(newUhid);
        setInitialEditData(formData);
        setIsLocked(true);
        navigate(`/patient-registration?id=${encodeURIComponent(newUhid)}`, { replace: true });
        fetchBackendMeta();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Explicit unlock to edit record
  const handleUnlockForEdit = () => {
    setIsLocked(false);
    setIsEditMode(true);
    setNotification({
      type: 'success',
      message: `Record unlocked for editing (${editId || loadedSavedPatient?.uhid}). Modify fields and click 'Update Patient Record' to save.`
    });
  };

  // Cancel edit mode and revert to locked view
  const handleCancelEdit = () => {
    if (initialEditData) {
      setFormData(initialEditData);
    }
    setIsLocked(true);
    setNotification({
      type: 'success',
      message: 'Edit cancelled. Form restored to saved patient record.'
    });
  };

  // Reset or clear form
  const handleResetForm = () => {
    if (isEditMode && initialEditData) {
      setFormData(initialEditData);
      setNotification({ type: 'success', message: 'Form values restored to loaded patient record.' });
    } else {
      setFormData(defaultFormState);
      dismissNotification();
    }
  };

  // Switch back to create new patient mode
  const handleSwitchToCreateMode = () => {
    setIsEditMode(false);
    setIsLocked(false);
    setEditId(null);
    setFormData(defaultFormState);
    setInitialEditData(null);
    setLoadedSavedPatient(null);
    dismissNotification();
    navigate('/patient-registration');
  };

  // Print Patient Sticker (100mm x 50mm PDF with Code 128 barcode)
  const handlePrintSticker = async () => {
    if (isPrintingSticker) return;

    const targetUhid = editId || loadedSavedPatient?.uhid;
    if (!targetUhid) {
      setNotification({
        type: 'error',
        message: 'Please register and save the patient record first before generating or printing the patient sticker.'
      });
      return;
    }

    if (!isLocked && initialEditData && JSON.stringify(formData) !== JSON.stringify(initialEditData)) {
      setNotification({
        type: 'error',
        message: 'Notice: Printing sticker with the last saved record. Save changes to update sticker details.'
      });
    }

    setIsPrintingSticker(true);
    try {
      let recordToPrint = loadedSavedPatient;
      if (!recordToPrint || recordToPrint.uhid !== targetUhid) {
        const res = await patientApi.getPatientById(targetUhid);
        recordToPrint = res.patient;
        setLoadedSavedPatient(res.patient);
      }

      if (!recordToPrint) {
        throw new Error(`Patient record '${targetUhid}' could not be retrieved.`);
      }

      const backendUrl = patientApi.getStickerPdfUrl(targetUhid);
      await openPatientStickerPdf(recordToPrint, backendUrl);

      setNotification({
        type: 'success',
        message: `Patient Sticker PDF for ${recordToPrint.uhid} (${recordToPrint.firstName} ${recordToPrint.lastName}) opened in a new tab. Ready for printing.`
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate sticker PDF.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsPrintingSticker(false);
    }
  };

  // Open Dynamic Bill Card Modal
  const handleBillButtonClick = async () => {
    if (isGeneratingBill) return;

    const targetUhid = editId || loadedSavedPatient?.uhid;
    if (!targetUhid) {
      setNotification({
        type: 'error',
        message: 'Please register and save the patient record first before issuing or printing a bill.'
      });
      return;
    }

    setIsGeneratingBill(true);
    try {
      let recordToBill = loadedSavedPatient;
      if (!recordToBill || recordToBill.uhid !== targetUhid) {
        const res = await patientApi.getPatientById(targetUhid);
        recordToBill = res.patient;
        setLoadedSavedPatient(res.patient);
      }

      if (!recordToBill) {
        throw new Error(`Patient record '${targetUhid}' could not be retrieved.`);
      }

      setActiveBillPatient(recordToBill);

      // Check if bill already exists for this patient
      const existing = await patientApi.getPatientBill(targetUhid);
      setExistingPatientBill(existing);

      if (existing && existing.items && existing.items.length > 0) {
        setBillRows(
          existing.items.map((it, idx) => ({
            id: `row-${idx}-${Date.now()}`,
            chargeName: it.details || it.name || 'General Charge',
            amount: it.rate ?? it.amount ?? 0
          }))
        );
        setBillPaymentType(existing.paymentType || 'Cash');
        setBillDiscountType(existing.discountType || 'percentage');
        setBillDiscountValue(existing.discountValue !== undefined ? existing.discountValue : 0);
        setBillDiscountDoctor(existing.discountDoctor || recordToBill.hospitalDoctor || AVAILABLE_DOCTORS[0]);
        setBillDiscountRemark(existing.discountRemark || '');
        setBillAmountReceived(
          existing.amountReceived !== undefined
            ? existing.amountReceived
            : (existing.netPayable !== undefined ? existing.netPayable : existing.totalAmount)
        );
      } else {
        const defaultCharge = chargeMaster.find(c => c.name.toLowerCase().includes('consultation')) || chargeMaster[0] || {
          name: 'Consultation Charge',
          amount: 500
        };
        setBillRows([
          {
            id: `row-1-${Date.now()}`,
            chargeName: defaultCharge.name,
            amount: defaultCharge.amount
          }
        ]);
        setBillPaymentType('Cash');
        setBillDiscountType('percentage');
        setBillDiscountValue(0);
        setBillDiscountDoctor(recordToBill.hospitalDoctor || AVAILABLE_DOCTORS[0]);
        setBillDiscountRemark('');
        setBillAmountReceived(defaultCharge.amount);
      }

      setDiscountError('');
      setIsBillCardOpen(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to retrieve or generate bill.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsGeneratingBill(false);
    }
  };

  // Open Dynamic Bill Card directly from lookup list or notification
  const handleOpenSavedPatientBill = async (uhid: string) => {
    if (!uhid || isGeneratingBill) return;
    setIsGeneratingBill(true);
    try {
      const pRes = await patientApi.getPatientById(uhid);
      if (!pRes.patient) throw new Error(`Patient '${uhid}' not found.`);
      const p = pRes.patient;
      setActiveBillPatient(p);

      const existing = await patientApi.getPatientBill(uhid);
      setExistingPatientBill(existing);

      if (existing && existing.items && existing.items.length > 0) {
        setBillRows(
          existing.items.map((it, idx) => ({
            id: `row-${idx}-${Date.now()}`,
            chargeName: it.details || it.name || 'General Charge',
            amount: it.rate ?? it.amount ?? 0
          }))
        );
        setBillPaymentType(existing.paymentType || 'Cash');
        setBillDiscountType(existing.discountType || 'percentage');
        setBillDiscountValue(existing.discountValue !== undefined ? existing.discountValue : 0);
        setBillDiscountDoctor(existing.discountDoctor || p.hospitalDoctor || AVAILABLE_DOCTORS[0]);
        setBillDiscountRemark(existing.discountRemark || '');
        setBillAmountReceived(
          existing.amountReceived !== undefined
            ? existing.amountReceived
            : (existing.netPayable !== undefined ? existing.netPayable : existing.totalAmount)
        );
      } else {
        const defaultCharge = chargeMaster.find(c => c.name.toLowerCase().includes('consultation')) || chargeMaster[0] || {
          name: 'Consultation Charge',
          amount: 500
        };
        setBillRows([
          {
            id: `row-1-${Date.now()}`,
            chargeName: defaultCharge.name,
            amount: defaultCharge.amount
          }
        ]);
        setBillPaymentType('Cash');
        setBillDiscountType('percentage');
        setBillDiscountValue(0);
        setBillDiscountDoctor(p.hospitalDoctor || AVAILABLE_DOCTORS[0]);
        setBillDiscountRemark('');
        setBillAmountReceived(defaultCharge.amount);
      }

      setDiscountError('');
      setIsBillCardOpen(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to open bill card.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsGeneratingBill(false);
    }
  };

  // Dynamic Row Actions
  const handleAddChargeRow = () => {
    const nextCharge = chargeMaster.find(c => !billRows.some(r => r.chargeName === c.name)) || chargeMaster[0] || {
      name: 'Registration Charge',
      amount: 100
    };
    setBillRows(prev => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random()}`,
        chargeName: nextCharge.name,
        amount: nextCharge.amount
      }
    ]);
  };

  const handleChargeRowChange = (rowId: string, selectedName: string) => {
    if (selectedName === '__CUSTOM__') {
      setBillRows(prev =>
        prev.map(r => (r.id === rowId ? { ...r, chargeName: 'Custom Charge', amount: 0, isCustom: true } : r))
      );
    } else {
      const found = chargeMaster.find(c => c.name === selectedName);
      const amt = found ? found.amount : 0;
      setBillRows(prev =>
        prev.map(r => (r.id === rowId ? { ...r, chargeName: selectedName, amount: amt, isCustom: false } : r))
      );
    }
  };

  const handleRowAmountChange = (rowId: string, val: string) => {
    setBillRows(prev => prev.map(r => (r.id === rowId ? { ...r, amount: val } : r)));
  };

  const handleRemoveChargeRow = (rowId: string) => {
    if (billRows.length <= 1) {
      setBillRows([{ id: `row-${Date.now()}`, chargeName: 'Consultation Charge', amount: 500 }]);
      return;
    }
    setBillRows(prev => prev.filter(r => r.id !== rowId));
  };

  const subtotalAmount = billRows.reduce((sum, r) => sum + (parseFloat(String(r.amount)) || 0), 0);
  const numericDiscountValue = Math.max(0, parseFloat(String(billDiscountValue)) || 0);
  let calculatedDiscountAmount = 0;
  if (billDiscountType === 'percentage') {
    calculatedDiscountAmount = Math.round(((subtotalAmount * numericDiscountValue) / 100) * 100) / 100;
  } else {
    calculatedDiscountAmount = Math.round(numericDiscountValue * 100) / 100;
  }
  calculatedDiscountAmount = Math.min(subtotalAmount, Math.max(0, calculatedDiscountAmount));
  const netPayable = Math.max(0, Math.round((subtotalAmount - calculatedDiscountAmount) * 100) / 100);
  const numericReceived = Math.max(0, parseFloat(String(billAmountReceived)) || 0);
  const dueAmount = Math.max(0, Math.round((netPayable - numericReceived) * 100) / 100);

  // Dynamic Payment Status
  const paymentStatus: 'Paid' | 'Partially Paid' | 'Unpaid' =
    numericReceived >= netPayable && netPayable > 0
      ? 'Paid'
      : numericReceived > 0
        ? 'Partially Paid'
        : 'Unpaid';

  // Print Existing Bill without re-issuing
  const handlePrintExistingBill = async () => {
    if (!existingPatientBill || !activeBillPatient) return;
    setIsGeneratingBill(true);
    try {
      const backendUrl = patientApi.getBillPdfUrl(activeBillPatient.uhid);
      await openPatientBillPdf(existingPatientBill, backendUrl);
      setIsBillCardOpen(false);
      setNotification({
        type: 'success',
        message: `Existing Bill ${existingPatientBill.invoiceNo} opened in a new browser tab.`
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to open bill.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsGeneratingBill(false);
    }
  };

  // Confirm issuing bill with dynamic rows & print A4 PDF
  const handlePrintBillCard = async () => {
    if (!activeBillPatient) return;
    if (billRows.length === 0) {
      alert('Please add at least one charge item.');
      return;
    }
    for (const r of billRows) {
      const a = parseFloat(String(r.amount));
      if (isNaN(a) || a <= 0) {
        alert(`Please enter a valid positive amount for '${r.chargeName}'.`);
        return;
      }
    }

    const subtotal = billRows.reduce((sum, r) => sum + (parseFloat(String(r.amount)) || 0), 0);
    const numDiscVal = Math.max(0, parseFloat(String(billDiscountValue)) || 0);

    // Validate discount
    if (billDiscountType === 'percentage') {
      if (numDiscVal < 0 || numDiscVal > 100) {
        setDiscountError('Discount percentage must be between 0% and 100%.');
        return;
      }
    } else {
      if (numDiscVal < 0) {
        setDiscountError('Fixed discount amount cannot be negative.');
        return;
      }
      if (numDiscVal > subtotal) {
        setDiscountError(`Fixed discount (₹${numDiscVal}) cannot exceed subtotal amount (₹${subtotal}).`);
        return;
      }
    }

    const calculatedDiscount = billDiscountType === 'percentage'
      ? Math.round(((subtotal * numDiscVal) / 100) * 100) / 100
      : Math.round(numDiscVal * 100) / 100;

    if (calculatedDiscount > 0) {
      if (!billDiscountDoctor.trim()) {
        setDiscountError('Please select the doctor who authorized this discount.');
        return;
      }
      if (!billDiscountRemark.trim()) {
        setDiscountError('Please enter a remark or reason for authorizing this discount.');
        return;
      }
    }
    setDiscountError('');

    const netPayableCalc = Math.max(0, Math.round((subtotal - calculatedDiscount) * 100) / 100);

    setIsGeneratingBill(true);
    try {
      const itemsPayload = billRows.map((r, idx) => ({
        srNo: idx + 1,
        details: r.chargeName,
        rate: parseFloat(String(r.amount)),
        amount: parseFloat(String(r.amount))
      }));
      const rec = parseFloat(String(billAmountReceived));
      const received = isNaN(rec) ? netPayableCalc : rec;

      const bill = await patientApi.createOrGetPatientBill(activeBillPatient.uhid, {
        items: itemsPayload,
        paymentType: billPaymentType,
        amountReceived: received,
        discountType: billDiscountType,
        discountValue: numDiscVal,
        discountDoctor: calculatedDiscount > 0 ? billDiscountDoctor.trim() : undefined,
        discountRemark: calculatedDiscount > 0 ? billDiscountRemark.trim() : undefined,
        updateExisting: Boolean(existingPatientBill),
        forceNew: !existingPatientBill
      });

      setIsBillCardOpen(false);
      const backendUrl = patientApi.getBillPdfUrl(activeBillPatient.uhid);
      await openPatientBillPdf(bill, backendUrl);

      setNotification({
        type: 'success',
        message: `Bill ${bill.invoiceNo} generated & printed for ${activeBillPatient.firstName} ${activeBillPatient.lastName}. Record remains locked.`,
        uhid: activeBillPatient.uhid
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate bill.';
      setNotification({ type: 'error', message: msg });
    } finally {
      setIsGeneratingBill(false);
    }
  };

  // Populate form with scanned or loaded patient record safely in locked mode
  const applyScannedPatient = (patient: PatientRecord) => {
    const { years, months, days } = calculateAgeFromBirthDate(patient.birthDate || '');
    const loaded: PatientFormData = {
      category: patient.category || 'NEW',
      firstName: patient.firstName || '',
      middleName: patient.middleName || '',
      lastName: patient.lastName || '',
      birthDate: patient.birthDate || '',
      age: patient.age || years || '',
      ageUnit: patient.ageUnit || 'Years',
      ageMonths: patient.ageMonths || months || '',
      ageDays: patient.ageDays || days || '',
      sex: patient.sex || 'Male',
      hospitalDoctor: patient.hospitalDoctor || 'Dr. NILESH MAHALE',
      referenceBy: patient.referenceBy || patient.ref_by || '',
      religion: patient.religion || 'Hindu',
      maritalStatus: patient.maritalStatus || '',
      weight: patient.weight || '',
      height: patient.height || '',
      mobile: patient.mobile || '',
      email: patient.email || '',
      streetAddress: patient.streetAddress || '',
      city: patient.city || 'SURAT',
      state: patient.state || 'GUJARAT',
      pinCode: patient.pinCode || '',
      autoSms: patient.autoSms !== undefined ? patient.autoSms : true,
      estimate: patient.estimate || '',
      aadharNo: patient.aadharNo || '',
      panNo: patient.panNo || '',
      mediclaim: patient.mediclaim || '',
      membershipId: patient.membershipId || '',
      employeeId: patient.employeeId || '',
      companyName: patient.companyName || '',
      remark: patient.remark || ''
    };

    setFormData(loaded);
    setInitialEditData(loaded);
    setLoadedSavedPatient(patient);
    setIsEditMode(true);
    setEditId(patient.uhid);
    setIsLocked(true);
    navigate(`/patient-registration?id=${encodeURIComponent(patient.uhid)}`);

    setNotification({
      type: 'success',
      message: `Loaded patient ${patient.uhid} (${patient.firstName} ${patient.lastName}). Record is locked. Click 'Edit Record' to modify.`
    });
    setPendingScannedPatient(null);
    setShowUnsavedConfirmModal(false);
  };

  // Load patient from Patient History table with unsaved data check
  const handleLoadExistingPatient = (patient: PatientRecord) => {
    let hasUnsavedChanges = false;
    if (!isLocked) {
      if (isEditMode && initialEditData) {
        hasUnsavedChanges = JSON.stringify(formData) !== JSON.stringify(initialEditData);
      } else {
        hasUnsavedChanges = Boolean(
          formData.firstName.trim() ||
          formData.lastName.trim() ||
          formData.mobile.trim() ||
          formData.age.trim() ||
          formData.streetAddress.trim() ||
          formData.aadharNo.trim()
        );
      }
    }

    if (hasUnsavedChanges) {
      setPendingScannedPatient(patient);
      setShowUnsavedConfirmModal(true);
    } else {
      applyScannedPatient(patient);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Today's registered patients in Asia/Kolkata (IST), sorted newest first and deduplicated by UHID
  const todaysDateLabel = useMemo(() => formatISTDate(getKolkataDateString()), []);

  const todaysPatients = useMemo(() => {
    const seenUhids = new Set<string>();
    return lookupPatients
      .filter(patient => {
        if (!isRegisteredTodayIST(patient.createdAt)) return false;
        const key = (patient.uhid || String(patient.id || '')).trim().toUpperCase();
        if (!key || seenUhids.has(key)) return false;
        seenUhids.add(key);
        return true;
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [lookupPatients]);

  // Unified lookup processor with unsaved data safety
  const handleProcessBarcodeLookup = async (scannedCode: string, _source: 'Camera' | 'USB Scanner' | 'Gallery Upload') => {
    const cleanId = scannedCode.trim();
    if (!cleanId) return;

    try {
      const res = await patientApi.getPatientById(cleanId);
      if (!res.patient) {
        setNotification({
          type: 'error',
          message: `Patient Not Found: No registered record matches barcode '${cleanId}'.`
        });
        return;
      }

      const patient = res.patient;
      let hasUnsavedChanges = false;
      if (!isLocked) {
        if (isEditMode && initialEditData) {
          hasUnsavedChanges = JSON.stringify(formData) !== JSON.stringify(initialEditData);
        } else {
          hasUnsavedChanges = Boolean(
            formData.firstName.trim() ||
            formData.lastName.trim() ||
            formData.mobile.trim() ||
            formData.age.trim() ||
            formData.streetAddress.trim() ||
            formData.aadharNo.trim()
          );
        }
      }

      if (hasUnsavedChanges) {
        setPendingScannedPatient(patient);
        setShowUnsavedConfirmModal(true);
      } else {
        applyScannedPatient(patient);
      }
    } catch {
      setNotification({
        type: 'error',
        message: `Patient Not Found: No registered record matches barcode '${cleanId}'.`
      });
    }
  };

  // Barcode Scanner / UHID Quick Lookup Handler (Keyboard/Wedge)
  const handleBarcodeScan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!scannedBarcode.trim()) return;
    const code = scannedBarcode;
    setScannedBarcode('');
    await handleProcessBarcodeLookup(code, 'USB Scanner');
  };

  // Camera & QR Image Scanner success callback
  const handleCameraScanSuccess = async (scannedCode: string) => {
    setIsCameraModalOpen(false);
    await handleProcessBarcodeLookup(scannedCode, 'Camera');
  };

  // Filter lookup patients in search modal
  const filteredLookup = lookupPatients.filter(p => {
    const q = lookupQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.uhid.toLowerCase().includes(q) ||
      p.firstName.toLowerCase().includes(q) ||
      p.lastName.toLowerCase().includes(q) ||
      p.mobile.includes(q)
    );
  });

  return (
    <div className={`${styles.container} ${styles.pageContainer} hasBottomActionBar`}>
      {/* PART 7: Compact Header without bulky status banner */}
      <header className={styles.compactHeader}>
        <div className={styles.compactTitleGroup}>
          <h1 className={styles.compactTitle}>
            {isLocked
              ? `Patient: ${loadedSavedPatient?.firstName || ''} ${loadedSavedPatient?.lastName || ''} (${editId || loadedSavedPatient?.uhid})`
              : isEditMode
                ? `Edit Patient: ${editId}`
                : 'Patient Registration'}
          </h1>
          <span
            className={`${styles.compactStatusPill} ${isLocked ? styles.pillLocked : isEditMode ? styles.pillEditing : styles.pillNew
              }`}
          >
            {isLocked ? (
              <>
                <Lock size={12} /> Locked Record
              </>
            ) : isEditMode ? (
              <>
                <Edit2 size={12} /> Editing Mode
              </>
            ) : (
              <>
                <Plus size={12} /> New Registration
              </>
            )}
          </span>
          <button
            type="button"
            className={styles.btnCompactNew}
            onClick={handleSwitchToCreateMode}
            title="Start New Patient Registration"
          >
            <UserPlus size={13} /> New Registration
          </button>
        </div>
      </header>

      {/* Notifications Banner */}
      {notification && (
        <div className={notification.type === 'success' ? styles.alertSuccess : styles.alertError} role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{notification.message}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {notification.type === 'success' && (
              <>
                {notification.uhid && (
                  <>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnBill}`}
                      style={{ height: '28px', fontSize: '0.75rem', padding: '0 8px' }}
                      onClick={() => handleOpenSavedPatientBill(notification.uhid!)}
                      title="Open Dynamic Bill Card"
                      disabled={isGeneratingBill}
                    >
                      <Receipt size={13} style={{ marginRight: '4px' }} /> Bill
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnPrintSticker}`}
                      style={{ height: '28px', fontSize: '0.75rem', padding: '0 8px' }}
                      onClick={() => {
                        const u = notification.uhid;
                        if (!u) return;
                        patientApi.getPatientById(u).then(res => {
                          if (res.patient) {
                            openPatientStickerPdf(res.patient, patientApi.getStickerPdfUrl(u));
                          }
                        });
                      }}
                    >
                      <Printer size={13} style={{ marginRight: '4px' }} /> Print Sticker
                    </button>
                  </>
                )}
              </>
            )}
            <button
              type="button"
              onClick={dismissNotification}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Balanced UHID Lookup, Integrated QR/Barcode Scan & Navigation Toolbar */}
      <div className={styles.barcodeScanBar}>
        <div className={styles.barcodeLeftGroup}>
          <div className={styles.barcodeInputWrapper}>
            <ScanLine size={15} className={styles.barcodeInputIcon} />
            <input
              type="text"
              className={styles.barcodeInput}
              placeholder="Enter UHID"
              value={scannedBarcode}
              onChange={e => setScannedBarcode(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  handleBarcodeScan();
                }
              }}
              aria-label="Enter UHID or scan barcode"
            />
            <span
              className={styles.barcodeStatusTooltipIcon}
              title="USB Barcode Scanner Ready (Code 128)"
              aria-label="USB Barcode Scanner Ready"
            >
              <Barcode size={14} />
            </span>
          </div>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary} ${styles.barcodeLookupBtn}`}
            onClick={() => handleBarcodeScan()}
            title="Lookup patient by UHID or barcode"
          >
            <Search size={14} />
            <span>Lookup</span>
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnScanCamera} ${styles.barcodeScanBtn}`}
            onClick={() => setIsCameraModalOpen(true)}
            title="Scan QR code or barcode via camera or uploaded image"
          >
            <Camera size={14} />
            <span>Scan</span>
          </button>
        </div>

        <div className={styles.barcodeRightGroup}>
          <span className={styles.todayBadge} title="Today's Registration Date in Asia/Kolkata">
            <Calendar size={12} />
            <span>Today: {todaysDateLabel} ({todaysPatients.length})</span>
          </span>
          {loadedSavedPatient && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.barcodeLookupBtn}`}
              onClick={() => setReportingHistoryPatient(loadedSavedPatient)}
              title="Open selected patient's reporting history card"
            >
              <FileText size={14} />
              <span>Patient Reporting History</span>
            </button>
          )}
          <button
            type="button"
            className={styles.allHistoryNavBtn}
            onClick={() => navigate('/all-patient-history')}
            title="Open full historical patient database"
          >
            <Users size={14} />
            <span>All Patient History ({lookupPatients.length})</span>
            <ExternalLink size={12} />
          </button>
        </div>
      </div>

      {/* Main Registration Layout (100% Full Width) */}
      <div className={styles.formContainerWrapper}>
        <div className={styles.formMain}>
          {/* Patient Record Locked Banner (Auto-hides after 5s; record remains locked) */}
          {isLocked && showLockedBanner && (
            <div
              className={`${styles.lockedRecordBanner} ${
                isLockedBannerFading ? styles.lockedRecordBannerClosing : ''
              }`}
            >
              <div className={styles.lockedBannerLeft}>
                <Lock size={22} className={styles.lockedBannerIcon} />
                <div>
                  <div className={styles.lockedBannerTitle}>
                    Patient Registered — Record Locked
                  </div>
                  <div className={styles.lockedBannerSubtitle}>
                    Record is protected from accidental modifications. Click <strong>Edit Record</strong> below to modify details.
                  </div>
                </div>
              </div>
              <div className={styles.lockedBannerActions}>
                <span className={styles.badge} style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem' }}>
                  {loadedSavedPatient?.uhid || editId}
                </span>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnBill}`}
                  style={{ height: '30px', fontSize: '0.78rem', padding: '0 10px' }}
                  onClick={handleBillButtonClick}
                  title="Open Dynamic Bill Card"
                >
                  <Receipt size={14} style={{ marginRight: '4px' }} /> Bill
                </button>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrintSticker}`}
                  style={{ height: '30px', fontSize: '0.78rem', padding: '0 10px' }}
                  onClick={handlePrintSticker}
                  title="Print Patient Sticker"
                >
                  <Printer size={14} style={{ marginRight: '4px' }} /> Sticker
                </button>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnLockedEdit}`}
                  style={{ height: '30px', fontSize: '0.78rem', padding: '0 10px' }}
                  onClick={handleUnlockForEdit}
                  title="Unlock to edit patient details"
                >
                  <Edit2 size={14} style={{ marginRight: '4px' }} /> Edit Record
                </button>
              </div>
            </div>
          )}

          {/* Form Element */}
          <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleFormKeyDown} noValidate>
            {/* Basic Information — Echo Report Box Arrangement Pattern */}
            <section className={styles.echoSection} aria-label="Basic Information">
              <div className={styles.echoSectionHeader}>
                <h2 className={styles.echoSectionTitle}>Basic Information</h2>
              </div>

              {/* Row 1: Category (compact) | First Name | Middle Name | Last Name */}
              <div className={styles.echoRow}>
                <div className={styles.echoFieldGroup} style={{ flex: '0 0 165px' }}>
                  <label className={styles.echoLabel}>Category :</label>
                  <select
                    name="category"
                    className={styles.echoSelect}
                    value={formData.category}
                    onChange={handleInputChange}
                    disabled={isLocked || isSubmitting}
                  >
                    <option value="NEW">NEW</option>
                    <option value="OLD">OLD</option>
                  </select>
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.4 1 210px' }}>
                  <label className={styles.echoLabel}>
                    First Name <span className={styles.required}>*</span> :
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    className={styles.echoInput}
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="e.g. Ramesh"
                    disabled={isLocked || isSubmitting}
                  />
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.2 1 190px' }}>
                  <label className={styles.echoLabel}>Middle Name :</label>
                  <input
                    type="text"
                    name="middleName"
                    className={styles.echoInput}
                    value={formData.middleName}
                    onChange={handleInputChange}
                    placeholder="e.g. Kumar"
                    disabled={isLocked || isSubmitting}
                  />
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.2 1 190px' }}>
                  <label className={styles.echoLabel}>Last Name :</label>
                  <input
                    type="text"
                    name="lastName"
                    className={styles.echoInput}
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="e.g. Patel"
                    disabled={isLocked || isSubmitting}
                  />
                </div>
              </div>

              {/* Row 2: Birth Date | Age (Y/M/D) | Sex (compact) | Mobile */}
              <div className={styles.echoRow}>
                <div className={styles.echoFieldGroup} style={{ flex: '1 1 200px' }}>
                  <label className={styles.echoLabel} title={`Expected format: DD-MM-YYYY (e.g. ${getTodayFormattedExample()})`}>
                    Birth Date :
                  </label>
                  <input
                    type="date"
                    name="birthDate"
                    max={new Date().toISOString().split('T')[0]}
                    className={styles.echoInput}
                    value={formData.birthDate}
                    onChange={handleBirthDateChange}
                    disabled={isLocked || isSubmitting}
                    placeholder="DD-MM-YYYY"
                  />
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.5 1 270px' }}>
                  <label className={styles.echoLabel}>
                    Age <span className={styles.required}>*</span> :
                  </label>
                  <div className={styles.ageInputRow} style={{ flex: 1 }}>
                    <div className={styles.ageField}>
                      <input
                        type="number"
                        name="age"
                        min="0"
                        max="130"
                        required
                        className={styles.echoInput}
                        value={formData.age}
                        onChange={handleYearsChange}
                        placeholder="Yrs"
                        disabled={isLocked || isSubmitting}
                      />
                      <span className={styles.ageUnitSuffix}>Yrs</span>
                    </div>
                    <div className={styles.ageField}>
                      <input
                        type="number"
                        name="ageMonths"
                        min="0"
                        max="11"
                        className={styles.echoInput}
                        value={formData.ageMonths || ''}
                        onChange={handleMonthsChange}
                        placeholder="Mos"
                        disabled={isLocked || isSubmitting}
                      />
                      <span className={styles.ageUnitSuffix}>Mos</span>
                    </div>
                    <div className={styles.ageField}>
                      <input
                        type="number"
                        name="ageDays"
                        min="0"
                        max="30"
                        className={styles.echoInput}
                        value={formData.ageDays || ''}
                        onChange={handleDaysChange}
                        placeholder="Days"
                        disabled={isLocked || isSubmitting}
                      />
                      <span className={styles.ageUnitSuffix}>Days</span>
                    </div>
                  </div>
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '0 0 155px' }}>
                  <label className={styles.echoLabel}>
                    Sex <span className={styles.required}>*</span> :
                  </label>
                  <select
                    name="sex"
                    className={styles.echoSelect}
                    value={formData.sex}
                    onChange={handleInputChange}
                    disabled={isLocked || isSubmitting}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.1 1 200px' }}>
                  <label className={styles.echoLabel}>
                    Mobile <span className={styles.required}>*</span> :
                  </label>
                  <input
                    type="tel"
                    name="mobile"
                    required
                    className={styles.echoInput}
                    value={formData.mobile}
                    onChange={handleInputChange}
                    placeholder="e.g. 9876543210"
                    disabled={isLocked || isSubmitting}
                  />
                </div>
              </div>

              {/* Row 3: Hospital Doctor | Reference By | Email Address */}
              <div className={styles.echoRow}>
                <div className={styles.echoFieldGroup} style={{ flex: '1.4 1 250px' }}>
                  <label className={styles.echoLabel}>
                    Hospital Doctor <span className={styles.required}>*</span> :
                  </label>
                  <select
                    name="hospitalDoctor"
                    className={styles.echoSelect}
                    value={formData.hospitalDoctor}
                    onChange={handleInputChange}
                    disabled={isLocked || isSubmitting}
                  >
                    {dynamicDoctors.map(doc => (
                      <option key={doc} value={doc}>{doc}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.4 1 250px' }}>
                  <label className={styles.echoLabel} htmlFor="referenceByInput">
                    Reference By :
                  </label>
                  <input
                    id="referenceByInput"
                    type="text"
                    name="referenceBy"
                    list="reference-by-suggestions"
                    className={styles.echoInput}
                    value={formData.referenceBy}
                    onChange={handleInputChange}
                    placeholder="Referring doctor, person, or organization"
                    disabled={isLocked || isSubmitting}
                  />
                  <datalist id="reference-by-suggestions">
                    <option value="SELF" />
                    <option value="OPD WALK-IN" />
                    {dynamicDoctors.map(doc => (
                      <option key={doc} value={doc} />
                    ))}
                  </datalist>
                </div>

                <div className={styles.echoFieldGroup} style={{ flex: '1.2 1 230px' }}>
                  <label className={styles.echoLabel}>Email :</label>
                  <input
                    type="email"
                    name="email"
                    className={styles.echoInput}
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="e.g. patient@example.com"
                    disabled={isLocked || isSubmitting}
                  />
                </div>
              </div>
            </section>

            {/* PART 6: Collapsible Additional Registration Sections */}

            {/* Collapsible Section 1: Demographics & Clinical */}
            <div className={`${styles.collapsibleCard} ${isDemographicsOpen ? styles.collapsibleCardActive : ''}`}>
              <button
                type="button"
                className={styles.collapsibleHeaderBtn}
                onClick={() => setIsDemographicsOpen(prev => !prev)}
                aria-expanded={isDemographicsOpen}
              >
                <div className={styles.collapsibleTitle}>
                  Demographics & Clinical
                </div>
                <div className={styles.collapsibleRight}>
                  <span className={styles.collapsibleBadge}>
                    {[formData.religion, formData.maritalStatus, formData.weight ? `${formData.weight} kg` : ''].filter(Boolean).join(' • ') || 'Demographics'}
                  </span>
                  <span className={styles.collapsibleChevron}>
                    {isDemographicsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </div>
              </button>
              {isDemographicsOpen && (
                <div className={styles.collapsibleBody}>
                  <div className={styles.echoRow}>
                    <div className={styles.echoFieldGroup} style={{ flex: '1 1 180px' }}>
                      <label className={styles.echoLabel}>Religion :</label>
                      <select
                        name="religion"
                        className={styles.echoSelect}
                        value={formData.religion}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      >
                        <option value="Hindu">Hindu</option>
                        <option value="Muslim">Muslim</option>
                        <option value="Christian">Christian</option>
                        <option value="Sikh">Sikh</option>
                        <option value="Jain">Jain</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className={styles.echoFieldGroup} style={{ flex: '1 1 200px' }}>
                      <label className={styles.echoLabel}>Marital Status :</label>
                      <select
                        name="maritalStatus"
                        className={styles.echoSelect}
                        value={formData.maritalStatus}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      >
                        <option value="">Select</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                        <option value="Widowed">Widowed</option>
                        <option value="Divorced">Divorced</option>
                      </select>
                    </div>

                    <div className={styles.echoFieldGroup} style={{ flex: '0.8 1 160px' }}>
                      <label className={styles.echoLabel}>Weight (kg) :</label>
                      <input
                        type="number"
                        name="weight"
                        step="0.1"
                        min="0"
                        max="300"
                        className={styles.echoInput}
                        value={formData.weight}
                        onChange={handleInputChange}
                        placeholder="e.g. 70"
                        disabled={isLocked || isSubmitting}
                      />
                    </div>

                    <div className={styles.echoFieldGroup} style={{ flex: '0.8 1 160px' }}>
                      <label className={styles.echoLabel}>Height (cm) :</label>
                      <input
                        type="number"
                        name="height"
                        min="0"
                        max="250"
                        className={styles.echoInput}
                        value={formData.height}
                        onChange={handleInputChange}
                        placeholder="e.g. 175"
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Section 2: Address Details */}
            <div className={`${styles.collapsibleCard} ${isAddressOpen ? styles.collapsibleCardActive : ''}`}>
              <button
                type="button"
                className={styles.collapsibleHeaderBtn}
                onClick={() => setIsAddressOpen(prev => !prev)}
                aria-expanded={isAddressOpen}
              >
                <div className={styles.collapsibleTitle}>
                  Address Details
                </div>
                <div className={styles.collapsibleRight}>
                  <span className={styles.collapsibleBadge}>
                    {formData.city ? `${formData.city}, ${formData.state}` : 'Address'}
                  </span>
                  <span className={styles.collapsibleChevron}>
                    {isAddressOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </div>
              </button>
              {isAddressOpen && (
                <div className={styles.collapsibleBody} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className={styles.echoRow}>
                    <div className={styles.echoFieldGroup} style={{ flex: '1 1 100%' }}>
                      <label className={styles.echoLabel}>Street Address :</label>
                      <input
                        type="text"
                        name="streetAddress"
                        className={styles.echoInput}
                        value={formData.streetAddress}
                        onChange={handleInputChange}
                        placeholder="House/Flat No, Street, Landmark"
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                  </div>
                  <div className={styles.echoRow}>
                    <div className={styles.echoFieldGroup} style={{ flex: '1.2 1 200px' }}>
                      <label className={styles.echoLabel}>City :</label>
                      <input
                        type="text"
                        name="city"
                        className={styles.echoInput}
                        value={formData.city}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '1.2 1 200px' }}>
                      <label className={styles.echoLabel}>State :</label>
                      <input
                        type="text"
                        name="state"
                        className={styles.echoInput}
                        value={formData.state}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '0 0 185px' }}>
                      <label className={styles.echoLabel}>PIN Code :</label>
                      <input
                        type="text"
                        name="pinCode"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        className={styles.echoInput}
                        value={formData.pinCode}
                        onChange={handleInputChange}
                        placeholder="395001"
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '0 0 auto' }}>
                      <div className={styles.autoSmsInlineBox}>
                        <input
                          type="checkbox"
                          id="autoSms"
                          name="autoSms"
                          className={styles.checkbox}
                          checked={formData.autoSms}
                          onChange={handleCheckboxChange}
                          disabled={isLocked || isSubmitting}
                        />
                        <label htmlFor="autoSms" className={styles.checkboxLabel}>
                          Auto SMS
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Section 3: Other Details & Identification */}
            <div className={`${styles.collapsibleCard} ${isOtherOpen ? styles.collapsibleCardActive : ''}`}>
              <button
                type="button"
                className={styles.collapsibleHeaderBtn}
                onClick={() => setIsOtherOpen(prev => !prev)}
                aria-expanded={isOtherOpen}
              >
                <div className={styles.collapsibleTitle}>
                  Other Details & Identification
                </div>
                <div className={styles.collapsibleRight}>
                  <span className={styles.collapsibleBadge}>
                    {formData.aadharNo || formData.panNo || formData.mediclaim ? 'ID Info Provided' : 'Optional'}
                  </span>
                  <span className={styles.collapsibleChevron}>
                    {isOtherOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </div>
              </button>
              {isOtherOpen && (
                <div className={styles.collapsibleBody} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className={styles.echoRow}>
                    <div className={styles.echoFieldGroup} style={{ flex: '0.8 1 160px' }}>
                      <label className={styles.echoLabel}>Estimate :</label>
                      <input
                        type="text"
                        name="estimate"
                        className={styles.echoInput}
                        value={formData.estimate}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '1.1 1 210px' }}>
                      <label className={styles.echoLabel}>Aadhar No :</label>
                      <input
                        type="text"
                        name="aadharNo"
                        maxLength={14}
                        className={styles.echoInput}
                        value={formData.aadharNo}
                        onChange={handleInputChange}
                        placeholder="XXXX-XXXX-XXXX"
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '0.9 1 175px' }}>
                      <label className={styles.echoLabel}>PAN No :</label>
                      <input
                        type="text"
                        name="panNo"
                        maxLength={10}
                        className={styles.echoInput}
                        value={formData.panNo}
                        onChange={handleInputChange}
                        placeholder="ABCDE1234F"
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '1 1 190px' }}>
                      <label className={styles.echoLabel}>Mediclaim :</label>
                      <input
                        type="text"
                        name="mediclaim"
                        className={styles.echoInput}
                        value={formData.mediclaim}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                  </div>
                  <div className={styles.echoRow}>
                    <div className={styles.echoFieldGroup} style={{ flex: '0.9 1 180px' }}>
                      <label className={styles.echoLabel}>Membership ID :</label>
                      <input
                        type="text"
                        name="membershipId"
                        className={styles.echoInput}
                        value={formData.membershipId}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '0.9 1 180px' }}>
                      <label className={styles.echoLabel}>Employee ID :</label>
                      <input
                        type="text"
                        name="employeeId"
                        className={styles.echoInput}
                        value={formData.employeeId}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '1.2 1 220px' }}>
                      <label className={styles.echoLabel}>Company :</label>
                      <input
                        type="text"
                        name="companyName"
                        className={styles.echoInput}
                        value={formData.companyName}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                    <div className={styles.echoFieldGroup} style={{ flex: '1.5 1 250px' }}>
                      <label className={styles.echoLabel}>Remark :</label>
                      <input
                        type="text"
                        name="remark"
                        className={styles.echoInput}
                        value={formData.remark}
                        onChange={handleInputChange}
                        disabled={isLocked || isSubmitting}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

          </form>
        </div>
      </div>

      {/* Dedicated Today's Patients Section (Asia/Kolkata Local Registration Date Only) */}
      <section id="todays-patients-section" className={styles.todaysPatientsSection} aria-label="Today's Patients">
        <div className={styles.historyHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 className={styles.historyTitle} style={{ margin: 0 }}>
              <Clock size={20} color="var(--primary)" />
              Today&apos;s Patients
            </h2>
            <span className={styles.todayBadge}>
              <Calendar size={12} />
              {todaysDateLabel} (IST) • {todaysPatients.length} {todaysPatients.length === 1 ? 'Patient' : 'Patients'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={styles.allHistoryNavBtn}
              onClick={() => navigate('/all-patient-history')}
              title="Open complete historical patient database"
            >
              <Users size={14} />
              <span>All Patient History ({lookupPatients.length})</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </div>

        {todaysPatients.length === 0 ? (
          <div className={styles.todayEmptyCard}>
            <Calendar size={32} color="var(--text-muted)" style={{ opacity: 0.55 }} />
            <h3 className={styles.historyNoMatchTitle} style={{ marginTop: '4px' }}>
              No patients registered today ({todaysDateLabel})
            </h3>
            <p className={styles.historyNoMatchSubtitle}>
              New registrations saved today (Asia/Kolkata) will appear here immediately, sorted newest first.
              Historical registrations remain available on All Patient History.
            </p>
            <button
              type="button"
              className={styles.allHistoryNavBtn}
              onClick={() => navigate('/all-patient-history')}
            >
              <Users size={14} />
              <span>View All Patient History ({lookupPatients.length} Records)</span>
              <ExternalLink size={12} />
            </button>
          </div>
        ) : (
          <>
            <div className={styles.historyTableWrapper}>
              <table className={styles.historyTable}>
                <thead>
                  <tr>
                    <th style={{ width: '115px' }}>UHID</th>
                    <th>Patient Name &amp; Reference</th>
                    <th style={{ width: '125px' }}>Age / Sex</th>
                    <th style={{ width: '120px' }}>Contact</th>
                    <th>Hospital Doctor</th>
                    <th style={{ width: '155px' }}>Registered (IST)</th>
                    <th style={{ width: '120px' }}>Reports</th>
                    <th style={{ textAlign: 'center', width: '250px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysPatients.map(p => {
                    const repSummary =
                      reportSummaryMap[(p.uhid || '').toUpperCase()] || EMPTY_REPORT_SUMMARY;
                    const refBy = (p.referenceBy || p.ref_by || '').trim();
                    return (
                      <tr key={p.uhid}>
                        <td className={styles.historyUhidCell}>{p.uhid}</td>
                        <td>
                          <div className={styles.historyNameCell}>
                            <span>{getPatientFullName(p)}</span>
                            <span className={styles.historyCategoryBadge}>{p.category}</span>
                          </div>
                          {refBy && (
                            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                              Ref By: <strong>{refBy}</strong>
                            </div>
                          )}
                        </td>
                        <td>
                          {p.age} {p.ageUnit || 'Years'} • {p.sex}
                        </td>
                        <td>
                          <a
                            href={`tel:${p.mobile}`}
                            style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 500 }}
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
                            className={`${styles.reportCountPill} ${repSummary.total === 0 ? styles.reportCountPillZero : ''
                              }`}
                            onClick={() => setReportingHistoryPatient(p)}
                            title="Open Patient Reporting History popup"
                          >
                            <FileText size={12} />
                            <span>{repSummary.total > 0 ? `${repSummary.total} Reports` : '0 Reports'}</span>
                          </button>
                        </td>
                        <td>
                          <div className={styles.historyTableActions}>
                            <button
                              type="button"
                              className={styles.btnLoadPatient}
                              onClick={() => handleLoadExistingPatient(p)}
                              title="Load this patient into registration form"
                            >
                              <UserCheck size={13} />
                              Load
                            </button>
                            <button
                              type="button"
                              className={styles.btnViewHistory}
                              onClick={() => setReportingHistoryPatient(p)}
                              title="Open Patient Reporting History popup card"
                            >
                              <History size={13} />
                              Reports
                            </button>
                            <button
                              type="button"
                              className={styles.historyActionIconBtn}
                              onClick={() => openPatientStickerPdf(p, patientApi.getStickerPdfUrl(p.uhid))}
                              title="Print Patient Sticker"
                            >
                              <Printer size={13} />
                            </button>
                            <button
                              type="button"
                              className={styles.historyActionIconBtn}
                              onClick={() => handleOpenSavedPatientBill(p.uhid)}
                              title="Open Patient Bill"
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

            {/* Responsive Mobile Cards (< 768px) */}
            <div className={styles.historyMobileList}>
              {todaysPatients.map(p => {
                const repSummary =
                  reportSummaryMap[(p.uhid || '').toUpperCase()] || EMPTY_REPORT_SUMMARY;
                const refBy = (p.referenceBy || p.ref_by || '').trim();
                return (
                  <div key={p.uhid} className={styles.historyMobileCard}>
                    <div className={styles.historyMobileRow}>
                      <span className={styles.historyMobileLabel}>Patient Name:</span>
                      <span className={styles.historyMobileValue}>
                        <strong>{getPatientFullName(p)}</strong>
                      </span>
                    </div>
                    <div className={styles.historyMobileRow}>
                      <span className={styles.historyMobileLabel}>UHID:</span>
                      <span className={styles.historyUhidCell}>{p.uhid}</span>
                    </div>
                    <div className={styles.historyMobileRow}>
                      <span className={styles.historyMobileLabel}>Age / Sex:</span>
                      <span className={styles.historyMobileValue}>{p.age} {p.ageUnit || 'Years'} / {p.sex}</span>
                    </div>
                    <div className={styles.historyMobileRow}>
                      <span className={styles.historyMobileLabel}>Mobile:</span>
                      <span className={styles.historyMobileValue}>{p.mobile}</span>
                    </div>
                    {refBy && (
                      <div className={styles.historyMobileRow}>
                        <span className={styles.historyMobileLabel}>Reference By:</span>
                        <span className={styles.historyMobileValue}>{refBy}</span>
                      </div>
                    )}
                    <div className={styles.historyMobileRow}>
                      <span className={styles.historyMobileLabel}>Registered (IST):</span>
                      <span className={styles.historyMobileValue}>{formatISTDateTime(p.createdAt)}</span>
                    </div>
                    <div className={styles.historyMobileRow}>
                      <span className={styles.historyMobileLabel}>Reports:</span>
                      <span className={styles.historyMobileValue}>
                        {repSummary.total > 0 ? `${repSummary.total} Reports` : 'No Reports'}
                      </span>
                    </div>
                    <div className={styles.historyMobileActions}>
                      <button
                        type="button"
                        className={styles.btnLoadPatient}
                        onClick={() => handleLoadExistingPatient(p)}
                      >
                        <UserCheck size={14} />
                        Load Patient
                      </button>
                      <button
                        type="button"
                        className={styles.btnViewHistory}
                        onClick={() => setReportingHistoryPatient(p)}
                      >
                        <History size={14} />
                        Reporting History
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Quick Search Patient Lookup Modal (Modal Search Fallback) */}
      {isSearchOpen && (
        <div className={styles.modalBackdrop} onClick={() => setIsSearchOpen(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 600 }}>
                Backend Registered Patients ({lookupPatients.length})
              </h3>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <input
                type="text"
                className={styles.input}
                placeholder="Instant Search by UHID, Name, or Mobile..."
                value={lookupQuery}
                onChange={e => setLookupQuery(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{ maxHeight: '360px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredLookup.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No registered patients found. Register a new patient in the form.
                </div>
              ) : (
                filteredLookup.map(p => (
                  <div
                    key={p.uhid}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '6px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                        {p.firstName} {p.middleName ? `${p.middleName} ` : ''}{p.lastName}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        UHID: <strong style={{ color: 'var(--primary)' }}>{p.uhid}</strong> • Mobile: {p.mobile} • Age: {p.age} {p.ageUnit} • Gender: {p.sex}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnBill}`}
                        style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                        onClick={() => {
                          handleOpenSavedPatientBill(p.uhid);
                          setIsSearchOpen(false);
                        }}
                        title="View or Configure Bill"
                      >
                        <Receipt size={13} style={{ marginRight: '4px' }} /> Bill
                      </button>
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnPrintSticker}`}
                        style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                        onClick={() => openPatientStickerPdf(p, patientApi.getStickerPdfUrl(p.uhid))}
                        title="Print Patient Sticker"
                      >
                        <Printer size={13} style={{ marginRight: '4px' }} /> Sticker
                      </button>
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnSecondary}`}
                        style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                        onClick={() => {
                          handleLoadExistingPatient(p);
                          setIsSearchOpen(false);
                        }}
                      >
                        Load
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Camera Barcode Scanner Modal */}
      {isCameraModalOpen && (
        <React.Suspense fallback={null}>
          <BarcodeCameraModal
            isOpen={isCameraModalOpen}
            onClose={() => setIsCameraModalOpen(false)}
            onScanSuccess={handleCameraScanSuccess}
          />
        </React.Suspense>
      )}

      {/* Unsaved Changes Confirmation Dialog */}
      {showUnsavedConfirmModal && pendingScannedPatient && (
        <div className={styles.modalBackdrop} onClick={() => setShowUnsavedConfirmModal(false)}>
          <div className={styles.modalContent} style={{ maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={20} /> Unsaved Changes Detected
              </h3>
              <button
                type="button"
                onClick={() => setShowUnsavedConfirmModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5', margin: '0 0 1.25rem 0' }}>
              The registration form currently contains unsaved information. Would you like to discard your unsaved edits and load the patient record{' '}
              <strong style={{ color: 'var(--primary)' }}>{pendingScannedPatient.uhid} ({pendingScannedPatient.firstName} {pendingScannedPatient.lastName})</strong> in locked mode?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary}`}
                onClick={() => {
                  setShowUnsavedConfirmModal(false);
                  setPendingScannedPatient(null);
                }}
              >
                Keep Current Form / Cancel
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                style={{ background: '#EA4335', borderColor: '#d93025' }}
                onClick={() => applyScannedPatient(pendingScannedPatient)}
              >
                Discard & Load Patient
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Dynamic Bill Card Modal */}
      {isBillCardOpen && activeBillPatient && (
        <div className={styles.modalBackdrop} onClick={() => setIsBillCardOpen(false)}>
          <div className={styles.billCardModal} onClick={e => e.stopPropagation()}>
            <div className={styles.billCardHeader}>
              <div>
                <h3 className={styles.billCardTitle}>
                  <Receipt size={22} style={{ color: '#7c3aed' }} /> Patient Bill (Bill Cum Receipt)
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Configure hospital charges and generate A4 printable bill receipt
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBillCardOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                aria-label="Close bill card"
              >
                <X size={20} />
              </button>
            </div>

            {/* Patient Information Summary */}
            <div className={styles.billPatientCard}>
              <div><strong>Patient:</strong> {activeBillPatient.firstName} {activeBillPatient.middleName ? `${activeBillPatient.middleName} ` : ''}{activeBillPatient.lastName}</div>
              <div><strong>UHID:</strong> <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{activeBillPatient.uhid}</span></div>
              <div><strong>Treating Doctor:</strong> {activeBillPatient.hospitalDoctor || 'Dr. NILESH MAHALE'}</div>
              <div><strong>Age / Sex:</strong> {activeBillPatient.age} {activeBillPatient.ageUnit} / {activeBillPatient.sex}</div>
              <div><strong>Mobile:</strong> {activeBillPatient.mobile || '---'}</div>
              <div><strong>City:</strong> {activeBillPatient.city || 'SURAT'}</div>
            </div>

            {/* Notice if Existing Bill exists */}
            {existingPatientBill && (
              <div className={styles.existingBillNotice}>
                <div className={styles.existingBillText}>
                  <strong>Existing Bill on Record:</strong> Invoice No. <strong style={{ color: '#1e40af' }}>{existingPatientBill.invoiceNo}</strong> • Total: ₹{existingPatientBill.totalAmount} • Date: {existingPatientBill.billDate?.substring(0, 10) || 'N/A'}
                </div>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnBill}`}
                  style={{ fontSize: '0.75rem', height: '30px', padding: '0 10px', whiteSpace: 'nowrap' }}
                  onClick={handlePrintExistingBill}
                  title="Print the already saved invoice without re-calculating"
                >
                  <Printer size={14} style={{ marginRight: '4px' }} /> Print Existing Bill
                </button>
              </div>
            )}

            {/* Charge Rows Header */}
            <div className={styles.billSectionHeader}>
              <span className={styles.billSectionTitle}>Charge Details</span>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary}`}
                style={{ fontSize: '0.8rem', height: '30px', padding: '0 10px' }}
                onClick={handleAddChargeRow}
              >
                <Plus size={14} style={{ marginRight: '4px' }} /> + Add More
              </button>
            </div>

            {/* Dynamic Rows Table */}
            <table className={styles.billRowsTable}>
              <thead>
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }}>#</th>
                  <th>Charge Type / Service Details</th>
                  <th style={{ width: '150px', textAlign: 'right' }}>Amount (₹)</th>
                  <th style={{ width: '50px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {billRows.map((row, idx) => (
                  <tr key={row.id}>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--text-muted)' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <select
                          className={styles.select}
                          value={row.isCustom ? '__CUSTOM__' : row.chargeName}
                          onChange={e => handleChargeRowChange(row.id, e.target.value)}
                        >
                          {chargeMaster.map(chg => (
                            <option key={chg.id} value={chg.name}>
                              {chg.name} — ₹{chg.amount}
                            </option>
                          ))}
                          <option value="__CUSTOM__">Other / Custom Charge...</option>
                        </select>
                        {row.isCustom && (
                          <input
                            type="text"
                            className={styles.input}
                            placeholder="Specify charge description..."
                            value={row.chargeName}
                            onChange={e =>
                              setBillRows(prev =>
                                prev.map(r => (r.id === row.id ? { ...r, chargeName: e.target.value } : r))
                              )
                            }
                            style={{ fontSize: '0.85rem', marginTop: '4px' }}
                          />
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className={styles.input}
                        style={{ textAlign: 'right', fontWeight: 600 }}
                        value={row.amount}
                        onChange={e => handleRowAmountChange(row.id, e.target.value)}
                        readOnly={!row.isCustom}
                        title={row.isCustom ? 'Enter amount' : 'Standard rate from Charge Master'}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveChargeRow(row.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '4px' }}
                        title="Remove charge item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Real-time Subtotal, Dynamic Payment Status & Due Box */}
            <div className={styles.billTotalBox}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>
                  Subtotal ({billRows.length} item{billRows.length > 1 ? 's' : ''})
                </span>
                <span className={styles.billTotalBig}>₹{subtotalAmount.toFixed(2)}</span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>
                  Payment Status
                </span>
                <span
                  style={{
                    display: 'inline-block',
                    marginTop: '4px',
                    padding: '3px 12px',
                    borderRadius: '12px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    backgroundColor:
                      paymentStatus === 'Paid'
                        ? 'rgba(16, 185, 129, 0.15)'
                        : paymentStatus === 'Partially Paid'
                          ? 'rgba(245, 158, 11, 0.15)'
                          : 'rgba(239, 68, 68, 0.15)',
                    color:
                      paymentStatus === 'Paid'
                        ? '#059669'
                        : paymentStatus === 'Partially Paid'
                          ? '#d97706'
                          : '#dc2626',
                    border: `1px solid ${paymentStatus === 'Paid'
                        ? '#10b981'
                        : paymentStatus === 'Partially Paid'
                          ? '#f59e0b'
                          : '#ef4444'
                      }`
                  }}
                >
                  {paymentStatus}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>
                  Balance Due
                </span>
                <span
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: dueAmount > 0 ? '#dc2626' : '#059669'
                  }}
                >
                  ₹{dueAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Discount Configuration Card */}
            <div className={styles.billDiscountCard}>
              <div className={styles.billSectionHeader} style={{ marginBottom: '0.5rem' }}>
                <span className={styles.billSectionTitle} style={{ fontSize: '0.88rem' }}>
                  Discount Details (Optional)
                </span>
                {calculatedDiscountAmount > 0 && (
                  <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                    Discount Applied: -₹{calculatedDiscountAmount.toFixed(2)}
                  </span>
                )}
              </div>

              <div className={styles.billDiscountGrid}>
                <div>
                  <label className={styles.label}>Discount Type</label>
                  <select
                    className={styles.select}
                    value={billDiscountType}
                    onChange={e => {
                      setBillDiscountType(e.target.value as 'percentage' | 'fixed');
                      setDiscountError('');
                    }}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className={styles.label}>
                    {billDiscountType === 'percentage' ? 'Discount (%)' : 'Discount Amount (₹)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={billDiscountType === 'percentage' ? 100 : subtotalAmount}
                    step={billDiscountType === 'percentage' ? '0.1' : '1'}
                    className={styles.input}
                    value={billDiscountValue}
                    onChange={e => {
                      setBillDiscountValue(e.target.value);
                      setDiscountError('');
                    }}
                    placeholder={billDiscountType === 'percentage' ? 'e.g. 10' : 'e.g. 100'}
                  />
                </div>

                <div>
                  <label className={styles.label}>Calculated Discount (₹)</label>
                  <input
                    type="text"
                    className={`${styles.input} ${styles.discountAmountDisplay}`}
                    value={`₹${calculatedDiscountAmount.toFixed(2)}`}
                    readOnly
                    tabIndex={-1}
                  />
                </div>
              </div>

              <div className={styles.billDiscountFullRow}>
                <div>
                  <label className={styles.label}>
                    Discount Authorizing Doctor {calculatedDiscountAmount > 0 && <span className={styles.required}>*</span>}
                  </label>
                  <select
                    className={styles.select}
                    value={billDiscountDoctor}
                    onChange={e => {
                      setBillDiscountDoctor(e.target.value);
                      setDiscountError('');
                    }}
                  >
                    {dynamicDoctors.map(doc => (
                      <option key={doc} value={doc}>
                        {doc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.label}>
                    Discount Remark / Reason {calculatedDiscountAmount > 0 && <span className={styles.required}>*</span>}
                  </label>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="e.g. Staff relative, special concession, senior citizen"
                    value={billDiscountRemark}
                    onChange={e => {
                      setBillDiscountRemark(e.target.value);
                      setDiscountError('');
                    }}
                  />
                </div>
              </div>

              {discountError && (
                <div className={styles.discountValidationError} role="alert">
                  ⚠️ {discountError}
                </div>
              )}
            </div>

            {/* Net Payable Highlighted Box */}
            <div className={styles.netPayableBox}>
              <div>
                <span className={styles.netPayableLabel}>Net Amount Payable</span>
                <span style={{ fontSize: '0.8rem', color: '#047857', display: 'block' }}>
                  {calculatedDiscountAmount > 0
                    ? `Subtotal ₹${subtotalAmount.toFixed(2)} minus Discount ₹${calculatedDiscountAmount.toFixed(2)}`
                    : 'No discount applied'}
                </span>
              </div>
              <div className={styles.netPayableVal}>
                ₹{netPayable.toFixed(2)}
              </div>
            </div>

            {/* Payment Details */}
            <div className={styles.billPaymentGrid}>
              <div>
                <label className={styles.label}>Payment Type</label>
                <select
                  className={styles.select}
                  value={billPaymentType}
                  onChange={e => setBillPaymentType(e.target.value)}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI / Online</option>
                  <option value="Card">Debit / Credit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className={styles.label}>Amount Received (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className={styles.input}
                  value={billAmountReceived}
                  onChange={e => setBillAmountReceived(e.target.value)}
                />
              </div>
              <div>
                <label className={styles.label}>Quick Action</label>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary}`}
                  style={{ width: '100%', height: '38px', fontSize: '0.82rem' }}
                  onClick={() => setBillAmountReceived(netPayable)}
                >
                  Paid in Full (₹{netPayable.toFixed(0)})
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className={styles.billModalActions}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary}`}
                onClick={() => setIsBillCardOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnBill}`}
                onClick={handlePrintBillCard}
                disabled={isGeneratingBill}
              >
                <FileText size={16} style={{ marginRight: '6px' }} />
                {isGeneratingBill ? 'Processing Bill...' : 'Print Bill (A4 PDF)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Centered Scrollable Patient Reporting History Popup Card */}
      <PatientReportingHistoryModal
        isOpen={Boolean(reportingHistoryPatient)}
        patient={reportingHistoryPatient}
        onClose={() => setReportingHistoryPatient(null)}
      />

      {/* Global Fixed Bottom Action Bar */}
      <GlobalBottomActionBar
        onSave={!isLocked ? () => handleSubmit() : undefined}
        saveLabel={isSubmitting ? 'Saving...' : isEditMode ? 'Update Patient' : 'Register / Save Patient'}
        isSaving={isSubmitting}
        saveDisabled={isLocked}
        onEdit={isLocked ? handleUnlockForEdit : undefined}
        editLabel="Edit Record"
        onPrint={loadedSavedPatient ? handlePrintBillCard : undefined}
        printLabel="Print Bill Card"
        onCancel={!isLocked ? (isEditMode ? handleCancelEdit : handleResetForm) : undefined}
        cancelLabel={isEditMode ? 'Cancel Edit' : 'Clear Form'}
        extraActions={
          isLocked ? (
            <>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnBill}`}
                onClick={handleBillButtonClick}
                disabled={isGeneratingBill}
              >
                <Receipt size={15} />
                <span>Bill</span>
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrintSticker}`}
                onClick={handlePrintSticker}
                disabled={isPrintingSticker}
              >
                <Printer size={15} />
                <span>Sticker</span>
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary}`}
                onClick={() => loadedSavedPatient && setReportingHistoryPatient(loadedSavedPatient)}
              >
                <History size={15} />
                <span>Reporting History</span>
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary}`}
                onClick={() =>
                  navigate(
                    formData.uhid
                      ? `/patient-past-info?id=${encodeURIComponent(formData.uhid)}`
                      : '/patient-past-info'
                  )
                }
              >
                <ExternalLink size={15} />
                <span>Past Timeline</span>
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnNewRegistration}`}
                onClick={handleSwitchToCreateMode}
              >
                <Plus size={15} />
                <span>New Registration</span>
              </button>
            </>
          ) : isEditMode ? (
            <>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnBill}`}
                onClick={handleBillButtonClick}
                disabled={isGeneratingBill}
              >
                <Receipt size={15} />
                <span>Bill</span>
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrintSticker}`}
                onClick={handlePrintSticker}
                disabled={isPrintingSticker}
              >
                <Printer size={15} />
                <span>Sticker</span>
              </button>
              {loadedSavedPatient && (
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary}`}
                  onClick={() => setReportingHistoryPatient(loadedSavedPatient)}
                >
                  <History size={15} />
                  <span>Reporting History</span>
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={() => navigate('/all-patient-history')}
            >
              <Users size={15} />
              <span>All Patient History ({lookupPatients.length})</span>
            </button>
          )
        }
        statusMessage={
          formData.uhid
            ? `UHID: ${formData.uhid} | ${formData.firstName} ${formData.lastName}`
            : `Today's Registrations (IST): ${todaysPatients.length}`
        }
      />
    </div>
  );
};

export default PatientRegistration;
