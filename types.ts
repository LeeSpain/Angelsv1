// --- USER ROLES & AUTH ---
export type UserRole = 
  | 'super_admin' 
  | 'admin' 
  | 'hr_finance' 
  | 'accountant' 
  | 'regional_manager' 
  | 'lead_nurse' 
  | 'scheduler' 
  | 'nurse' 
  | 'carer' 
  | 'family_member';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatarUrl?: string;
}

export type Region = 'Costa del Sol' | 'Costa Blanca' | 'Costa Almeria' | 'Costa Calida' | 'All';

// --- MESSAGING (NEW) ---
export type ConversationType = 'DM' | 'GROUP' | 'CLIENT';
export type Sensitivity = 'GENERAL' | 'HR' | 'FINANCE' | 'MEDICAL';
export type MessageType = 'USER' | 'SYSTEM';

export interface Conversation {
    id: string;
    type: ConversationType;
    title: string;
    sensitivity: Sensitivity;
    clientId?: string;
    region?: Region;
    lastMessage?: {
        body: string;
        createdAt: string;
        isUrgent: boolean;
        senderUserId?: string;
        senderName?: string;
        type: MessageType;
    };
    unreadCount: number;
    hasUrgentUnread: boolean;
    participants?: {
        userId: string;
        user: { name: string; role: string; avatarUrl?: string };
        lastReadAt?: string;
    }[];
}

export interface Message {
    id: string;
    conversationId: string;
    senderUserId?: string; // Null if system
    senderName?: string; // Computed or joined
    type: MessageType;
    body: string;
    isUrgent: boolean;
    createdAt: string;
    attachments: {
        id: string;
        documentId: string;
        filename: string;
        url?: string;
    }[];
}

// --- ANNOUNCEMENTS ---
export interface Announcement {
    id: string;
    title: string;
    content: string;
    date: string;
    author: string;
    priority: 'Low' | 'Medium' | 'High';
    type: 'General' | 'Opportunity'; // Opportunity = Shift cover / New Client
    region: Region | 'All';
    linkedClientId?: string; // If specific to a client
    locationLabel?: string; // e.g. "Marbella (Golden Mile)"
    status: 'Open' | 'Filled' | 'Archived';
    acceptedByStaffId?: string; // Who took the shift
}

// --- CONTRACT LIFECYCLE TYPES ---
export type ContractStatus = 
  | 'REQUESTED' 
  | 'IN_PREPARATION' 
  | 'UPLOADED_PARSED' 
  | 'AWAITING_HR_CONFIRMATION' 
  | 'READY_TO_SIGN' 
  | 'SIGNED_PENDING_APPROVAL' 
  | 'AWAITING_ACCOUNTANT_CONFIRMATION' 
  | 'FILED_COMPLETED' 
  | 'ARCHIVED';

export interface SignatureEvidence {
    signedAt: string;
    signerIp: string;
    otpVerified: boolean;
    otpMethod: 'SMS' | 'Email';
    consentText: string;
    originalHash: string;
    signedHash: string;
    auditLogId: string;
    evidencePackUrl?: string;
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

// --- DOCUMENTS ---
export interface Document {
    id: string;
    name: string;
    title?: string; // Alias for name for compatibility
    type: string;
    category: string;
    categoryKey?: string; // New: For folder structure mapping (e.g., 'payslips')
    sensitivity?: 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL'; // New: For RBAC
    date: string;
    uploadDate?: string; // Alias for date
    status: string;
    visibility: 'Internal' | 'Staff' | 'Family' | 'Public';
    department?: 'Admin' | 'Clinical' | 'HR' | 'Finance' | 'Operations' | 'Legal';
    expiryDate?: string;
    version?: number;
    description?: string;
    language?: string;
    linkedEntityType?: 'Staff' | 'Client' | 'Company' | 'Invoice' | 'None';
    linkedEntityId?: string;
    linkedEntityName?: string;
    region?: Region;
    size?: number;
    mimeType?: string;
    createdAt?: string; // Backend date
}

export type CentralDocument = Document;
export type StaffDocument = Document;

// --- FINANCE ---
export interface InvoiceLineItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export interface Invoice {
    id: string;
    number: string;
    clientId: string;
    clientName?: string;
    clientRegion?: Region;
    recipientNif?: string;
    date: string;
    dueDate: string;
    status: 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Void';
    type: 'Standard' | 'Credit Note';
    lineItems: InvoiceLineItem[];
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    total: number;
    notes?: string;
    terms?: string;
}

export interface Expense {
    id: string;
    category: 'Payroll' | 'Rent' | 'Supplies' | 'Software' | 'Travel' | 'Utilities' | 'Marketing' | 'Legal/Professional';
    description: string;
    amount: number;
    taxRate: number;
    irpfDeduction?: number;
    socialSecurity?: number;
    date: string;
    status: 'Pending' | 'Paid';
    region: Region;
    receiptImage?: string;
}

export interface PayrollRun {
    id: string;
    month: string;
    status: 'DRAFT' | 'SUBMITTED' | 'PAID';
    totalAmount: number;
    staffCount: number;
}

// --- CLINICAL & CLIENT ---
export interface CareNote {
    id: string;
    date: string;
    author: string;
    content: string;
    category: string;
    isFlagged: boolean;
}

export interface CareTask {
    id: string;
    description: string;
    frequency: string;
    mandatory: boolean;
}

export interface FamilyMemberAccess {
    id: string;
    userId: string;
    name: string;
    email: string;
    relationship: string;
    accessLevel: string;
}

export interface Client {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    region: Region;
    city: string;
    status: 'Active' | 'Assessment' | 'Hospitalized' | 'Inactive';
    nie?: string;
    dob: string;
    gender: string;
    nationality: string;
    address: string;
    postalCode: string;
    careLevel: string;
    primaryCondition: string;
    medicalConditions: { name: string, diagnosedDate?: string, status: string, severity?: string }[];
    medications: { name: string, dosage: string, frequency: string, route?: string, active?: boolean }[];
    allergies: string[];
    dnrStatus: boolean;
    emergencyContacts: { name: string, relationship: string, phone: string }[];
    familyAccess: FamilyMemberAccess[];
    recentNotes: CareNote[];
    documents: Document[];
    careTasks: CareTask[];
    billingType: 'Private' | 'Insurance' | 'Subsidized';
    invoices: Invoice[];
    keySafeCode?: string;
    accessInstructions?: string;
    gpName?: string;
    gpClinic?: string;
    gpPhone?: string;
    preferredName?: string;
}

// --- STAFF ---
export interface StaffQualification {
    id: string;
    name: string;
    status: string;
    issuer: string;
    expiryDate: string;
}

export interface StaffLeave {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

export interface StaffPerformanceReview {
    id: string;
    date: string;
    reviewer: string;
    rating: number;
    comments: string;
    nextReviewDate: string;
}

export interface StaffNote {
    id: string;
    date: string;
    category: string;
    content: string;
}

export interface StaffAvailability {
    day: string; // 'Monday', 'Tuesday', etc.
    isAvailable: boolean;
    startTime: string; // '09:00'
    endTime: string;   // '17:00'
}

export interface Staff {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    region: Region;
    status: 'Active' | 'Suspended' | 'On Leave' | 'Terminated';
    complianceStatus: 'Compliant' | 'Non-Compliant' | 'Docs Expiring';
    phone: string;
    nif?: string;
    socialSecurityNumber?: string;
    address?: string;
    city?: string;
    contractType: string;
    startDate: string;
    qualifications: StaffQualification[];
    leaveRequests: StaffLeave[];
    assignedClientIds: string[];
    documents: Document[];
    availability: StaffAvailability[];
    hourlyRate?: number;
    vaccinations?: { covid: boolean, flu: boolean, hepB: boolean };
    contracts?: Contract[]; // Linked contracts
    bankDetails?: { bankName: string, accountHolder: string, iban: string, swift: string };
    uniformSize?: string;
    performanceReviews?: StaffPerformanceReview[];
    notes?: StaffNote[];
    emergencyContact?: { name: string, relationship: string, phone: string };
}

// --- SCHEDULE ---
export interface Shift {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    type: 'Visit' | 'Night Shift' | 'Live-in' | 'Nursing Procedure';
    status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
    staffId?: string;
    clientId: string;
    // New fields for advanced planner
    resources?: { label: string, url: string }[];
    notifyOnComplete?: {
        family: boolean;
        admin: boolean;
        manager: boolean;
    };
}

// --- AI & SYSTEM ---
export interface AIAuditLog {
    id: string;
    timestamp: string;
    user: string;
    prompt: string;
    response: string;
    tokensUsed: number;
    model: string;
}

export interface AITrainingExample {
    id: string;
    category: 'Tone' | 'Medical' | 'Policy' | 'Billing';
    input: string;
    output: string;
}

export interface AIAccessControl {
    clients: boolean;
    staff: boolean;
    finance: boolean;
    policies: boolean;
    internet: boolean;
    legal?: boolean;
}