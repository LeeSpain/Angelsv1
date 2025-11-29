export type UserRole = 'super_admin' | 'admin' | 'regional_manager' | 'lead_nurse' | 'scheduler' | 'nurse' | 'carer' | 'family_member';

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
  type: 'PDF' | 'Image';
  date: string;
  category: 'Legal' | 'Medical' | 'Contract' | 'ID' | 'Certification';
  expiryDate?: string;
  url?: string;
}

export interface CareTask {
  id: string;
  description: string;
  frequency: string;
  mandatory: boolean;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  status: 'Paid' | 'Overdue' | 'Sent' | 'Draft';
  pdfUrl?: string;
  
  // Financials
  subtotal: number;
  taxRate: number; // IVA %
  taxAmount: number;
  total: number; // amount
  
  // Spanish Compliance
  recipientNif?: string;
  issuerCif?: string;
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
  startDate: string;
  address?: string;
  city?: string;

  // Extended
  qualifications: StaffQualification[];
  leaveRequests: StaffLeave[];
  assignedClientIds: string[]; // Clients where they are key carer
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