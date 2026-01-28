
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

// --- MESSAGING ---
export type ConversationType = 'DM' | 'GROUP' | 'CLIENT';
export type Sensitivity = 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL';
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
    senderUserId?: string;
    senderName?: string;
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

// --- ROTA & SCHEDULING ---
export type ShiftStatus = 'Draft' | 'Sent' | 'Confirmed' | 'ChangeRequested' | 'Cancelled' | 'In Progress' | 'Completed' | 'Scheduled';

export interface ShiftAuditEntry {
    action: string;
    userId: string;
    userName: string;
    timestamp: string;
    previousStatus?: ShiftStatus;
    newStatus?: ShiftStatus;
    notes?: string;
}

export interface Shift {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    type: 'Visit' | 'Night Shift' | 'Live-in' | 'Nursing Procedure';
    status: ShiftStatus;
    staffId?: string;
    clientId: string;
    warnings?: string[];
    changeReason?: string;
    auditLog: ShiftAuditEntry[];
}

export interface CareSlot {
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
    startTime: string;
    endTime: string;
    isActive: boolean;
}

export interface ClientCareRequirement {
    serviceType: 'Visit' | 'Night Shift' | 'Live-in' | 'Nursing Procedure';
    weeklyPattern: CareSlot[];
    startDate: string;
    endDate?: string;
}

// --- CLIENT ---
export type CareNoteCategory = 'Clinical' | 'General' | 'Emergency' | 'Administrative';

export interface CareNote {
    id: string;
    date: string;
    category: CareNoteCategory;
    content: string;
    isFlagged: boolean;
    createdBy: string;
}

export interface CareTask {
    id: string;
    title: string;
    status: 'Pending' | 'Completed';
}

export interface FamilyMemberAccess {
    id: string;
    userId: string;
    name: string;
    email: string;
    relationship: string;
    accessLevel: 'View Only' | 'Clinical Access' | 'Full Access';
}

export interface Document {
    id: string;
    name: string;
    type: string;
    url?: string;
}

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
    date: string;
    dueDate: string;
    status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
    type: string;
    taxRate: number;
    subtotal: number;
    taxAmount: number;
    total: number;
    lineItems: InvoiceLineItem[];
    notes?: string;
    terms?: string;
}

export interface Client {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    dob?: string;
    gender?: 'Male' | 'Female' | 'Other';
    nationality?: string;
    nie?: string;
    region: Region;
    city: string;
    status: 'Active' | 'Assessment' | 'Hospitalized' | 'Inactive';
    careLevel: string;
    primaryCondition: string;
    careRequirement: ClientCareRequirement;
    medicalConditions: { name: string, status: string, severity?: string }[];
    medications: { name: string, dosage: string, frequency: string, active: boolean }[];
    allergies: string[];
    dnrStatus: boolean;
    address: string;
    postalCode?: string;
    keySafeCode?: string;
    accessInstructions?: string;
    gpName?: string;
    gpClinic?: string;
    gpPhone?: string;
    billingType?: 'Private' | 'Insurance' | 'Subsidized';
    familyAccess: FamilyMemberAccess[];
    recentNotes: CareNote[];
    documents: Document[];
    careTasks: CareTask[];
    invoices: Invoice[];
}

// --- STAFF & HR ---
export type ComplianceStatus = 'Compliant' | 'Docs Expiring' | 'Non-Compliant' | 'Missing Docs';
export type EmploymentType = 'Employee' | 'Autónomo';
export type ContractStatus = 'Draft' | 'Signed' | 'Active' | 'Ended';
export type CaseStatus = 'Open' | 'Resolved';
export type CaseType = 'Absence' | 'Performance' | 'Complaint' | 'Safeguarding' | 'Rota Issue' | 'Disciplinary';

export interface Training {
    id: string;
    name: string;
    completionDate: string;
    expiryDate?: string;
    status: 'Completed' | 'Overdue' | 'Expiring Soon';
    certificateUrl?: string;
}

export interface HRCase {
    id: string;
    type: CaseType;
    title: string;
    description: string;
    status: CaseStatus;
    date: string;
    owner: string;
    attachments: Document[];
    notes: string[];
}

export interface StaffAvailability {
    day: string;
    isAvailable: boolean;
    startTime: string;
    endTime: string;
}

export interface StaffDocument {
    id: string;
    name: string;
    type: string;
    date: string;
    category: string;
    status: 'Pending' | 'Verified' | 'Rejected';
    expiryDate?: string;
    visibility: string;
}

export interface Contract {
    id: string;
    staffId: string;
    createdAt: string;
    status: 'UPLOADED_PARSED' | 'READY_TO_SIGN' | 'SIGNED_PENDING_APPROVAL' | 'AWAITING_ACCOUNTANT_CONFIRMATION' | 'FILED_COMPLETED' | 'ARCHIVED' | ContractStatus;
    type: EmploymentType;
    startDate: string;
    endDate?: string;
    meta: {
        contractType: string;
        startDate: string;
        grossSalaryYearly?: number;
        category?: string;
        hoursPerWeek?: number;
    };
    signedFileUrl?: string;
    notes?: string;
}

export interface StaffAuditEntry {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    details: string;
}

export interface Staff {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    region: Region;
    status: 'Active' | 'Suspended' | 'On Leave' | 'Inactive';
    complianceStatus: ComplianceStatus;
    employmentType: EmploymentType;
    phone: string;
    nif?: string;
    socialSecurityNumber?: string;
    collegialNumber?: string; // Nursing College Number
    address?: string;
    city?: string;
    startDate: string;
    availability: StaffAvailability[];
    hourlyRate?: number;
    maxWeeklyHours?: number;
    assignedClientIds: string[];
    uniformSize?: string;
    trousersSize?: string;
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
    vaccinations?: {
        covid: boolean;
        covidDate?: string;
        flu: boolean;
        fluDate?: string;
        hepB: boolean;
        hepBDate?: string;
    };
    complianceChecklist?: {
        deliitosSexuales: boolean;
        prlTraining: boolean;
        foodHandlerCert: boolean;
        rcInsurance: boolean; // Liability insurance for autónomos
    };
    documents: StaffDocument[];
    contracts: Contract[];
    training: Training[];
    cases: HRCase[];
    auditTrail: StaffAuditEntry[];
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

export interface PlatformNotification {
    id: string;
    type: 'LEAD' | 'RECRUITMENT' | 'SHIFT_PENDING' | 'SYSTEM_ALERT';
    title: string;
    description: string;
    date: string;
    isRead: boolean;
    priority: 'Low' | 'Medium' | 'High';
    meta: any;
}

export interface CentralDocument {
    id: string;
    name: string;
    title?: string;
    type: string;
    size: number;
    date: string;
    categoryKey?: string;
    category: string;
    sensitivity?: Sensitivity;
    status: string;
    visibility: string;
    region: Region;
}

export interface Expense {
    id: string;
    category: string;
    description: string;
    amount: number;
    taxRate: number;
    date: string;
    status: 'Paid' | 'Pending';
    region: Region;
}

export interface Announcement {
    id: string;
    title: string;
    content: string;
    date: string;
    priority: 'Low' | 'Medium' | 'High';
}

export interface AITrainingExample {
    id: string;
    userInput: string;
    idealResponse: string;
}

export interface AIAccessControl {
    role: UserRole;
    canAccessMedical: boolean;
    canAccessFinance: boolean;
}

// --- MEDICATION ADMINISTRATION RECORDS (MAR) ---
export type MARStatus = 'Given' | 'Refused' | 'Not Available' | 'Hospital' | 'Self-Administered' | 'Omitted';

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
    witnessedBy?: string;
    notes?: string;
    createdAt: string;
}

// --- VISIT LOG (Active Visit Tracking) ---
export type VisitStatus = 'Scheduled' | 'En Route' | 'Checked In' | 'In Progress' | 'Completed' | 'Missed' | 'Cancelled';

export interface VisitCheckIn {
    timestamp: string;
    latitude?: number;
    longitude?: number;
    method: 'GPS' | 'Manual' | 'QR Code';
    deviceInfo?: string;
}

export interface VisitTaskItem {
    id: string;
    title: string;
    category: 'Personal Care' | 'Medication' | 'Nutrition' | 'Mobility' | 'Social' | 'Domestic' | 'Clinical' | 'Other';
    isRequired: boolean;
    isCompleted: boolean;
    completedAt?: string;
    completedBy?: string;
    notes?: string;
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

export interface Visit {
    id: string;
    shiftId: string;
    clientId: string;
    staffId: string;
    date: string;
    scheduledStart: string;
    scheduledEnd: string;
    status: VisitStatus;
    checkIn?: VisitCheckIn;
    checkOut?: VisitCheckIn;
    tasks: VisitTaskItem[];
    notes: VisitNote[];
    marEntries: MAREntry[];
    moodRating?: 1 | 2 | 3 | 4 | 5;
    clientCondition?: 'Stable' | 'Improved' | 'Declined' | 'Concern';
    handoverNotes?: string;
    familyNotified?: boolean;
    signatureData?: string;
}

// --- FAMILY PORTAL ---
export interface FamilyUpdate {
    id: string;
    clientId: string;
    visitsId?: string;
    type: 'Visit Summary' | 'Care Update' | 'Health Alert' | 'Photo' | 'General';
    title: string;
    content: string;
    createdBy: string;
    createdAt: string;
    isRead: boolean;
    moodRating?: 1 | 2 | 3 | 4 | 5;
}

// --- INCIDENT REPORTING ---
export type IncidentSeverity = 'Near Miss' | 'Minor' | 'Moderate' | 'Serious' | 'Critical';
export type IncidentCategory = 'Fall' | 'Medication Error' | 'Skin Integrity' | 'Behavioural' | 'Equipment' | 'Safeguarding' | 'Other';

export interface Incident {
    id: string;
    clientId: string;
    visitsId?: string;
    reportedBy: string;
    reportedAt: string;
    category: IncidentCategory;
    severity: IncidentSeverity;
    description: string;
    immediateAction: string;
    witnessNames?: string[];
    injuryDetails?: string;
    medicalAttentionRequired: boolean;
    familyNotified: boolean;
    managerNotified: boolean;
    followUpRequired: boolean;
    status: 'Open' | 'Under Review' | 'Closed';
}

// --- STAFF POLICY AGREEMENT ---
export interface PolicyAgreement {
    id: string;
    staffId: string;
    policyVersion: string;
    acceptedPolicies: string[];
    signatureFullName: string;
    signatureNieNif: string;
    signedAt: string;
    ipAddress?: string;
    userAgent?: string;
    pdfUrl?: string;
}

export interface StaffOnboardingSubmission {
    staffId: string;
    personalDetails: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        nif: string;
        address: string;
        city: string;
    };
    employmentDetails: {
        region: string;
        role: string;
        socialSecurityNumber: string;
        bankDetails: {
            bankName: string;
            accountHolder: string;
            iban: string;
            swift: string;
        };
    };
    availability: {
        day: string;
        isAvailable: boolean;
        startTime: string;
        endTime: string;
    }[];
    emergencyContact: {
        name: string;
        relationship: string;
        phone: string;
    };
    healthInfo: {
        uniformSize: string;
        vaccinations: {
            covid: boolean;
            flu: boolean;
            hepB: boolean;
        };
    };
    documents: string[];
    policyAgreement: PolicyAgreement;
    submittedAt: string;
    status: 'Pending Review' | 'Approved' | 'Rejected' | 'Incomplete';
}
