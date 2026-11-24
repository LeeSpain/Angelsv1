
/**
 * Global operational regions.
 */
export type Region = 'Costa del Sol' | 'Costa Blanca' | 'Costa Almeria' | 'Costa Calida' | 'All';

/**
 * A job application's progress, in order. Only a person moves an application forward —
 * no code path may advance, close or rank one automatically. See docs/briefs/WS3-careers-apply.md.
 */
export type ApplicationStatus = 'received' | 'read' | 'called' | 'meeting' | 'offered' | 'joining' | 'cleared' | 'closed';

/** Who a job application is routed to, decided by the applicant's area. */
export type ApplicationRouteTo = 'lead_nurse' | 'office';

/**
 * A careers application submitted through the public site (pages/JoinTeam.tsx, /careers/apply).
 */
export interface JobApplication {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    area: string;
    role: string;
    languages: string[];
    qualification: string;
    rightToWork: string;
    availability: string[];
    notes?: string;
    /** Required: consent to process this application for this vacancy. */
    consentApplication: boolean;
    /** Optional, unticked by default: keep details for future vacancies (see config/recruitment.ts RECRUITMENT_RETENTION_MONTHS). */
    consentFutureVacancies: boolean;
    /** Optional CV. Metadata only here; the file itself is kept by api.cv (browser storage now, Supabase Storage later). */
    cv?: { key: string; name: string; size: number; type: string };
    status: ApplicationStatus;
    routeTo: ApplicationRouteTo;
    createdAt: string;
}

/**
 * System user roles.
 */
export type UserRole = 'super_admin' | 'admin' | 'hr_finance' | 'accountant' | 'regional_manager' | 'lead_nurse' | 'scheduler' | 'nurse' | 'carer' | 'family_member';

/**
 * System user identity.
 */
export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatarUrl?: string;
}

/**
 * Professional finance categories for the Chart of Accounts (CoA).
 */
export type LedgerCategory = 
    | 'Revenue: Care Services'
    | 'Revenue: Nursing Services'
    | 'Direct Cost: Staff Wages'
    | 'Direct Cost: Clinical Supplies'
    | 'OpEx: Travel & Mileage'
    | 'OpEx: Admin & Software'
    | 'OpEx: Marketing'
    | 'Tax: VAT/IVA Collected'
    | 'Tax: VAT/IVA Paid';

/**
 * Cost centres for regional and departmental attribution.
 */
export interface CostCentre {
    region: Region;
    department: 'Operations' | 'HR' | 'Admin' | 'Sales';
    serviceType: 'Home Care' | 'Nursing' | 'Night Care' | 'Live-in';
}

/**
 * Represents a Supplier/Vendor for the agency.
 */
export interface Supplier {
    id: string;
    name: string;
    vatNumber: string;
    email: string;
    phone: string;
    address: string;
    paymentTermsDays: number;
    defaultCategory: LedgerCategory;
    region: Region;
}

/**
 * Log for expense approval workflow.
 */
export interface ApprovalLog {
    id: string;
    timestamp: string;
    userId: string;
    userName: string;
    action: 'Submitted' | 'Approved' | 'Rejected' | 'Paid';
    notes?: string;
}

export type ExpenseStatus = 'Draft' | 'Submitted' | 'Approved' | 'Paid' | 'Rejected';

/**
 * Represents a business expense with full lifecycle control.
 */
export interface Expense {
    id: string;
    supplierId: string;
    supplierName: string;
    category: LedgerCategory;
    description: string;
    netAmount: number;
    taxAmount: number;
    taxRate: number;
    totalAmount: number;
    date: string;
    dueDate: string;
    status: ExpenseStatus;
    region: Region;
    costCentre: CostCentre;
    receiptUrl?: string;
    approvalLog: ApprovalLog[];
    paymentReference?: string;
    isLocked?: boolean;
}

/**
 * Represents a payroll entry derived from the Rota.
 */
export interface PayrollEntry {
    staffId: string;
    staffName: string;
    employmentType: 'Employee' | 'Autónomo';
    hourlyRate: number;
    confirmedHours: number;
    unconfirmedHours: number;
    grossPay: number;
    iban: string;
    region: Region;
}

/**
 * Represents a full payroll period.
 */
export interface PayrollPeriod {
    id: string;
    month: string;
    year: number;
    status: 'Open' | 'Locked' | 'Paid';
    totalLiability: number;
    entries: PayrollEntry[];
    lockedAt?: string;
    lockedBy?: string;
}

/**
 * VAT Summary for a specific period.
 */
export interface VatSummary {
    period: string;
    vatCollected: number;
    vatPaid: number;
    netVatPosition: number; 
}

// Added PnLReport interface to fix import error in services/api.ts
/**
 * Profit and Loss report structure.
 */
export interface PnLReport {
    period: string;
    totalRevenue: number;
    directCosts: number;
    grossProfit: number;
    ebitda: number;
}

/**
 * Audit log for administrative overrides on locked periods.
 */
export interface FinancialOverride {
    id: string;
    timestamp: string;
    adminName: string;
    reason: string;
    action: 'Unlock' | 'Manual Adjust';
}

/**
 * Controls for the month-end closing protocol.
 */
export interface FinancialPeriod {
    id: string;
    month: string;
    isLocked: boolean;
    lockedAt?: string;
    lockedBy?: string;
    overrides: FinancialOverride[];
    checklist: {
        invoicesValidated: boolean;
        paymentsRecorded: boolean;
        expensesSettled: boolean;
        payrollFinalized: boolean;
        vatGenerated: boolean;
        accountantPackSent: boolean;
    };
}

/**
 * Global finance configuration for the agency.
 */
export interface FinanceSettings {
    companyLegalName: string;
    cif: string;
    currency: 'EUR';
    invoicePrefix: string;
    nextInvoiceNumber: number;
    defaultPaymentTermsDays: number;
    standardIvaRate: number;
    bankAccountIban: string;
    bankAccountSwift: string;
    fiscalYearStart: string;
    monthLockDay: number; 
}

/**
 * Represents a Customer Account (B2C or B2B).
 */
export interface CustomerAccount {
    id: string;
    type: 'Individual' | 'B2B';
    legalName: string;
    vatNumber: string;
    email: string;
    phone: string;
    address: string;
    billingRegion: Region;
    associatedClientId?: string;
}

/**
 * Payment record associated with an invoice.
 */
export interface PaymentRecord {
    id: string;
    date: string;
    amount: number;
    method: 'Bank Transfer' | 'Card' | 'Cash' | 'Direct Debit';
    reference: string;
    recordedBy: string;
}

/**
 * Invoice Attachment (PO, Signed Agreement, etc.)
 */
export interface InvoiceAttachment {
    id: string;
    name: string;
    url: string;
    type: 'PO' | 'Agreement' | 'Signed Timesheet' | 'Other';
    uploadedAt: string;
}

/**
 * Represents a record in the general ledger.
 */
export interface LedgerEntry {
    id: string;
    date: string;
    category: LedgerCategory;
    amount: number;
    description: string;
    costCentre: CostCentre;
    referenceId: string; 
    status: 'Draft' | 'Posted' | 'Locked';
    auditTrail: {
        timestamp: string;
        user: string;
        action: string;
        reason?: string;
    }[];
}

export interface InvoiceLineItem {
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    total: number;
    category: LedgerCategory;
}

export interface Invoice {
    id: string;
    number: string;
    accountId?: string; 
    clientId?: string;
    accountName?: string;
    clientName?: string;
    accountRegion?: Region;
    clientRegion?: Region;
    date: string;
    dueDate: string;
    status: 'Draft' | 'Sent' | 'Overdue' | 'Paid' | 'Void' | 'Partially Paid';
    costCentre?: CostCentre;
    subtotal: number;
    taxTotal?: number;
    taxAmount?: number;
    taxRate?: number;
    total: number;
    balanceRemaining: number; 
    lineItems: InvoiceLineItem[];
    payments?: PaymentRecord[];
    attachments?: InvoiceAttachment[];
    type?: 'Service' | 'Credit Note' | 'Correction';
    isLocked?: boolean; 
}

// --- SHARED TYPES ---

/**
 * Emergency contact details for a client or staff member.
 */
export interface EmergencyContact {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
}

/**
 * Audit log entry for shift changes and actions.
 */
export interface ShiftAuditEntry {
    timestamp: string;
    action: string;
    userId?: string;
    userName?: string;
    details?: string;
    previousStatus?: string;
    newStatus?: string;
    notes?: string;
}

// --- CLINICAL TYPES ---

export interface MedicalCondition {
    name: string;
    status: 'Active' | 'Resolved';
    severity?: 'Low' | 'Medium' | 'High';
}

export interface Medication {
    name: string;
    dosage: string;
    frequency: string;
    active: boolean;
}

export type CareNoteCategory = 'Clinical' | 'General' | 'Emergency' | 'Administrative';

export interface CareNote {
    id: string;
    date: string;
    category: CareNoteCategory;
    content: string;
    isFlagged: boolean;
    createdBy: string;
}

export interface CareSlot {
    day: string;
    startTime?: string;
    endTime?: string;
    isActive: boolean;
}

export interface CareRequirement {
    serviceType: 'Visit' | 'Night Shift' | 'Live-in' | 'Nursing Procedure';
    startDate: string;
    weeklyPattern: CareSlot[];
}

export interface FamilyMemberAccess {
    id: string;
    userId: string;
    name: string;
    email: string;
    relationship: 'Spouse' | 'Child' | 'Sibling' | 'Legal Rep' | 'Other' | 'Relative';
    accessLevel: 'View Only' | 'Clinical Access' | 'Full Access';
}

export interface CareTask {
    id: string;
    title: string;
    category: string;
    isRequired: boolean;
    isCompleted: boolean;
    completedAt?: string;
}

export interface Document {
    id: string;
    name: string;
    type: string;
    url: string;
    date: string;
}

export interface Client {
    id: string;
    firstName: string;
    lastName: string;
    region: Region;
    city: string;
    status: 'Active' | 'Assessment' | 'Inactive' | 'Lead';
    careLevel: 'Low' | 'Medium' | 'High' | 'Standard' | 'Pending';
    primaryCondition: string;
    address: string;
    postalCode: string;
    dob: string;
    gender?: string;
    nationality: string;
    nie: string;
    email: string;
    phone: string;
    billingType: 'Private' | 'Insurance' | 'Subsidized';
    medicalConditions: MedicalCondition[];
    medications: Medication[];
    allergies: string[];
    dnrStatus: boolean;
    emergencyContacts: EmergencyContact[];
    familyAccess: FamilyMemberAccess[];
    recentNotes: CareNote[];
    documents: Document[];
    careTasks: CareTask[];
    invoices: Invoice[];
    gpName?: string;
    gpClinic?: string;
    gpPhone?: string;
    keySafeCode?: string;
    accessInstructions?: string;
    careRequirement?: CareRequirement;
}

export type ComplianceStatus = 'Compliant' | 'Docs Expiring' | 'Non-Compliant' | 'Missing Docs' | 'Unknown';

export interface StaffDocument {
    id: string;
    type: string;
    name: string;
    status: 'pending' | 'verified' | 'rejected';
    issueDate?: string;
    expiryDate?: string;
    fileUrl?: string;
    verifiedBy?: string;
    verifiedAt?: string;
    notes?: string;
}

export interface Training {
    id: string;
    name: string;
    completionDate: string;
    expiryDate?: string;
}

export interface HRCase {
    id: string;
    type: string;
    status: string;
    description: string;
}

export interface StaffAuditEntry {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    details: string;
}

export type EmploymentType = 'contract' | 'Employee' | 'Autónomo' | 'autonomo';

export interface StaffAvailability {
    day: string;
    isAvailable: boolean;
    startTime: string;
    endTime: string;
}

export interface Contract {
    id: string;
    createdAt: string;
    status: 'UPLOADED_PARSED' | 'READY_TO_SIGN' | 'SIGNED_PENDING_APPROVAL' | 'AWAITING_ACCOUNTANT_CONFIRMATION' | 'FILED_COMPLETED' | 'ARCHIVED';
    meta: {
        contractType: string;
        startDate?: string;
        endDate?: string;
        hoursPerWeek?: number;
        salary?: number;
    };
    signature?: {
        image: string;
        signerName: string;
        signedAt: string;
    };
}

export interface Staff {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    region: Region;
    status: 'Active' | 'Inactive';
    complianceStatus: ComplianceStatus;
    phone: string;
    hourlyRate: number;
    startDate: string;
    employmentType: EmploymentType;
    availability: StaffAvailability[];
    documents: StaffDocument[];
    training: Training[];
    cases: HRCase[];
    auditTrail: StaffAuditEntry[];
    assignedClientIds: string[];
    dob?: string;
    nif?: string;
    socialSecurityNumber?: string;
    address?: string;
    city?: string;
    onboardingCompleted?: boolean;
    onboardingDate?: string;
    bankDetails?: {
        bankName: string;
        accountHolder: string;
        iban: string;
        swift: string;
    };
    emergencyContact?: {
        name: string;
        relationship: string;
        phone: string;
    };
    uniformSize?: string;
    trousersSize?: string;
    vaccinations?: {
        covid: boolean;
        covidDate?: string;
        flu: boolean;
        fluDate?: string;
        hepB: boolean;
        hepBDate?: string;
    };
    complianceChecklist?: {
        prlTraining: boolean;
        deliitosSexuales: boolean;
        foodHandlerCert: boolean;
        rcInsurance: boolean;
    };
    maxWeeklyHours?: number;
    contracts?: Contract[];
}

export type ShiftStatus = 'Scheduled' | 'Confirmed' | 'Sent' | 'Draft' | 'Completed' | 'In Progress' | 'Cancelled' | 'ChangeRequested';

export interface Shift {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    type: string;
    status: ShiftStatus;
    staffId: string;
    clientId: string;
    auditLog: ShiftAuditEntry[];
    changeReason?: string;
}

export interface AIAuditLog {
    id: string;
    timestamp: string;
    userId: string;
    userName: string;
    query: string;
    action: string;
}

export interface MessageAttachment {
    id: string;
    filename: string;
    url: string;
}

export interface Message {
    id: string;
    body: string;
    createdAt: string;
    type: 'USER' | 'SYSTEM';
    senderUserId?: string;
    senderName?: string;
    isUrgent?: boolean;
    attachments?: MessageAttachment[];
}

export interface Conversation {
    id: string;
    type: 'CLIENT' | 'GROUP' | 'DM' | 'DIRECT';
    title: string;
    clientId?: string;
    unreadCount: number;
    unreadUrgentCount?: number;
    participantIds: string[];
    sensitivity?: 'MEDICAL' | 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'LEGAL';
    lastMessage?: Message;
    hasUrgentUnread?: boolean;
}

export interface CentralDocument {
    id: string;
    name: string;
    title: string;
    type: 'PDF' | 'DOCX';
    size: number;
    date: string;
    category: string;
    categoryKey: string;
    status: 'Verified' | 'Pending';
    visibility: 'Internal' | 'Public';
    region: Region | 'All';
}

export interface LegalSource {
    id: string;
    name: string;
    url: string;
    scope: string;
    priority: 'Primary' | 'Secondary';
    lastSynced?: string;
}

export interface AITrainingExample {
    id: string;
    userInput: string;
    idealResponse: string;
}

export interface AIAccessControl {
    role: UserRole;
    sensitivityLevels: string[];
}

export interface PlatformNotification {
    id: string;
    title: string;
    body: string;
    type: 'URGENT' | 'INFO' | 'SUCCESS';
    createdAt: string;
    isRead: boolean;
}

export interface VisitTaskItem {
    id: string;
    title: string;
    category: string;
    isRequired: boolean;
    isCompleted: boolean;
    completedAt?: string;
}

export type MARStatus = 'Given' | 'Refused' | 'Not Available' | 'Omitted';

export interface MAREntry {
    id: string;
    visitsId: string;
    medicationId: string;
    medicationName: string;
    dosage: string;
    scheduledTime: string;
    actualTime?: string;
    status: MARStatus;
    administeredBy?: string;
    createdAt: string;
}

export interface VisitNote {
    id: string;
    visitsId: string;
    type: 'General' | 'Clinical' | 'Handover' | 'Concern' | 'Family Update';
    content: string;
    isUrgent: boolean;
    createdBy: string;
    createdAt: string;
}

export type VisitStatus = 'In Progress' | 'Completed' | 'Scheduled';

export interface Visit {
    id: string;
    shiftId: string;
    clientId: string;
    staffId: string;
    date: string;
    scheduledStart: string;
    scheduledEnd: string;
    status: VisitStatus;
    tasks: VisitTaskItem[];
    notes: VisitNote[];
    marEntries: MAREntry[];
    checkIn?: {
        timestamp: string;
        method: string;
    };
    checkOut?: {
        timestamp: string;
        method: string;
    };
}

export type IncidentSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type IncidentCategory = 'Clinical' | 'Behavioral' | 'Fall' | 'Medication' | 'Environmental' | 'Complaint' | 'Safeguarding' | 'Other';

export interface IncidentReport {
    id: string;
    visitId: string;
    clientId: string;
    staffId: string;
    category: IncidentCategory;
    severity: IncidentSeverity;
    description: string;
    actionTaken: string;
    reportedAt: string;
    witnessName?: string;
}

export type LeaveRequestStatus = 'Pending' | 'Approved' | 'Rejected';
export type LeaveType = 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Unpaid';

export interface LeaveRequest {
    id: string;
    staffId: string;
    staffName: string;
    type: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
    status: LeaveRequestStatus;
    createdAt: string;
    reviewedBy?: string;
    reviewedAt?: string;
}

export interface TimesheetEntry {
    id: string;
    staffId: string;
    date: string;
    shiftId: string;
    clientName: string;
    scheduledStart: string;
    scheduledEnd: string;
    actualStart?: string;
    actualEnd?: string;
    hoursWorked: number;
    status: 'Completed' | 'In Progress' | 'Missed';
}
