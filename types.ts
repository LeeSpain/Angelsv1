
// ... existing code ...

/**
 * Defines available user roles within the system.
 */
export type UserRole = 
  | 'super_admin' 
  | 'admin' 
  | 'hr_finance' 
  | 'accountant' 
  | 'nurse' 
  | 'carer' 
  | 'regional_manager' 
  | 'lead_nurse' 
  | 'scheduler' 
  | 'family_member';

/**
 * Represents an authenticated user of the platform.
 */
export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatarUrl?: string;
}

/**
 * Geographical regions where the agency operates.
 */
export type Region = 'Costa del Sol' | 'Costa Blanca' | 'Costa Almeria' | 'Costa Calida' | 'All';

/**
 * Compliance standing for clinical staff.
 */
export type ComplianceStatus = 'Compliant' | 'Docs Expiring' | 'Non-Compliant' | 'Missing Docs';

/**
 * Professional employment classifications.
 */
export type EmploymentType = 'Employee' | 'Autónomo' | 'contract';

/**
 * Daily availability window for staff members.
 */
export interface StaffAvailability {
    day: string;
    isAvailable: boolean;
    startTime: string;
    endTime: string;
}

/**
 * Represents a clinical or professional training certification.
 */
export interface Training {
    id: string;
    name: string;
    completionDate: string;
    expiryDate?: string;
}

/**
 * A compliance-related document uploaded by a staff member.
 */
export interface StaffDocument {
    id: string;
    category: string;
    name: string;
    status: 'Verified' | 'Pending' | 'Rejected';
    expiryDate?: string;
}

/**
 * Represents a professional employment agreement.
 */
export interface Contract {
    id: string;
    createdAt: string;
    status: 'UPLOADED_PARSED' | 'READY_TO_SIGN' | 'SIGNED_PENDING_APPROVAL' | 'AWAITING_ACCOUNTANT_CONFIRMATION' | 'FILED_COMPLETED' | 'ARCHIVED';
    meta: any;
    signature?: any;
}

/**
 * An internal HR case or disciplinary matter.
 */
export interface HRCase {
    id: string;
    title: string;
    status: string;
}

/**
 * Single entry in the staff lifecycle audit log.
 */
export interface StaffAuditEntry {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    details: string;
}

/**
 * Detailed professional profile for nursing and care staff.
 */
export interface Staff {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    region: Region;
    status: string;
    complianceStatus: ComplianceStatus;
    phone: string;
    hourlyRate: number;
    startDate: string;
    address?: string;
    city?: string;
    nif?: string;
    socialSecurityNumber?: string;
    employmentType: EmploymentType;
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
        rcInsurance?: boolean;
    };
    availability: StaffAvailability[];
    documents: StaffDocument[];
    contracts?: Contract[];
    training: Training[];
    cases: HRCase[];
    auditTrail: StaffAuditEntry[];
    assignedClientIds?: string[];
    onboardingCompleted?: boolean;
    onboardingDate?: string;
}

/**
 * A time slot within a patient's weekly care requirement.
 */
export interface CareSlot {
    day: string;
    startTime: string;
    endTime: string;
    isActive: boolean;
}

/**
 * Access credentials and level for authorized family members.
 */
export interface FamilyMemberAccess {
    id: string;
    userId: string;
    name: string;
    email: string;
    relationship: string;
    accessLevel: 'View Only' | 'Clinical Access' | 'Full Access';
}

/**
 * Categories for clinical and administrative notes.
 */
export type CareNoteCategory = 'Clinical' | 'General' | 'Emergency' | 'Administrative';

/**
 * A structured note within a patient's clinical history.
 */
export interface CareNote {
    id: string;
    date: string;
    category: CareNoteCategory;
    content: string;
    isFlagged: boolean;
    createdBy: string;
}

/**
 * General purpose document reference.
 */
export interface Document {
    id: string;
    name: string;
    url: string;
}

/**
 * A specific task within a patient care plan.
 */
export interface CareTask {
    id: string;
    title: string;
    isCompleted: boolean;
}

/**
 * Detailed medical and administrative profile for a patient.
 */
export interface Client {
    id: string;
    firstName: string;
    lastName: string;
    region: Region;
    city: string;
    status: string;
    careLevel: string;
    primaryCondition: string;
    dob?: string;
    email?: string;
    phone?: string;
    address?: string;
    postalCode?: string;
    nationality?: string;
    nie?: string;
    billingType?: 'Private' | 'Insurance' | 'Subsidized';
    keySafeCode?: string;
    accessInstructions?: string;
    dnrStatus?: boolean;
    gpName?: string;
    gpClinic?: string;
    gpPhone?: string;
    medicalConditions: { name: string; status: string; severity?: string }[];
    medications: { name: string; dosage: string; frequency: string; active: boolean }[];
    allergies?: string[];
    emergencyContacts?: any[];
    familyAccess?: FamilyMemberAccess[];
    recentNotes?: CareNote[];
    documents?: Document[];
    careRequirement?: {
        serviceType: 'Visit' | 'Night Shift' | 'Live-in' | 'Nursing Procedure';
        startDate: string;
        weeklyPattern: CareSlot[];
    };
    careTasks?: CareTask[];
    invoices?: Invoice[];
}

/**
 * Status lifecycle for a clinical shift.
 */
export type ShiftStatus = 'Draft' | 'Sent' | 'Confirmed' | 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled' | 'ChangeRequested';

/**
 * Represents a scheduled or recorded clinical visit.
 */
export interface Shift {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    type: string;
    status: ShiftStatus;
    staffId?: string;
    clientId: string;
    auditLog: any[];
    changeReason?: string;
}

/**
 * Business expense recorded for auditing or reimbursement.
 */
export interface Expense {
    id: string;
    category: string;
    description: string;
    amount: number;
    taxRate: number;
    date: string;
    status: string;
    region: Region;
}

/**
 * Sales ledger item for billing patients.
 */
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
    lineItems: any[];
}

/**
 * Global system or platform alert.
 */
export interface PlatformNotification {
    id: string;
    title: string;
    message: string;
    type: string;
    createdAt: string;
    isRead: boolean;
}

/**
 * A single message within a communication thread.
 */
export interface Message {
    id: string;
    body: string;
    createdAt: string;
    type: 'USER' | 'SYSTEM';
    senderUserId?: string;
    senderName?: string;
    isUrgent?: boolean;
    attachments?: any[];
}

/**
 * A messaging thread between users or regarding a patient.
 */
export interface Conversation {
    id: string;
    type: 'DM' | 'CLIENT' | 'GROUP';
    title: string;
    clientId?: string;
    unreadCount: number;
    hasUrgentUnread?: boolean;
    lastMessage?: Message;
    sensitivity?: 'GENERAL' | 'MEDICAL';
    participantIds: string[];
}

/**
 * Corporate document stored in the central resource repository.
 */
export interface CentralDocument {
    id: string;
    name: string;
    title?: string;
    type: string;
    size: number;
    date: string;
    category: string;
    categoryKey: string;
    status: string;
    visibility: string;
    region: Region;
}

/**
 * Audit log entry for AI assistant interactions.
 */
export interface AIAuditLog {
    id: string;
    timestamp: string;
    user: string;
    query: string;
    responseTime: number;
}

/**
 * Example used for AI assistant few-shot prompting or testing.
 */
export interface AITrainingExample {
    id: string;
    userInput: string;
    idealResponse: string;
}

/**
 * Authoritative legal source reference for the AI grounding engine.
 */
export interface LegalSource {
    id: string;
    name: string;
    url: string;
    scope: string;
    priority: 'Primary' | 'Secondary';
    lastSynced?: string;
}

/**
 * Access policy for AI features based on role.
 */
export interface AIAccessControl {
    role: UserRole;
    accessLevel: string;
}

/**
 * Overall status of a specific clinical visit app session.
 */
export type VisitStatus = 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';

/**
 * Individual checklist item within a clinical visit.
 */
export interface VisitTaskItem {
    id: string;
    title: string;
    category: string;
    isRequired: boolean;
    isCompleted: boolean;
    completedAt?: string;
}

/**
 * Standard medication administration statuses.
 */
export type MARStatus = 'Given' | 'Refused' | 'Not Available' | 'Omitted';

/**
 * Entry in the Medication Administration Record for a visit.
 */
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

/**
 * Clinical or handover note recorded during a visit.
 */
export interface VisitNote {
    id: string;
    visitsId: string;
    type: 'General' | 'Clinical' | 'Handover' | 'Concern' | 'Family Update';
    content: string;
    isUrgent: boolean;
    createdBy: string;
    createdAt: string;
}

/**
 * Mobile app context for an active clinical visit.
 */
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
    checkIn?: { timestamp: string; method: string };
    checkOut?: { timestamp: string; method: string };
}

/**
 * Incident classification for safety reporting.
 */
export type IncidentSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type IncidentCategory = 'Clinical' | 'Fall' | 'Medication' | 'Behavioral' | 'Other';
