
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
// Added 'Scheduled' to fix comparison errors in Dashboard.tsx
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

export interface ClientCareRequirement {
    serviceType: 'Visit' | 'Night Shift' | 'Live-in' | 'Nursing Procedure';
    visitsPerWeek: number;
    durationHours: number;
    preferredTimeSlots?: string[]; // e.g. ["09:00", "17:00"]
}

// --- CLIENT ---
// Added missing interfaces used in ClientProfile and ClientOnboarding
export interface CareNote {
    id: string;
    date: string;
    category: string;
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
    careRequirement?: ClientCareRequirement;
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

// --- STAFF ---
export interface StaffAvailability {
    day: string;
    isAvailable: boolean;
    startTime: string;
    endTime: string;
}

// Added StaffDocument and Contract interfaces used in Staff and ContractManager
export interface StaffDocument {
    id: string;
    name: string;
    type: string;
    date: string;
    category: string;
    status: string;
    visibility: string;
}

export interface Contract {
    id: string;
    staffId: string;
    createdAt: string;
    status: 'UPLOADED_PARSED' | 'READY_TO_SIGN' | 'SIGNED_PENDING_APPROVAL' | 'AWAITING_ACCOUNTANT_CONFIRMATION' | 'FILED_COMPLETED' | 'ARCHIVED';
    meta: {
        contractType: string;
        startDate: string;
        grossSalaryYearly?: number;
        category?: string;
        hoursPerWeek?: number;
    };
    signature?: any;
}

export interface Staff {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    region: Region;
    status: 'Active' | 'Suspended' | 'On Leave';
    complianceStatus: 'Compliant' | 'Non-Compliant' | 'Docs Expiring';
    phone: string;
    nif?: string;
    socialSecurityNumber?: string;
    address?: string;
    city?: string;
    availability: StaffAvailability[];
    hourlyRate?: number;
    assignedClientIds: string[];
    contractType?: string;
    startDate?: string;
    uniformSize?: string;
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
        flu: boolean;
        hepB: boolean;
    };
    documents: StaffDocument[];
    contracts: Contract[];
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

// Added missing members to fix Documents and Billing dashboard errors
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
