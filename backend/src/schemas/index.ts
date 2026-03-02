import { z } from 'zod';

// ---------------------------------------------------------------------------
// Auth Schemas
// ---------------------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().email('A valid email address is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const setupSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('A valid email address is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

// ---------------------------------------------------------------------------
// Client Schemas
// ---------------------------------------------------------------------------
export const createClientSchema = z.object({
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  region: z.string().min(1, 'Region is required.'),
  city: z.string().optional(),
  status: z.string().optional(),
  careLevel: z.string().optional(),
  primaryCondition: z.string().optional(),
  address: z.string().optional(),
  postalCode: z.string().optional(),
  dob: z.string().optional(),
  gender: z.string().optional(),
  billingType: z.string().optional(),
  medicalConditions: z.array(z.object({
    name: z.string(),
    status: z.string(),
  })).optional(),
  medications: z.array(z.any()).optional(),
  allergies: z.array(z.string()).optional(),
  dnrStatus: z.boolean().optional(),
  emergencyContacts: z.array(z.any()).optional(),
  familyAccess: z.array(z.any()).optional(),
});

// ---------------------------------------------------------------------------
// Staff Schemas
// ---------------------------------------------------------------------------
export const createStaffSchema = z.object({
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  email: z.string().email('A valid email address is required.'),
  role: z.string().min(1, 'Role is required.'),
  region: z.string().min(1, 'Region is required.'),
  status: z.string().optional(),
  phone: z.string().optional(),
  hourlyRate: z.number().positive().optional(),
  employmentType: z.string().optional(),
});

export const updateStaffSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  role: z.string().optional(),
  region: z.string().optional(),
  status: z.string().optional(),
  phone: z.string().optional(),
  hourlyRate: z.number().positive().optional(),
  employmentType: z.string().optional(),
  complianceStatus: z.string().optional(),
  onboardingCompleted: z.boolean().optional(),
  onboardingDate: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  bankDetails: z.any().optional(),
  availability: z.array(z.any()).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update.',
});

// ---------------------------------------------------------------------------
// Shift Schema
// ---------------------------------------------------------------------------
export const createShiftSchema = z.object({
  date: z.string().min(1, 'Date is required.'),
  startTime: z.string().min(1, 'Start time is required.'),
  endTime: z.string().min(1, 'End time is required.'),
  type: z.string().optional(),
  status: z.string().optional(),
  staffId: z.string().min(1, 'Staff ID is required.'),
  clientId: z.string().min(1, 'Client ID is required.'),
});

// ---------------------------------------------------------------------------
// Expense Schema
// ---------------------------------------------------------------------------
export const createExpenseSchema = z.object({
  supplierId: z.string().optional(),
  supplierName: z.string().min(1, 'Supplier name is required.'),
  category: z.string().min(1, 'Category is required.'),
  description: z.string().min(1, 'Description is required.'),
  netAmount: z.number().nonnegative('Net amount must be non-negative.'),
  taxAmount: z.number().nonnegative().optional(),
  taxRate: z.number().nonnegative().optional(),
  totalAmount: z.number().nonnegative('Total amount must be non-negative.'),
  date: z.string().min(1, 'Date is required.'),
  dueDate: z.string().optional(),
  status: z.string().optional(),
  region: z.string().optional(),
  costCentre: z.object({
    region: z.string(),
    department: z.string(),
    serviceType: z.string(),
  }).optional(),
  approvalLog: z.array(z.any()).optional(),
});

// ---------------------------------------------------------------------------
// Public / Contact Schema
// ---------------------------------------------------------------------------
export const contactSubmissionSchema = z.object({
  fullName: z.string().min(1, 'Full name is required.'),
  email: z.string().email('A valid email address is required.'),
  phone: z.string().optional(),
  region: z.string().optional(),
  serviceInterest: z.string().optional(),
  message: z.string().min(1, 'Message is required.'),
  source: z.string().optional(),
  createdAt: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Messaging Schema
// ---------------------------------------------------------------------------
export const sendMessageSchema = z.object({
  text: z.string().min(1, 'Message text is required.'),
});
