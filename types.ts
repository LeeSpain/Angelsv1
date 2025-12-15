
export type UserRole = 'super_admin' | 'admin' | 'regional_manager' | 'lead_nurse' | 'scheduler' | 'nurse' | 'carer' | 'family_member' | 'hr_finance' | 'accountant';

export type Region = 'Costa del Sol' | 'Costa Calida' | 'Costa Blanca' | 'Costa Almeria';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  isNextOfKin: boolean;
  hasPowerOfAttorney: boolean;
  address?: string;
}

export interface MedicalCondition {
  id: string;
  name: string;
  diagnosedDate: string;
  status: 'Active' | 'Managed' | 'Remission' | 'Resolved';
  severity?: 'Mild' | 'Moderate' | 'Severe';
  notes?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  route: string; // e.g., Oral, Topical
  startDate: string;
  prescribingDoctor?: string;
  active: boolean;
}

export interface CareNote {
  id: string;
  date: string;
  author: string;
  category: 'General' | 'Clinical' | 'Incident' | 'Family';
  content: string;
  isFlagged?: boolean;
}

export interface Document {
  id: string;
  name: string;
  type: 'PDF' | 'Image' | 'Word';
  date: string;
  category: string; // Flexible category
  expiryDate?: string;
  url?: string;
  // New Fields for Section 3
  department?: 'Clinical' | 'Admin' | 'Finance' | 'Legal';
  visibility?: 'Internal' | 'Staff' | 'Family';
  status?: 'Active' | 'Archived' | 'Pending Review' | 'Expired';
}

export interface CareTask {
  id: string;
  description: string;
  frequency: string;
  mandatory: boolean;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  description_es?: string; // Bilingual support
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  number: string;
  type: 'Standard' | 'Credit Note'; // Added for accounting
  date: string;
  dueDate: string;
  status: 'Paid' | 'Overdue' | 'Sent' | 'Draft';
  pdfUrl?: string;
  clientId?: string;
  
  // Financials
  lineItems?: InvoiceLineItem[];
  subtotal: number;
  taxRate: number; // IVA %
  taxAmount: number;
  total: number; // amount
  
  // Spanish Compliance & Detail
  recipientNif?: string;
  issuerCif?: string;
  clientRegion?: Region | string;
  clientName?: string;
  notes?: string;
  terms?: string;
  paymentMethod?: string;
}

export interface Expense {
    id: string;
    category: 'Payroll' | 'Supplies' | 'Rent' | 'Software' | 'Travel' | 'Marketing' | 'Utilities' | 'Legal/Professional';
    description: string;
    amount: number; // Base amount
    taxRate: number; // Input VAT (deductible)
    
    // Spanish Specifics
    irpfDeduction?: number; // Withholding for Modelo 111 (Payroll or Professional)
    socialSecurity?: number; // TC1/RLC Company Cost
    
    date: string;
    status: 'Paid' | 'Pending';
    region?: Region; // For P&L by area
    receiptImage?: string; // Base64 or URL
}

export interface FamilyMemberAccess {
  id: string;
  userId: string;
  name: string;
  relationship: string;
  email: string;
  accessLevel: 'View Only' | 'Full Access' | 'Billing Only';
  lastLogin?: string;
}

export interface Client {
  id: string;
  // Personal
  firstName: string;
  lastName: string;
  preferredName?: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  nationality: string;
  nie: string; // Spanish ID
  sipCardNumber?: string; // Spanish Health Card
  
  // Contact & Location
  address: string;
  city: string;
  postalCode: string;
  region: Region;
  phone: string;
  email?: string;
  accessInstructions?: string;
  keySafeCode?: string;
  
  // Status
  status: 'Active' | 'Hospitalized' | 'Inactive' | 'Assessment' | 'Deceased';
  careLevel: 'Low' | 'Medium' | 'High' | 'Palliative';
  
  // Clinical
  primaryCondition: string;
  medicalConditions: MedicalCondition[];
  medications: Medication[];
  allergies: string[];
  dnrStatus: boolean; // Do Not Resuscitate
  
  // Network
  gpName?: string;
  gpPhone?: string;
  gpClinic?: string;
  emergencyContacts: EmergencyContact[];
  familyAccess: FamilyMemberAccess[];
  keyCarerId?: string; // Link to Staff
  
  // History & Care
  recentNotes: CareNote[];
  documents: Document[];
  careTasks?: CareTask[];
  
  // Billing
  billingType: 'Private' | 'Insurance' | 'Subsidized';
  invoices: Invoice[];
}

// --- STAFF & HR TYPES ---

export interface StaffQualification {
  id: string;
  name: string; // e.g., "Manual Handling", "Dementia Care L2"
  issuer: string;
  dateObtained: string;
  expiryDate?: string;
  status: 'Valid' | 'Expiring Soon' | 'Expired';
  docUrl?: string;
}

export interface StaffLeave {
  id: string;
  type: 'Annual' | 'Sick' | 'Unpaid' | 'Maternity/Paternity';
  startDate: string;
  endDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reason?: string;
}

export interface BankDetails {
  bankName: string;
  accountHolder: string;
  iban: string;
  swift?: string;
}

export interface StaffDocument {
  id: string;
  name: string;
  type: 'PDF' | 'Image';
  date: string;
  category: string;
  expiryDate?: string;
  status?: 'Active' | 'Expired' | 'Pending Review';
  linkedQualificationId?: string;
}

export interface StaffAvailability {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  shifts: ('Morning' | 'Afternoon' | 'Evening' | 'Night' | 'Live-in')[];
}

export interface StaffNote {
  id: string;
  date: string;
  author: string;
  category: 'General' | 'Disciplinary' | 'Commendation' | 'Interview' | 'Appraisal';
  content: string;
}

export interface StaffPerformanceReview {
  id: string;
  date: string;
  reviewer: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comments: string;
  nextReviewDate: string;
}

// --- NEW: CONTRACT LIFECYCLE TYPES ---
export type ContractStatus = 'REQUESTED' | 'IN_PREPARATION' | 'UPLOADED_PARSED' | 'AWAITING_HR' | 'READY_TO_SIGN' | 'SIGNED_PENDING' | 'ACTIVE' | 'ARCHIVED';

export interface SignatureEvidence {
    signedAt: string;
    signerIp: string;
    otpVerified: boolean;
    otpMethod: 'SMS' | 'Email';
    consentText: string;
    originalHash: string;
    signedHash: string;
    auditLogId: string;
}

export interface Contract {
    id: string;
    staffId: string;
    status: ContractStatus;
    version: number;
    createdAt: string;
    
    // Files
    originalPdfUrl: string;
    signedPdfUrl?: string;
    evidencePackUrl?: string; // ZIP containing audit logs + signed PDF

    // Extracted Meta (Spanish Labor)
    meta: {
        contractType: 'Indefinido' | 'Temporal' | 'Prácticas';
        startDate: string;
        endDate?: string;
        grossSalaryYearly: number;
        category: string; // Job Title in Spanish
        hoursPerWeek: number;
    };

    // Digital Signature Data
    signature?: SignatureEvidence;
}

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  role: 'Registered Nurse' | 'Care Assistant' | 'Senior Carer';
  region: Region;
  status: 'Active' | 'On Leave' | 'Suspended';
  complianceStatus: 'Compliant' | 'Docs Expiring' | 'Non-Compliant';
  phone: string;
  email: string;
  avatarUrl?: string;
  
  // Spanish Employment Details
  nif?: string; // DNI/NIE
  socialSecurityNumber?: string;
  contractType?: 'Full-time' | 'Part-time' | 'Autónomo';
  hourlyRate?: number; // PAYROLL RATE
  startDate: string;
  address?: string;
  city?: string;
  
  // Personal
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  languages?: string[];
  bankDetails?: BankDetails;
  
  // Health & Equipment
  uniformSize?: string;
  vaccinations?: {
    covid: boolean;
    flu: boolean;
    hepB: boolean;
  };

  // HR Data
  qualifications: StaffQualification[];
  leaveRequests: StaffLeave[];
  documents: StaffDocument[];
  contracts?: Contract[]; // History of contracts
  activeContractId?: string;
  
  availability: StaffAvailability[];
  assignedClientIds: string[]; // Clients where they are key carer
  notes?: StaffNote[];
  performanceReviews?: StaffPerformanceReview[];
}

export interface Shift {
  id: string;
  staffId: string;
  clientId: string;
  date: string; // ISO date
  startTime: string;
  endTime: string;
  type: 'Visit' | 'Live-in' | 'Night Shift';
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Missed';
}

export interface KPIData {
  activeClients: number;
  activeStaff: number;
  upcomingShifts: number;
  pendingIncidents: number;
}

export interface AuditLog {
  id: string;
  date: string;
  action: string;
  user: string;
  category: string;
  details: string;
  severity: 'Low' | 'Medium' | 'High';
}

// --- NEW: PAYROLL TYPES ---
export type PayrollStatus = 'DRAFT' | 'SUBMITTED' | 'PROCESSED' | 'FILED';

export interface PayrollEntry {
    id: string;
    staffId: string;
    staffName: string;
    staffNie: string;
    
    // Inputs (From Scheduler)
    regularHours: number;
    overtimeHours: number;
    holidayHours: number;
    sickDays: number;
    
    // Financials (From Accountant)
    baseSalary?: number;
    grossTotal?: number;
    irpf?: number;
    ssEmployee?: number;
    netPay?: number;
    companyCost?: number;
}

export interface PayrollMonth {
    id: string;
    month: number;
    year: number;
    status: PayrollStatus;
    entries: PayrollEntry[];
    totals: {
        gross: number;
        ssCompany: number;
        net: number;
    };
    files?: {
        inputCsvUrl?: string;
        accountantPackUrl?: string; // ZIP
        finalSlipsUrl?: string; // Merged PDF
    }
}

// --- GLOBAL DOCUMENT CENTRE TYPES ---

export interface CentralDocument {
  id: string;
  title: string;
  type: 'PDF' | 'Image' | 'Word' | 'Excel';
  category: string; 
  department: 'Admin' | 'Clinical' | 'HR' | 'Finance' | 'Operations';
  linkedEntityId?: string; 
  linkedEntityType: 'Staff' | 'Client' | 'Invoice' | 'Company' | 'Policy' | 'None';
  linkedEntityName?: string;
  region: Region | 'All';
  visibility: 'Internal' | 'Staff' | 'Family' | 'Public';
  status: 'Active' | 'Expiring Soon' | 'Expired' | 'Pending Review' | 'Archived';
  uploadDate: string;
  expiryDate?: string;
  url?: string;
  version: number;
  description?: string;
  language?: string;
}

// --- AI CONTROL TYPES ---

export interface AITrainingExample {
  id: string;
  input: string;
  output: string;
  category: 'Medical' | 'Policy' | 'Tone' | 'Billing';
}

export interface AIAccessControl {
  clients: boolean; // Can read client data
  staff: boolean; // Can read staff data
  finance: boolean; // Can read invoices/expenses
  policies: boolean; // Can read company policies
  internet: boolean; // Can use Google Search grounding
}

export interface AIAuditLog {
  id: string;
  timestamp: string;
  user: string;
  prompt: string;
  response: string;
  tokensUsed: number;
  model: string;
}