import React, { Suspense, lazy, useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import PrintPreviewModal from './components/common/PrintPreviewModal/PrintPreviewModal';
import { authApi } from './api/authApi';
import {
  Menu,
  X,
  LogOut,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  UserPlus,
  History,
  CreditCard,
  BedDouble,
  DoorOpen,
  HeartPulse,
  BadgeDollarSign,
  FileSpreadsheet,
  Layers,
  Receipt,
  FileText,
  Wallet,
  Calculator,
  Stethoscope,
  Microscope,
  Hospital,
  FolderPlus,
  Pill,
  FileSignature,
  Bed,
  MessageSquareCheck,
  Boxes,
  Building,
  Clock,
  ListPlus,
  ClipboardList,
  Users,
  Building2,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  UserCog,
  BarChart3,
  FileCode,
  LayoutTemplate,
  LayoutDashboard,
  Award,
  FileX,
  FileCheck2,
  Scale,
  FileBadge,
  Contact,
  Radio,
  Download,
  CalendarClock,
  FlaskConical,
  Lock
} from 'lucide-react';
import mixuEmblem from './assets/mixu-emblem.png';
import mixuLogoClean from './assets/mixu-logo-clean.png';
import { HOSPITAL_CONFIG } from './config/hospitalConfig';

const MARKETING_LANDING_URL =
  import.meta.env.VITE_MARKETING_URL || `${import.meta.env.BASE_URL}marketing/index.html`;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const InstallAppSidebarButton: React.FC<{ isCollapsed: boolean }> = ({ isCollapsed }) => {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches;
  });

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled || !installPrompt) return null;

  const handleInstallClick = async () => {
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } catch {
      // Ignore if prompt dismissed or unsupported
    }
  };

  return (
    <button
      type="button"
      onClick={handleInstallClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: isCollapsed ? 'center' : 'flex-start',
        gap: '8px',
        width: '100%',
        padding: isCollapsed ? '10px 0' : '10px 14px',
        backgroundColor: 'rgba(15, 118, 110, 0.1)',
        color: '#0f766e',
        border: '1px solid rgba(15, 118, 110, 0.25)',
        borderRadius: '6px',
        fontWeight: 600,
        fontSize: '13px',
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      title="Install Mixu Hospital as a desktop application"
      aria-label="Install Mixu Hospital desktop app"
    >
      <Download size={16} aria-hidden="true" />
      {!isCollapsed && <span>Install App</span>}
    </button>
  );
};

// Lazy load the components
const Login = lazy(() => import('./components/Login/Login'));
const PatientRegistration = lazy(() => import('./components/PatientRegistration/PatientRegistration'));
const AllPatientHistory = lazy(() => import('./components/AllPatientHistory/AllPatientHistory'));
const PatientRegistrationList = lazy(() => import('./components/PatientRegistrationList/PatientRegistrationList'));
const BillPreview = lazy(() => import('./components/BillPreview/BillPreview'));
const PatientPastInfo = lazy(() => import('./components/PatientPastInfo/PatientPastInfo'));

const PartPayment = lazy(() => import('./components/PartPayment/PartPayment'));
const RoomCharges = lazy(() => import('./components/RoomCharges/RoomCharges'));
const RoomStatus = lazy(() => import('./components/RoomStatus/RoomStatus'));
const OtEntry = lazy(() => import('./components/OtEntry/OtEntry'));
const OperationCharges = lazy(() => import('./components/OperationCharges/OperationCharges'));
const IndoorSummaryChart = lazy(() => import('./components/IndoorSummaryChart/IndoorSummaryChart'));
const InvestigationOrdered = lazy(() => import('./components/InvestigationOrdered/InvestigationOrdered'));
const IndoorRegister = lazy(() => import('./components/IndoorRegister/IndoorRegister'));
const IndoorOption = lazy(() => import('./components/IndoorOption/IndoorOption'));
const InpatientReceipt = lazy(() => import('./components/InpatientReceipt/InpatientReceipt'));
const InpatientBill = lazy(() => import('./components/InpatientBill/InpatientBill'));
const DischargeCard = lazy(() => import('./components/DischargeCard/DischargeCard'));
const DepositEntry = lazy(() => import('./components/DepositEntry/DepositEntry'));
const Billing = lazy(() => import('./components/Billing/Billing'));
const DrVisitProcedure = lazy(() => import('./components/DrVisitProcedure/DrVisitProcedure'));
const ContactList = lazy(() => import('./components/ContactList/ContactList'));
const IntercommDisplay = lazy(() => import('./components/IntercommDisplay/IntercommDisplay'));
const PatientHistory = lazy(() => import('./components/PatientHistory/PatientHistory'));
const MedicineMaster = lazy(() => import('./components/MedicineMaster/MedicineMaster'));
const StandardPrescriptionMaster = lazy(() => import('./components/StandardPrescriptionMaster/StandardPrescriptionMaster'));
const AdviceMaster = lazy(() => import('./components/AdviceMaster/AdviceMaster'));
const BedMaster = lazy(() => import('./components/BedMaster/BedMaster'));
const OperationGroupMaster = lazy(() => import('./components/OperationGroupMaster/OperationGroupMaster'));
const RoomTypeMaster = lazy(() => import('./components/RoomTypeMaster/RoomTypeMaster'));
const VisitingTypeMaster = lazy(() => import('./components/VisitingTypeMaster/VisitingTypeMaster'));
const VisitProcedureHeaderMaster = lazy(() => import('./components/VisitProcedureHeaderMaster/VisitProcedureHeaderMaster'));
const OPDPatientCategory = lazy(() => import('./components/OPDPatientCategory/OPDPatientCategory'));
const OPDChargesMaster = lazy(() => import('./components/OPDChargesMaster/OPDChargesMaster'));
const DepartmentMaster = lazy(() => import('./components/DepartmentMaster/DepartmentMaster'));
const DoctorMaster = lazy(() => import('./components/DoctorMaster/DoctorMaster'));
const InsuranceCompanyMaster = lazy(() => import('./components/InsuranceCompanyMaster/InsuranceCompanyMaster'));
const OPDChargesProfile = lazy(() => import('./components/OPDChargesProfile/OPDChargesProfile'));
const EchoReport = lazy(() => import('./components/EchoReport/EchoReport'));
const ShortFormMaster = lazy(() => import('./components/ShortFormMaster/ShortFormMaster'));
const ReportTemplate = lazy(() => import('./components/ReportTemplate/ReportTemplate'));
const TodayReportDashboard = lazy(() => import('./components/TodayReportDashboard/TodayReportDashboard'));
const DeathCertificate = lazy(() => import('./components/DeathCertificate/DeathCertificate'));
const MedicalCertificate = lazy(() => import('./components/MedicalCertificate/MedicalCertificate'));
const MlcCertificate = lazy(() => import('./components/MlcCertificate/MlcCertificate'));
const CertificateTemplate = lazy(() => import('./components/CertificateTemplate/CertificateTemplate'));
const AccountsDashboard = lazy(() => import('./components/Accounts/AccountsDashboard'));
const RolesPermissions = lazy(() => import('./components/Roles/RolesPermissions'));
const UserManagement = lazy(() => import('./components/Users/UserManagement'));
const DemoRequestAdmin = lazy(() => import('./components/Admin/DemoRequestAdmin'));
const HospitalDashboard = lazy(() => import('./components/Enterprise/HospitalDashboard'));
const DoctorDashboard = lazy(() => import('./components/Enterprise/DoctorDashboard'));
const AppointmentsQueue = lazy(() => import('./components/Enterprise/AppointmentsQueue'));
const ClinicalOperationsHub = lazy(() => import('./components/Enterprise/ClinicalOperationsHub'));
const OperationsCenterHub = lazy(() => import('./components/Enterprise/OperationsCenterHub'));
const PharmacyDispensing = lazy(() => import('./components/Enterprise/PharmacyDispensing'));
const LabQueue = lazy(() => import('./components/Enterprise/LabQueue'));
const NursingStation = lazy(() => import('./components/Enterprise/NursingStation'));
const AuditLogViewer = lazy(() => import('./components/Enterprise/AuditLogViewer'));
const FinanceOperations = lazy(() => import('./components/Enterprise/FinanceOperations'));
const SystemHealthBackup = lazy(() => import('./components/Enterprise/SystemHealthBackup'));
const EnterpriseP3Hub = lazy(() => import('./components/Enterprise/EnterpriseP3Hub'));

// Configuration interface for recursive navigation items supporting arbitrary nesting levels
interface NavItemConfig {
  id: string;
  pageId?: string;
  title: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; style?: React.CSSProperties; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  to?: string;
  children?: NavItemConfig[];
}

interface NavSection {
  id: string;
  title: string;
  badge?: string;
  items: NavItemConfig[];
}

// 1. Working Modules: Core active hospital workflows
const WORKING_NAV_ITEMS: NavItemConfig[] = [
  { id: 'hospital-dashboard', pageId: 'hospital_dashboard', title: 'Hospital Dashboard', icon: LayoutDashboard, to: '/hospital-dashboard' },
  { id: 'doctor-dashboard', pageId: 'doctor_dashboard', title: 'Doctor Workbench', icon: Stethoscope, to: '/doctor-dashboard' },
  { id: 'appointments', pageId: 'appointments', title: 'Appointments & Queue', icon: CalendarClock, to: '/appointments' },
  { id: 'patient-registration', pageId: 'patient_registration', title: 'Patient Registration', icon: UserPlus, to: '/patient-registration' },
  { id: 'all-patient-history', pageId: 'all_patient_history', title: 'All Patient History', icon: Users, to: '/all-patient-history' },
  { id: 'patient-history', pageId: 'patient_history', title: 'Patient History', icon: History, to: '/patient-history' },
  { id: 'nursing-station', pageId: 'nursing_station', title: 'Nursing Station', icon: HeartPulse, to: '/nursing-station' },
  { id: 'pharmacy-dispensing', pageId: 'pharmacy_dispensing', title: 'Pharmacy Dispensing', icon: Pill, to: '/pharmacy-dispensing' },
  { id: 'lab-queue', pageId: 'lab_queue', title: 'Lab Queue & Verify', icon: FlaskConical, to: '/lab-queue' },
  { id: 'doctor-master', pageId: 'doctor_master', title: 'Doctor Master', icon: UserCheck, to: '/doctor-master' },
  { id: 'medicine-master', pageId: 'medicine_master', title: 'Medicine Master', icon: Pill, to: '/medicine-master' },
  { id: 'report-template', pageId: 'report_template', title: 'Report Template', icon: LayoutTemplate, to: '/report-template' },
  { id: 'echo-report', pageId: 'echo_report', title: 'Echo Report', icon: HeartPulse, to: '/echo-report' }
];

// 2. Other Modules: Remaining modules organized in natural hospital workflow order
const OTHER_NAV_ITEMS: NavItemConfig[] = [
  // Clinical Care & Inpatient Operations
  { id: 'patient-past-info', pageId: 'patient_past_info', title: 'Patient Past Info', icon: History, to: '/patient-past-info' },
  { id: 'dr-visit-procedure', pageId: 'dr_visit_procedure', title: 'Dr. Visit & Procedure', icon: Stethoscope, to: '/dr-visit-procedure' },
  { id: 'investigation-ordered', pageId: 'investigation_ordered', title: 'Investigation Ordered', icon: Microscope, to: '/investigation-ordered' },
  { id: 'indoor-register', pageId: 'indoor_register', title: 'Indoor Register', icon: Hospital, to: '/indoor-register' },
  { id: 'room-status', pageId: 'room_status', title: 'Room Status', icon: DoorOpen, to: '/room-status' },
  { id: 'room-charges', pageId: 'room_charges', title: 'Room Charges', icon: BedDouble, to: '/room-charges' },
  { id: 'ot-entry', pageId: 'ot_entry', title: 'OT Entry', icon: HeartPulse, to: '/ot-entry' },
  { id: 'operation-charges', pageId: 'operation_charges', title: 'Operation Charges', icon: BadgeDollarSign, to: '/operation-charges' },
  { id: 'indoor-summary', pageId: 'indoor_summary', title: 'Indoor Summary', icon: FileSpreadsheet, to: '/indoor-summary' },
  { id: 'indoor-option', pageId: 'indoor_option', title: 'Indoor Option', icon: Layers, to: '/indoor-option' },
  { id: 'discharge-card', pageId: 'discharge_card', title: 'Discharge Card', icon: LogOut, to: '/discharge-card' },

  // Billing & Finance
  { id: 'accounts', pageId: 'accounts', title: 'Accounts & Finance', icon: BarChart3, to: '/accounts' },
  { id: 'finance-operations', pageId: 'finance_operations', title: 'Finance Ops & Claims', icon: BadgeDollarSign, to: '/finance-operations' },
  { id: 'billing', pageId: 'billing', title: 'Billing', icon: Calculator, to: '/billing' },
  { id: 'inpatient-bill', pageId: 'inpatient_bill', title: 'Inpatient Bill', icon: FileText, to: '/inpatient-bill' },
  { id: 'inpatient-receipt', pageId: 'inpatient_receipt', title: 'Inpatient Receipt', icon: Receipt, to: '/inpatient-receipt' },
  { id: 'part-payment', pageId: 'part_payment', title: 'Part Payment', icon: CreditCard, to: '/part-payment' },
  { id: 'deposit-entry', pageId: 'deposit_entry', title: 'Deposit Entry', icon: Wallet, to: '/deposit-entry' },

  // Master with Leaf Items + 2 Nested Groups (IPD Master & OPD Master)
  {
    id: 'master',
    title: 'Master',
    icon: FolderPlus,
    children: [
      { id: 'standard-prescription-master', pageId: 'standard_prescription_master', title: 'Standard Prescription Master', icon: FileSignature, to: '/standard-prescription-master' },
      { id: 'clinical-notes-template', pageId: 'clinical_notes_template', title: 'Clinical Notes (Template)', icon: History, to: '/clinical-notes-template' },
      {
        id: 'ipd-master',
        title: 'IPD Master',
        icon: Bed,
        children: [
          { id: 'advice-master', pageId: 'advice_master', title: 'Advice Master', icon: MessageSquareCheck, to: '/advice-master' },
          { id: 'bed-master', pageId: 'bed_master', title: 'Bed Master', icon: Bed, to: '/bed-master' },
          { id: 'operation-group-master', pageId: 'operation_group_master', title: 'Operation Group Master', icon: Boxes, to: '/operation-group-master' },
          { id: 'room-type-master', pageId: 'room_type_master', title: 'Room Type Master', icon: Building, to: '/room-type-master' },
          { id: 'visiting-type-master', pageId: 'visiting_type_master', title: 'Visiting Type Master', icon: Clock, to: '/visiting-type-master' },
          { id: 'visit-procedure-header-master', pageId: 'visit_procedure_header_master', title: 'Visit Procedure Header Master', icon: ListPlus, to: '/visit-procedure-header-master' },
        ]
      },
      {
        id: 'opd-master',
        title: 'OPD Master',
        icon: ClipboardList,
        children: [
          { id: 'opd-patient-category', pageId: 'opd_patient_category', title: 'OPD Patient Category', icon: Users, to: '/opd-patient-category' },
          { id: 'opd-charges-master', pageId: 'opd_charges_master', title: 'OPD Charges Master', icon: BadgeDollarSign, to: '/opd-charges-master' },
          { id: 'department-master', pageId: 'department_master', title: 'Department Master', icon: Building2, to: '/department-master' },
          { id: 'insurance-company-master', pageId: 'insurance_company_master', title: 'Insurance Company Master', icon: ShieldCheck, to: '/insurance-company-master' },
          { id: 'opd-charges-profile', pageId: 'opd_charges_profile', title: 'OPD Charges Profile', icon: UserCog, to: '/opd-charges-profile' },
        ]
      }
    ]
  },

  // Diagnostics Report
  {
    id: 'diagnostics-report',
    title: 'Diagnostics Report',
    icon: BarChart3,
    children: [
      { id: 'short-form-master', pageId: 'short_form_master', title: 'Short Form Master', icon: FileCode, to: '/short-form-master' },
      { id: 'today-report-dashboard', pageId: 'dashboard', title: 'Today Report Dashboard', icon: LayoutDashboard, to: '/today-report-dashboard' },
    ]
  },

  // Certificate
  {
    id: 'certificate',
    title: 'Certificate',
    icon: Award,
    children: [
      { id: 'death-certificate', pageId: 'death_certificate', title: 'Death Certificate', icon: FileX, to: '/death-certificate' },
      { id: 'medical-certificate', pageId: 'medical_certificate', title: 'Medical Certificate', icon: FileCheck2, to: '/medical-certificate' },
      { id: 'mlc-certificate', pageId: 'mlc_certificate', title: 'MLC Certificate', icon: Scale, to: '/mlc-certificate' },
      { id: 'certificate-template', pageId: 'certificate_template', title: 'Certificate Template', icon: FileBadge, to: '/certificate-template' },
    ]
  },

  // Utility
  {
    id: 'utility',
    title: 'Utility',
    icon: Contact,
    children: [
      { id: 'contact-list', pageId: 'contact_list', title: 'Contact List', icon: Contact, to: '/contact-list' },
      { id: 'intercomm-display', pageId: 'intercomm_display', title: 'Intercomm Display', icon: Radio, to: '/intercomm-display' },
    ]
  },

  // Administration & Security (RBAC)
  {
    id: 'administration',
    title: 'Administration',
    icon: ShieldCheck,
    children: [
      { id: 'roles-permissions', pageId: 'roles_permissions', title: 'Roles & Permissions', icon: ShieldCheck, to: '/roles' },
      { id: 'user-management', pageId: 'user_management', title: 'User Management', icon: Users, to: '/users' },
      { id: 'demo-requests', pageId: 'demo_requests', title: 'Demo Leads & Approvals', icon: UserCheck, to: '/demo-requests' },
      { id: 'audit-logs', pageId: 'audit_logs', title: 'Security Audit Logs', icon: ShieldAlert, to: '/audit-logs' },
      { id: 'system-health', pageId: 'system_health', title: 'System Health & Backup', icon: Layers, to: '/system-health' },
      { id: 'enterprise-p3', pageId: 'enterprise_p3', title: 'Enterprise P3 (Branch/FHIR)', icon: Building2, to: '/enterprise-p3' },
    ]
  }
];

function filterNavItemsByPermission(items: NavItemConfig[]): NavItemConfig[] {
  const result: NavItemConfig[] = [];
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      const filteredChildren = filterNavItemsByPermission(item.children);
      if (filteredChildren.length > 0) {
        result.push({ ...item, children: filteredChildren });
      }
    } else if (!item.pageId || authApi.hasPermission(item.pageId, 'access')) {
      result.push(item);
    }
  }
  return result;
}

const ProtectedRoute: React.FC<{ pageId: string; children: React.ReactElement }> = ({ pageId, children }) => {
  const navigate = useNavigate();
  if (!authApi.hasPermission(pageId, 'access')) {
    const landing = authApi.getLandingRouteForSession();
    const roleName = authApi.getStoredSession()?.role?.name || authApi.getStoredSession()?.user?.role_id || 'Staff';
    return (
      <div style={{ maxWidth: '520px', margin: '80px auto', padding: '32px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: '#fef2f2', color: '#dc2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
          <Lock size={24} />
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: '20px', color: '#0f172a' }}>Access Restricted</h2>
        <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#64748b', lineHeight: 1.5 }}>
          Your current role (<strong>{roleName}</strong>) does not have permission to open this module (<code>{pageId}</code>).
        </p>
        <button
          type="button"
          onClick={() => navigate(landing, { replace: true })}
          style={{ background: '#0f766e', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 18px', fontWeight: 600, cursor: 'pointer' }}
        >
          Go to My Workspace
        </button>
      </div>
    );
  }
  return children;
};

// Structured Navigation Sections for UI rendering
const NAVIGATION_SECTIONS: NavSection[] = [
  {
    id: 'working-modules',
    title: 'Working Modules',
    badge: '6 Active',
    items: WORKING_NAV_ITEMS
  },
  {
    id: 'other-modules',
    title: 'Other Modules',
    items: OTHER_NAV_ITEMS
  }
];

// Unified navigation tree export for path checking, auto-expanding parent groups, and backward compatibility
export const NAVIGATION_TREE: NavItemConfig[] = [...WORKING_NAV_ITEMS, ...OTHER_NAV_ITEMS];

// Helper: Recursively test if item or any of its descendants matches the current path
const isNavItemActive = (item: NavItemConfig, currentPath: string): boolean => {
  if (item.to && item.to === currentPath) return true;
  if (item.children && item.children.length > 0) {
    return item.children.some(child => isNavItemActive(child, currentPath));
  }
  return false;
};

// Helper: Collect all ancestor group IDs for the active route to auto-expand them
const getActiveGroupIds = (items: NavItemConfig[], currentPath: string): string[] => {
  const activeIds: string[] = [];
  const traverse = (item: NavItemConfig): boolean => {
    let childActive = false;
    if (item.children && item.children.length > 0) {
      for (const child of item.children) {
        if (traverse(child)) {
          childActive = true;
        }
      }
    }
    if (item.to === currentPath || childActive) {
      if (item.children && item.children.length > 0) {
        activeIds.push(item.id);
      }
      return true;
    }
    return false;
  };
  items.forEach(traverse);
  return activeIds;
};

// Recursive Nav Item Component handling both Leaf NavLinks and Collapsible/Flyout Groups at any depth
interface RecursiveNavItemProps {
  item: NavItemConfig;
  nestedLevel?: number;
  isCollapsed: boolean;
  isInFlyout?: boolean;
  openGroupIds: Set<string>;
  hoveredRootGroupId: string | null;
  onToggleGroup: (groupId: string) => void;
  onRootGroupMouseEnter?: (item: NavItemConfig, e: React.MouseEvent<HTMLDivElement>) => void;
  onRootGroupMouseLeave?: () => void;
  onCloseMobile: () => void;
  onHoverTooltip?: (e: React.MouseEvent, label: string) => void;
  onLeaveTooltip?: () => void;
}

const RecursiveNavItem: React.FC<RecursiveNavItemProps> = ({
  item,
  nestedLevel = 0,
  isCollapsed,
  isInFlyout = false,
  openGroupIds,
  hoveredRootGroupId,
  onToggleGroup,
  onRootGroupMouseEnter,
  onRootGroupMouseLeave,
  onCloseMobile,
  onHoverTooltip,
  onLeaveTooltip
}) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const isLeaf = !item.children || item.children.length === 0;
  const hasChildren = !isLeaf;
  const Icon = item.icon;

  const isChildActive = isNavItemActive(item, currentPath);
  const isFlyoutOpen = nestedLevel === 0 && isCollapsed && (hoveredRootGroupId === item.id || (openGroupIds.has(item.id) && !hoveredRootGroupId));
  const isOpen = hasChildren && (isInFlyout || nestedLevel > 0 || !isCollapsed) ? openGroupIds.has(item.id) : false;

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const flyoutRef = useRef<HTMLDivElement | null>(null);
  const [flyoutStyle, setFlyoutStyle] = useState<{ top: number; maxHeight?: number }>({
    top: 0
  });

  // Calculate flyout top position aligned with parent button, clamping to viewport bottom if necessary
  useLayoutEffect(() => {
    if (!isCollapsed || nestedLevel !== 0 || !isFlyoutOpen) return;

    const updatePosition = () => {
      if (!buttonRef.current) return;
      const btnRect = buttonRef.current.getBoundingClientRect();
      const parentTop = btnRect.top;
      const viewportHeight = window.innerHeight;
      const margin = 12;

      const flyoutEl = flyoutRef.current;
      const flyoutHeight = flyoutEl ? flyoutEl.offsetHeight : 180;

      // Default: Top edge of submenu aligns directly with top edge of parent button
      let targetTop = parentTop;

      // Viewport bottom boundary: Adjust upward only as much as needed to avoid clipping
      if (targetTop + flyoutHeight + margin > viewportHeight) {
        targetTop = Math.max(margin, viewportHeight - flyoutHeight - margin);
      }

      const availableMaxHeight = Math.max(160, viewportHeight - (2 * margin));

      setFlyoutStyle({
        top: targetTop,
        maxHeight: availableMaxHeight
      });
    };

    updatePosition();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isCollapsed, nestedLevel, isFlyoutOpen, openGroupIds]);

  // Leaf Item Rendering
  if (isLeaf && item.to) {
    if (isCollapsed && nestedLevel === 0 && !isInFlyout) {
      // Collapsed root leaf
      return (
        <NavLink
          to={item.to}
          onClick={onCloseMobile}
          onMouseEnter={(e) => onHoverTooltip && onHoverTooltip(e, item.title)}
          onMouseLeave={() => onLeaveTooltip && onLeaveTooltip()}
          title={item.title}
          style={({ isActive }) => ({
            padding: '9px 0',
            borderRadius: '6px',
            backgroundColor: isActive ? 'var(--primary-soft)' : 'transparent',
            color: isActive ? 'var(--primary)' : 'var(--text-muted)',
            textDecoration: 'none',
            fontWeight: isActive ? 600 : 500,
            fontSize: '13.5px',
            fontFamily: 'Inter, sans-serif',
            transition: 'all 0.15s ease-in-out',
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '38px',
            borderRight: isActive ? '3px solid var(--primary)' : 'none',
            position: 'relative'
          })}
        >
          {({ isActive }) => (
            <Icon
              size={18}
              strokeWidth={isActive ? 2.2 : 1.75}
              style={{
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                flexShrink: 0
              }}
              aria-hidden="true"
            />
          )}
        </NavLink>
      );
    }

    if (isInFlyout) {
      // Leaf item inside floating flyout panel
      return (
        <NavLink
          to={item.to}
          onClick={onCloseMobile}
          style={({ isActive }) => ({
            padding: '7px 10px',
            borderRadius: '6px',
            backgroundColor: isActive ? 'var(--primary-soft)' : 'transparent',
            color: isActive ? 'var(--primary)' : 'var(--text-muted)',
            textDecoration: 'none',
            fontWeight: isActive ? 600 : 500,
            fontSize: '12.5px',
            fontFamily: 'Inter, sans-serif',
            transition: 'all 0.15s ease-in-out',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent'
          })}
          title={item.title}
        >
          {({ isActive }) => (
            <>
              <Icon
                size={16}
                strokeWidth={isActive ? 2.2 : 1.75}
                style={{
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  flexShrink: 0
                }}
                aria-hidden="true"
              />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</span>
            </>
          )}
        </NavLink>
      );
    }

    // Leaf item in expanded sidebar / mobile drawer
    const paddingLeft = nestedLevel === 0 ? '12px' : nestedLevel === 1 ? '24px' : '36px';
    const fontSize = nestedLevel === 0 ? '13.5px' : nestedLevel === 1 ? '13px' : '12px';

    return (
      <NavLink
        to={item.to}
        onClick={onCloseMobile}
        style={({ isActive }) => ({
          padding: `8px 12px 8px ${paddingLeft}`,
          borderRadius: '6px',
          backgroundColor: isActive ? 'var(--primary-soft)' : 'transparent',
          color: isActive ? 'var(--primary)' : 'var(--text-muted)',
          textDecoration: 'none',
          fontWeight: isActive ? 600 : 500,
          fontSize,
          fontFamily: 'Inter, sans-serif',
          transition: 'all 0.15s ease-in-out',
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
          minHeight: '38px',
          borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
          position: 'relative'
        })}
      >
        {({ isActive }) => (
          <>
            <Icon
              size={18}
              strokeWidth={isActive ? 2.2 : 1.75}
              style={{
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                flexShrink: 0
              }}
              aria-hidden="true"
            />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</span>
          </>
        )}
      </NavLink>
    );
  }

  // Group Item with Children
  if (nestedLevel === 0 && isCollapsed && !isInFlyout) {
    // Root group in Collapsed Mode: Hover triggers floating flyout
    return (
      <div
        className="navGroupWrapper"
        onMouseEnter={(e) => onRootGroupMouseEnter && onRootGroupMouseEnter(item, e)}
        onMouseLeave={() => onRootGroupMouseLeave && onRootGroupMouseLeave()}
        style={{
          marginTop: '6px',
          paddingTop: '6px',
          position: 'relative'
        }}
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={() => onToggleGroup(item.id)}
          aria-expanded={isFlyoutOpen}
          aria-label={`${item.title} menu`}
          style={{
            width: '100%',
            textAlign: 'left',
            padding: '9px 0',
            backgroundColor: isFlyoutOpen || isChildActive ? 'rgba(66, 133, 244, 0.08)' : 'transparent',
            border: 'none',
            borderRadius: '6px',
            color: isFlyoutOpen || isChildActive ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '38px',
            transition: 'all 0.15s ease-in-out',
            fontFamily: 'Inter, sans-serif',
            position: 'relative',
            borderRight: isChildActive ? '3px solid var(--primary)' : 'none'
          }}
        >
          <Icon
            size={18}
            strokeWidth={isChildActive ? 2.1 : 1.8}
            style={{
              color: isChildActive || isFlyoutOpen ? 'var(--primary)' : 'var(--text-muted)',
              flexShrink: 0
            }}
            aria-hidden="true"
          />
          {isChildActive && (
            <span
              style={{
                position: 'absolute',
                top: '6px',
                right: '6px',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary)'
              }}
            />
          )}
        </button>

        {/* Collapsed Mode Flyout Panel */}
        {isFlyoutOpen && (
          <div
            ref={flyoutRef}
            className="sidebarFlyout"
            style={{
              top: `${flyoutStyle.top}px`,
              maxHeight: flyoutStyle.maxHeight ? `${flyoutStyle.maxHeight}px` : 'calc(100vh - 24px)'
            }}
            role="region"
            aria-label={`${item.title} submenu`}
            onMouseEnter={(e) => {
              if (onRootGroupMouseEnter) {
                onRootGroupMouseEnter(item, e);
              }
            }}
            onMouseLeave={() => onRootGroupMouseLeave && onRootGroupMouseLeave()}
          >
            {/* Parent Section Title at the top */}
            <div className="flyoutHeader">
              <Icon size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.title}
              </span>
            </div>

            {/* Clean vertical list of child items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {item.children?.map(child => (
                <RecursiveNavItem
                  key={child.id}
                  item={child}
                  nestedLevel={1}
                  isCollapsed={false}
                  isInFlyout={true}
                  openGroupIds={openGroupIds}
                  hoveredRootGroupId={hoveredRootGroupId}
                  onToggleGroup={onToggleGroup}
                  onCloseMobile={onCloseMobile}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Nested group inside floating flyout
  if (isInFlyout) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '2px' }}>
        <button
          type="button"
          onClick={() => onToggleGroup(item.id)}
          aria-expanded={isOpen}
          aria-label={`${item.title} submenu`}
          style={{
            width: '100%',
            textAlign: 'left',
            padding: '7px 10px',
            backgroundColor: isOpen || isChildActive ? 'rgba(66, 133, 244, 0.08)' : 'transparent',
            border: 'none',
            borderRadius: '6px',
            color: isOpen || isChildActive ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 600,
            fontSize: '12.5px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transition: 'all 0.15s ease-in-out',
            fontFamily: 'Inter, sans-serif',
            borderLeft: isChildActive ? '3px solid var(--primary)' : '3px solid transparent'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <Icon
              size={16}
              strokeWidth={isChildActive || isOpen ? 2.1 : 1.8}
              style={{
                color: isChildActive || isOpen ? 'var(--primary)' : 'var(--text-muted)',
                flexShrink: 0
              }}
              aria-hidden="true"
            />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.title}
            </span>
          </span>
          <ChevronRight
            size={15}
            style={{
              transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
              color: isOpen || isChildActive ? 'var(--primary)' : 'var(--text-muted)',
              flexShrink: 0
            }}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              marginTop: '2px',
              marginLeft: '12px',
              paddingLeft: '6px',
              borderLeft: '2px solid rgba(66, 133, 244, 0.25)'
            }}
          >
            {item.children?.map(child => (
              <RecursiveNavItem
                key={child.id}
                item={child}
                nestedLevel={nestedLevel + 1}
                isCollapsed={false}
                isInFlyout={true}
                openGroupIds={openGroupIds}
                hoveredRootGroupId={hoveredRootGroupId}
                onToggleGroup={onToggleGroup}
                onCloseMobile={onCloseMobile}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Expanded sidebar or mobile drawer: Accordion parent and nested groups
  const paddingLeft = nestedLevel === 0 ? '12px' : nestedLevel === 1 ? '24px' : '36px';
  const fontSize = nestedLevel === 0 ? '13.5px' : nestedLevel === 1 ? '13px' : '12px';

  return (
    <div
      className="navGroupWrapper"
      style={{
        marginTop: nestedLevel === 0 ? '6px' : '2px',
        paddingTop: nestedLevel === 0 ? '6px' : '0',
        position: 'relative'
      }}
    >
      <button
        type="button"
        onClick={() => onToggleGroup(item.id)}
        aria-expanded={isOpen}
        aria-label={`${item.title} submenu`}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: `8px 12px 8px ${paddingLeft}`,
          backgroundColor: isOpen || isChildActive ? 'rgba(66, 133, 244, 0.08)' : 'transparent',
          border: 'none',
          borderRadius: '6px',
          color: isOpen || isChildActive ? 'var(--primary)' : 'var(--text-muted)',
          fontWeight: 600,
          fontSize,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '38px',
          transition: 'all 0.15s ease-in-out',
          fontFamily: 'Inter, sans-serif',
          position: 'relative',
          borderLeft: isChildActive ? '3px solid var(--primary)' : '3px solid transparent'
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
          <Icon
            size={18}
            strokeWidth={isChildActive ? 2.1 : 1.8}
            style={{
              color: isChildActive || isOpen ? 'var(--primary)' : 'var(--text-muted)',
              flexShrink: 0
            }}
            aria-hidden="true"
          />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.title}
          </span>
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isChildActive && <span className="navGroupActiveDot" aria-label="Active indicator" />}
          {nestedLevel === 0 ? (
            <ChevronDown
              size={16}
              style={{
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                color: isOpen || isChildActive ? 'var(--primary)' : 'var(--text-muted)',
                flexShrink: 0
              }}
              aria-hidden="true"
            />
          ) : (
            <ChevronRight
              size={15}
              style={{
                transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                color: isOpen || isChildActive ? 'var(--primary)' : 'var(--text-muted)',
                flexShrink: 0
              }}
              aria-hidden="true"
            />
          )}
        </div>
      </button>

      {isOpen && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            marginTop: '3px',
            borderLeft: nestedLevel > 0 ? '2px solid rgba(66, 133, 244, 0.2)' : 'none',
            marginLeft: nestedLevel > 0 ? '24px' : '0',
            paddingLeft: nestedLevel > 0 ? '4px' : '0'
          }}
        >
          {item.children?.map(child => (
            <RecursiveNavItem
              key={child.id}
              item={child}
              nestedLevel={nestedLevel + 1}
              isCollapsed={false}
              isInFlyout={false}
              openGroupIds={openGroupIds}
              hoveredRootGroupId={hoveredRootGroupId}
              onToggleGroup={onToggleGroup}
              onCloseMobile={onCloseMobile}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Navigation Bar Component with Collapsible State, Flyout Positioning, and Recursive Navigation Tree
interface NavigationBarProps {
  isMobileOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const NavigationBar: React.FC<NavigationBarProps> = ({
  isMobileOpen,
  isCollapsed: rawIsCollapsed,
  onToggleCollapse,
  onCloseMobile,
  onLogout
}) => {
  // Mobile drawer is NEVER collapsed - always show full labels, headers, and accordions
  const isCollapsed = isMobileOpen ? false : rawIsCollapsed;
  const location = useLocation();
  const currentPath = location.pathname;

  // Track which groups are expanded (by id)
  const [openGroupIds, setOpenGroupIds] = useState<Set<string>>(() => {
    return new Set<string>(getActiveGroupIds(NAVIGATION_TREE, window.location.hash.replace(/^#/, '') || '/patient-registration'));
  });

  // Track which root group is hovered in collapsed mode
  const [hoveredRootGroupId, setHoveredRootGroupId] = useState<string | null>(null);

  // Single tooltip in collapsed mode for leaf items
  const [activeTooltip, setActiveTooltip] = useState<{ text: string; top: number } | null>(null);

  // Leave timer for debounce (180ms safe delay prevents flicker when moving pointer into submenu)
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-expand parent groups on route change and clear hover/tooltip
  useEffect(() => {
    const activeIds = getActiveGroupIds(NAVIGATION_TREE, currentPath);
    setOpenGroupIds(prev => {
      const next = new Set(prev);
      activeIds.forEach(id => next.add(id));
      return next;
    });
    setHoveredRootGroupId(null);
    setActiveTooltip(null);
  }, [currentPath]);

  // Close flyout and tooltip on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHoveredRootGroupId(null);
        setActiveTooltip(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleGroup = (groupId: string) => {
    setOpenGroupIds(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const handleRootGroupMouseEnter = (item: NavItemConfig) => {
    if (window.innerWidth <= 1024) return;
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredRootGroupId(item.id);
    setActiveTooltip(null);
  };

  const handleRootGroupMouseLeave = () => {
    if (window.innerWidth <= 1024) return;
    leaveTimerRef.current = setTimeout(() => {
      setHoveredRootGroupId(null);
      if (isCollapsed) {
        setOpenGroupIds(prev => {
          const next = new Set(prev);
          NAVIGATION_TREE.forEach(root => {
            if (root.children && root.children.length > 0) {
              next.delete(root.id);
            }
          });
          return next;
        });
      }
    }, 180);
  };

  const handleHoverTooltip = (e: React.MouseEvent, text: string) => {
    if (!isCollapsed || window.innerWidth <= 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setActiveTooltip({ text, top: rect.top + 4 });
  };

  const handleLeaveTooltip = () => {
    setActiveTooltip(null);
  };

  if (currentPath === '/login') return null;

  return (
    <aside
      id="main-sidebar-nav"
      className={`sidebarNav ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'drawerOpen' : ''}`}
      aria-label="Main Navigation"
    >
      {/* Floating Tooltip in Collapsed Mode */}
      {isCollapsed && activeTooltip && (
        <div className="sidebarTooltip" style={{ top: activeTooltip.top }}>
          {activeTooltip.text}
        </div>
      )}

      {/* Sidebar Header with Clickable Mixu Hospital Branding -> Marketing Landing Page */}
      <div className="sidebarHeader">
        {!isCollapsed ? (
          <>
            <a
              href={MARKETING_LANDING_URL}
              className="sidebarTitle"
              title="Visit Mixu Hospital Main Website"
              aria-label="Visit Mixu Hospital main marketing landing page"
              style={{
                textDecoration: 'none',
                borderRadius: '8px',
                padding: '4px 6px',
                marginLeft: '-6px',
                transition: 'background-color 0.18s ease, transform 0.18s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = 'rgba(15, 118, 110, 0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <img
                src={mixuEmblem}
                alt="Mixu Hospital Logo"
                style={{
                  width: '30px',
                  height: '30px',
                  objectFit: 'contain',
                  flexShrink: 0,
                  borderRadius: '4px'
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>{HOSPITAL_CONFIG.name}</span>
                <span style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.02em' }}>Mixu Infosystem</span>
              </div>
            </a>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="sidebarToggleBtn"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={18} aria-hidden="true" />
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: '8px' }}>
            <a
              href={MARKETING_LANDING_URL}
              title="Visit Mixu Hospital Main Website"
              aria-label="Visit Mixu Hospital main marketing landing page"
              style={{
                display: 'inline-flex',
                padding: '4px',
                borderRadius: '8px',
                transition: 'background-color 0.18s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = 'rgba(15, 118, 110, 0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <img
                src={mixuEmblem}
                alt="Mixu Hospital Logo"
                style={{
                  width: '32px',
                  height: '32px',
                  objectFit: 'contain',
                  borderRadius: '4px'
                }}
              />
            </a>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="sidebarToggleBtn"
              title="Expand sidebar"
              aria-label="Expand sidebar"
              style={{ width: '100%' }}
            >
              <PanelLeftOpen size={18} aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          onClick={onCloseMobile}
          className="sidebarCloseBtn"
          aria-label="Close navigation"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Sidebar Links Scroll Area - Rendered by Sections filtered by Role Permissions */}
      <div className="sidebarLinks" role="navigation" aria-label="Hospital modules">
        {NAVIGATION_SECTIONS.map(section => ({
          ...section,
          items: filterNavItemsByPermission(section.items),
        }))
          .filter(section => section.items.length > 0)
          .map((section, sIdx) => (
          <React.Fragment key={section.id}>
            {!isCollapsed ? (
              <div
                className="sidebarSectionHeader"
                style={{ marginTop: sIdx > 0 ? '14px' : '2px' }}
                role="heading"
                aria-level={2}
              >
                <span className="sidebarSectionTitle">{section.title}</span>
                {section.badge && (
                  <span className="sidebarSectionBadge">{section.items.length} Active</span>
                )}
              </div>
            ) : (
              sIdx > 0 && <div className="sidebarCollapsedDivider" aria-hidden="true" />
            )}

            {section.items.map(item => (
              <RecursiveNavItem
                key={item.id}
                item={item}
                nestedLevel={0}
                isCollapsed={isCollapsed}
                isInFlyout={false}
                openGroupIds={openGroupIds}
                hoveredRootGroupId={hoveredRootGroupId}
                onToggleGroup={handleToggleGroup}
                onRootGroupMouseEnter={handleRootGroupMouseEnter}
                onRootGroupMouseLeave={handleRootGroupMouseLeave}
                onCloseMobile={onCloseMobile}
                onHoverTooltip={handleHoverTooltip}
                onLeaveTooltip={handleLeaveTooltip}
              />
            ))}
          </React.Fragment>
        ))}
      </div>

      {/* Sidebar Footer with Install App (when supported) & Sign Out */}
      <div className="sidebarFooter" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <InstallAppSidebarButton isCollapsed={isCollapsed} />
        <button 
          onClick={onLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'flex-start',
            gap: '8px',
            width: '100%',
            padding: isCollapsed ? '10px 0' : '10px 14px',
            backgroundColor: 'var(--danger-soft)',
            color: 'var(--danger)',
            border: '1px solid var(--danger-soft)',
            borderRadius: '6px',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          title={isCollapsed ? "Sign Out" : undefined}
          aria-label="Sign out of hospital management system"
        >
          <LogOut size={16} aria-hidden="true" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const sess = authApi.getStoredSession();
    return localStorage.getItem('auth') === 'true' && Boolean(sess?.token);
  });
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return localStorage.getItem('mixu_sidebar_collapsed') === 'true';
  });

  const toggleSidebarCollapse = () => {
    // If on mobile/tablet screens (<= 1024px), toggle the mobile nav drawer instead of desktop sidebar collapse
    if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
      setIsMobileNavOpen(prev => !prev);
      return;
    }
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('mixu_sidebar_collapsed', String(next));
      window.dispatchEvent(new Event('resize'));
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 260);
      return next;
    });
  };

  // Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileNavOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Automatically hide/collapse sidebar when interacting with form fields to give maximum working room
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleGlobalFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // Check if target is a form field
      const isFormControl = 
        target.matches('input, textarea, select, [contenteditable="true"]') ||
        target.getAttribute('role') === 'textbox' ||
        target.getAttribute('role') === 'searchbox' ||
        target.getAttribute('role') === 'combobox';

      if (!isFormControl) return;

      // Do NOT auto-collapse if user is typing or clicking inside the sidebar navigation itself or header toggle buttons
      if (
        target.closest('#main-sidebar-nav') ||
        target.closest('.mobileTopBar') ||
        target.closest('.sidebarToggleBtn') ||
        target.closest('.mobileMenuBtn')
      ) {
        return;
      }

      // On mobile screens (<= 1024px), focus on an input should only close the slide-in drawer if open.
      // NEVER set isSidebarCollapsed = true on mobile!
      if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
        setIsMobileNavOpen(false);
        return;
      }

      // Auto-collapse sidebar on desktop
      setIsSidebarCollapsed(prev => {
        if (!prev) {
          localStorage.setItem('mixu_sidebar_collapsed', 'true');
          window.dispatchEvent(new Event('resize'));
          setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
          return true;
        }
        return prev;
      });

      // Close mobile drawer
      setIsMobileNavOpen(false);
    };

    document.addEventListener('focusin', handleGlobalFocusIn);
    return () => {
      document.removeEventListener('focusin', handleGlobalFocusIn);
    };
  }, [isAuthenticated]);

  // Lock background body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileNavOpen]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('auth', 'true');
  };

  const handleLogout = () => {
    authApi.logout();
    setIsAuthenticated(false);
    setIsMobileNavOpen(false);
    localStorage.removeItem('auth');
  };

  return (
    <HashRouter>
      <div
        className={`appLayout ${!isAuthenticated ? 'unauthenticated' : isSidebarCollapsed ? 'sidebarCollapsed' : 'sidebarExpanded'}`}
        style={{
          '--sidebar-width': '270px',
          '--sidebar-collapsed-width': '72px',
          '--sidebar-actual-width': !isAuthenticated ? '0px' : isSidebarCollapsed ? '72px' : '270px',
          '--watermark-url': `url(${mixuLogoClean})`
        } as React.CSSProperties}
      >
        {/* Mobile Top Header */}
        {isAuthenticated && (
          <header className="mobileTopBar" role="banner">
            <button 
              className="mobileMenuBtn" 
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              aria-label={isMobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={isMobileNavOpen}
              aria-controls="main-sidebar-nav"
            >
              {isMobileNavOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
            <div className="mobileTopBrand">
              <img
                src={mixuEmblem}
                alt="Mixu Infosystem Emblem"
                style={{
                  width: '26px',
                  height: '26px',
                  objectFit: 'contain',
                  flexShrink: 0
                }}
              />
              {HOSPITAL_CONFIG.name}
            </div>
            <button 
              className="mobileLogoutBtn" 
              onClick={handleLogout}
              aria-label="Sign out"
            >
              <LogOut size={14} aria-hidden="true" />
              Exit
            </button>
          </header>
        )}

        {/* Mobile Backdrop Overlay */}
        {isAuthenticated && (
          <div 
            className={`sidebarBackdrop ${isMobileNavOpen ? 'drawerOpen' : ''}`}
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar / Slide-in Drawer */}
        {isAuthenticated && (
          <NavigationBar 
            isMobileOpen={isMobileNavOpen}
            isCollapsed={isMobileNavOpen ? false : isSidebarCollapsed}
            onToggleCollapse={toggleSidebarCollapse}
            onCloseMobile={() => setIsMobileNavOpen(false)} 
            onLogout={handleLogout}
          />
        )}

        {/* Main Content Area */}
        <main className={`appMainContent ${isSidebarCollapsed ? 'sidebarCollapsed' : 'sidebarExpanded'}`}>
          <ErrorBoundary>
            <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>Loading...</div>}>
              <Routes>
                {!isAuthenticated ? (
                  <>
                    <Route path="/login" element={<Login onLogin={handleLogin} />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                  </>
                ) : (
                  <>
                    <Route path="/login" element={<Navigate to={authApi.getLandingRouteForSession()} replace />} />
                    <Route path="/" element={<Navigate to={authApi.getLandingRouteForSession()} replace />} />
                    <Route path="/hospital-dashboard" element={<ProtectedRoute pageId="hospital_dashboard"><HospitalDashboard /></ProtectedRoute>} />
                    <Route path="/doctor-dashboard" element={<ProtectedRoute pageId="doctor_dashboard"><DoctorDashboard /></ProtectedRoute>} />
                    <Route path="/appointments" element={<ProtectedRoute pageId="appointments"><AppointmentsQueue /></ProtectedRoute>} />
                    <Route path="/pharmacy-dispensing" element={<ProtectedRoute pageId="pharmacy_dispensing"><PharmacyDispensing /></ProtectedRoute>} />
                    <Route path="/lab-queue" element={<ProtectedRoute pageId="lab_queue"><LabQueue /></ProtectedRoute>} />
                    <Route path="/nursing-station" element={<ProtectedRoute pageId="nursing_station"><NursingStation /></ProtectedRoute>} />
                    <Route path="/audit-logs" element={<ProtectedRoute pageId="audit_logs"><AuditLogViewer /></ProtectedRoute>} />
                    <Route path="/finance-operations" element={<ProtectedRoute pageId="finance_operations"><FinanceOperations /></ProtectedRoute>} />
                    <Route path="/system-health" element={<ProtectedRoute pageId="system_health"><SystemHealthBackup /></ProtectedRoute>} />
                    <Route path="/enterprise-p3" element={<ProtectedRoute pageId="enterprise_p3"><EnterpriseP3Hub /></ProtectedRoute>} />
                    <Route path="/emergency-dept" element={<ProtectedRoute pageId="hospital_dashboard"><ClinicalOperationsHub initialTab="emergency" /></ProtectedRoute>} />
                    <Route path="/radiology-dept" element={<ProtectedRoute pageId="lab_queue"><ClinicalOperationsHub initialTab="radiology" /></ProtectedRoute>} />
                    <Route path="/medical-records" element={<ProtectedRoute pageId="all_patient_history"><ClinicalOperationsHub initialTab="mrd" /></ProtectedRoute>} />
                    <Route path="/sub-stores" element={<ProtectedRoute pageId="pharmacy_dispensing"><ClinicalOperationsHub initialTab="substores" /></ProtectedRoute>} />
                    <Route path="/operations-center" element={<ProtectedRoute pageId="hospital_dashboard"><OperationsCenterHub initialTab="roster" /></ProtectedRoute>} />
                    <Route path="/duty-roster" element={<ProtectedRoute pageId="hospital_dashboard"><OperationsCenterHub initialTab="roster" /></ProtectedRoute>} />
                    <Route path="/alerts-center" element={<ProtectedRoute pageId="hospital_dashboard"><OperationsCenterHub initialTab="alerts" /></ProtectedRoute>} />

                    <Route path="/patient-registration" element={<ProtectedRoute pageId="patient_registration"><PatientRegistration /></ProtectedRoute>} />
                    <Route path="/all-patient-history" element={<ProtectedRoute pageId="all_patient_history"><AllPatientHistory /></ProtectedRoute>} />
                    <Route path="/patient-history" element={<ProtectedRoute pageId="patient_history"><PatientHistory /></ProtectedRoute>} />
                    <Route path="/patient-registration-list" element={<ProtectedRoute pageId="patient_registration_list"><PatientRegistrationList /></ProtectedRoute>} />
                    <Route path="/clinical-notes-template" element={<ProtectedRoute pageId="clinical_notes_template"><PatientHistory /></ProtectedRoute>} />
                    <Route path="/deposit" element={<Navigate to="/deposit-entry" replace />} />
                    <Route path="/indoor-summary-chart" element={<Navigate to="/indoor-summary" replace />} />
                    <Route path="/contacts" element={<Navigate to="/contact-list" replace />} />
                    <Route path="/bill-preview" element={<ProtectedRoute pageId="bill_preview"><BillPreview /></ProtectedRoute>} />
                    <Route path="/patient-past-info" element={<ProtectedRoute pageId="patient_past_info"><PatientPastInfo /></ProtectedRoute>} />
                    <Route path="/part-payment" element={<ProtectedRoute pageId="part_payment"><PartPayment /></ProtectedRoute>} />
                    <Route path="/room-charges" element={<ProtectedRoute pageId="room_charges"><RoomCharges /></ProtectedRoute>} />
                    <Route path="/room-status" element={<ProtectedRoute pageId="room_status"><RoomStatus /></ProtectedRoute>} />
                    <Route path="/ot-entry" element={<ProtectedRoute pageId="ot_entry"><OtEntry /></ProtectedRoute>} />
                    <Route path="/operation-charges" element={<ProtectedRoute pageId="operation_charges"><OperationCharges /></ProtectedRoute>} />
                    <Route path="/indoor-summary" element={<ProtectedRoute pageId="indoor_summary"><IndoorSummaryChart /></ProtectedRoute>} />
                    <Route path="/indoor-option" element={<ProtectedRoute pageId="indoor_option"><IndoorOption /></ProtectedRoute>} />
                    <Route path="/inpatient-receipt" element={<ProtectedRoute pageId="inpatient_receipt"><InpatientReceipt /></ProtectedRoute>} />
                    <Route path="/inpatient-bill" element={<ProtectedRoute pageId="inpatient_bill"><InpatientBill /></ProtectedRoute>} />
                    <Route path="/discharge-card" element={<ProtectedRoute pageId="discharge_card"><DischargeCard /></ProtectedRoute>} />
                    <Route path="/deposit-entry" element={<ProtectedRoute pageId="deposit_entry"><DepositEntry /></ProtectedRoute>} />
                    <Route path="/billing" element={<ProtectedRoute pageId="billing"><Billing /></ProtectedRoute>} />
                    <Route path="/accounts" element={<ProtectedRoute pageId="accounts"><AccountsDashboard /></ProtectedRoute>} />
                    <Route path="/roles" element={<ProtectedRoute pageId="roles_permissions"><RolesPermissions /></ProtectedRoute>} />
                    <Route path="/users" element={<ProtectedRoute pageId="user_management"><UserManagement /></ProtectedRoute>} />
                    <Route path="/demo-requests" element={<ProtectedRoute pageId="demo_requests"><DemoRequestAdmin /></ProtectedRoute>} />
                    <Route path="/dr-visit-procedure" element={<ProtectedRoute pageId="dr_visit_procedure"><DrVisitProcedure /></ProtectedRoute>} />
                    <Route path="/investigation-ordered" element={<ProtectedRoute pageId="investigation_ordered"><InvestigationOrdered /></ProtectedRoute>} />
                    <Route path="/indoor-register" element={<ProtectedRoute pageId="indoor_register"><IndoorRegister /></ProtectedRoute>} />
                    <Route path="/contact-list" element={<ProtectedRoute pageId="contact_list"><ContactList /></ProtectedRoute>} />
                    <Route path="/intercomm-display" element={<ProtectedRoute pageId="intercomm_display"><IntercommDisplay /></ProtectedRoute>} />
                    <Route path="/medicine-master" element={<ProtectedRoute pageId="medicine_master"><MedicineMaster /></ProtectedRoute>} />
                    <Route path="/standard-prescription-master" element={<ProtectedRoute pageId="standard_prescription_master"><StandardPrescriptionMaster /></ProtectedRoute>} />
                    <Route path="/advice-master" element={<ProtectedRoute pageId="advice_master"><AdviceMaster /></ProtectedRoute>} />
                    <Route path="/bed-master" element={<ProtectedRoute pageId="bed_master"><BedMaster /></ProtectedRoute>} />
                    <Route path="/operation-group-master" element={<ProtectedRoute pageId="operation_group_master"><OperationGroupMaster /></ProtectedRoute>} />
                    <Route path="/room-type-master" element={<ProtectedRoute pageId="room_type_master"><RoomTypeMaster /></ProtectedRoute>} />
                    <Route path="/visiting-type-master" element={<ProtectedRoute pageId="visiting_type_master"><VisitingTypeMaster /></ProtectedRoute>} />
                    <Route path="/visit-procedure-header-master" element={<ProtectedRoute pageId="visit_procedure_header_master"><VisitProcedureHeaderMaster /></ProtectedRoute>} />
                    
                    {/* OPD Master Routes */}
                    <Route path="/opd-patient-category" element={<ProtectedRoute pageId="opd_patient_category"><OPDPatientCategory /></ProtectedRoute>} />
                    <Route path="/opd-charges-master" element={<ProtectedRoute pageId="opd_charges_master"><OPDChargesMaster /></ProtectedRoute>} />
                    <Route path="/department-master" element={<ProtectedRoute pageId="department_master"><DepartmentMaster /></ProtectedRoute>} />
                    <Route path="/doctor-master" element={<ProtectedRoute pageId="doctor_master"><DoctorMaster /></ProtectedRoute>} />
                    <Route path="/insurance-company-master" element={<ProtectedRoute pageId="insurance_company_master"><InsuranceCompanyMaster /></ProtectedRoute>} />
                    <Route path="/opd-charges-profile" element={<ProtectedRoute pageId="opd_charges_profile"><OPDChargesProfile /></ProtectedRoute>} />
                    
                    {/* Diagnostics Report Routes */}
                    <Route path="/echo-report" element={<ProtectedRoute pageId="echo_report"><EchoReport /></ProtectedRoute>} />
                    <Route path="/short-form-master" element={<ProtectedRoute pageId="short_form_master"><ShortFormMaster /></ProtectedRoute>} />
                    <Route path="/report-template" element={<ProtectedRoute pageId="report_template"><ReportTemplate /></ProtectedRoute>} />
                    <Route path="/today-report-dashboard" element={<ProtectedRoute pageId="dashboard"><TodayReportDashboard /></ProtectedRoute>} />
                    
                    {/* Certificate Routes */}
                    <Route path="/death-certificate" element={<ProtectedRoute pageId="death_certificate"><DeathCertificate /></ProtectedRoute>} />
                    <Route path="/medical-certificate" element={<ProtectedRoute pageId="medical_certificate"><MedicalCertificate /></ProtectedRoute>} />
                    <Route path="/mlc-certificate" element={<ProtectedRoute pageId="mlc_certificate"><MlcCertificate /></ProtectedRoute>} />
                    <Route path="/certificate-template" element={<ProtectedRoute pageId="certificate_template"><CertificateTemplate /></ProtectedRoute>} />
                    
                    <Route path="*" element={<Navigate to={authApi.getLandingRouteForSession()} replace />} />
                  </>
                )}
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <PrintPreviewModal />
      </div>
    </HashRouter>
  )
}

export default App;
