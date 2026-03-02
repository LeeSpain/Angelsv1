
import { Client, Staff, Shift, Region, StaffAvailability, AIAuditLog, Conversation, Message, CentralDocument, Invoice, Expense, CareSlot, HRCase, Training, StaffAuditEntry, LegalSource } from '../types';

/**
 * Mock patient registry for testing and development.
 */
export const mockClients: Client[] = [
    {
        id: 'c1', firstName: 'Arthur', lastName: 'Thompson', region: 'Costa del Sol', city: 'Marbella', status: 'Active', careLevel: 'High', primaryCondition: 'Dementia',
        address: 'Villa Rosa, Calle 5', postalCode: '29600', dob: '1945-06-15', nationality: 'British', nie: 'X1234567A', billingType: 'Private',
        medicalConditions: [{ name: 'Hypertension', status: 'Active' }], medications: [], allergies: ['Penicillin'], dnrStatus: true,
        emergencyContacts: [], familyAccess: [], recentNotes: [], documents: [], careTasks: [], invoices: [],
        // Fix: Added missing required fields email and phone
        email: 'arthur.t@example.com', phone: '+34 600 001'
    },
    {
        id: 'c2', firstName: 'Margaret', lastName: 'Smith', region: 'Costa Blanca', city: 'Alicante', status: 'Active', careLevel: 'Medium', primaryCondition: 'Post-Op Recovery',
        address: 'Apt 4B, Res. Palmeras', postalCode: '03001', dob: '1952-11-22', nationality: 'British', nie: 'Y7654321B', billingType: 'Insurance',
        medicalConditions: [{ name: 'Diabetes Type 2', status: 'Active' }], medications: [], allergies: [], dnrStatus: false,
        emergencyContacts: [], familyAccess: [], recentNotes: [], documents: [], careTasks: [], invoices: [],
        // Fix: Added missing required fields email and phone
        email: 'margaret.s@example.com', phone: '+34 600 002'
    }
];

/**
 * Mock clinical staff registry.
 */
export const mockStaff: Staff[] = [
    { 
        id: 's1', firstName: 'Elena', lastName: 'Rodriguez', email: 'elena.r@angels.es', role: 'Registered Nurse', region: 'Costa del Sol', status: 'Active', complianceStatus: 'Compliant', phone: '+34 600 000 001', hourlyRate: 18.5, startDate: '2023-01-10', employmentType: 'contract', 
        availability: [
            { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
            { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
            { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
            { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
            { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '17:00' }
        ], 
        // Fix: Removed Proxycases which does not exist on type Staff
        documents: [], training: [], 
        auditTrail: [
            { id: 'a1', timestamp: '2024-01-15T10:00:00Z', user: 'Nicola Wakeman', action: 'Compliance Review', details: 'Dossier fully verified for clinical placement.' },
            { id: 'a2', timestamp: '2023-01-10T09:00:00Z', user: 'System', action: 'Account Created', details: 'Initial onboarding via Recruitment Hub.' }
        ], 
        assignedClientIds: ['c1'], nif: 'X1122334K',
        complianceChecklist: {
            prlTraining: true,
            deliitosSexuales: true,
            foodHandlerCert: true,
            rcInsurance: true
        },
        vaccinations: {
            covid: true, covidDate: '2023-12-01',
            flu: true, fluDate: '2024-10-15',
            hepB: true, hepBDate: '2022-05-20'
        },
        uniformSize: 'M', trousersSize: 'M',
        cases: []
    },
    { 
        id: 's2', firstName: 'Sarah', lastName: 'Evans', email: 'wakemanlee20@gmail.com', role: 'Lead Nurse', region: 'Costa Blanca', status: 'Active', complianceStatus: 'Compliant', phone: '+34 600 000 002', hourlyRate: 22.0, startDate: '2022-05-15', employmentType: 'Employee', 
        availability: [
            { day: 'Monday', isAvailable: true, startTime: '08:00', endTime: '16:00' },
            { day: 'Wednesday', isAvailable: true, startTime: '08:00', endTime: '16:00' },
            { day: 'Friday', isAvailable: true, startTime: '08:00', endTime: '16:00' }
        ], 
        // Fix: Removed Proxycases which does not exist on type Staff
        documents: [], training: [], 
        auditTrail: [
            { id: 'a3', timestamp: '2024-02-01T14:20:00Z', user: 'HQ Admin', action: 'Promotion', details: 'Promoted to Lead Nurse for Alicante Region.' }
        ], 
        assignedClientIds: ['c2'], nif: 'Y9988776M',
        complianceChecklist: {
            prlTraining: true,
            deliitosSexuales: true,
            foodHandlerCert: false,
            rcInsurance: true
        },
        cases: []
    }
];

/**
 * Mock scheduled clinical shifts.
 */
export const mockShifts: Shift[] = [
    { id: 'sh1', date: new Date().toISOString().split('T')[0], startTime: '09:00', endTime: '13:00', type: 'Visit', status: 'Scheduled', staffId: 's1', clientId: 'c1', auditLog: [] }
];

/**
 * Mock business expenses.
 */
export const mockExpenses: Expense[] = [
    // Fix: Corrected category 'Supplies' to 'Direct Cost: Clinical Supplies' and added missing required fields for Expense type
    { 
        id: 'ex1', 
        supplierId: 'sup1',
        supplierName: 'Clinical Supplies S.L.',
        category: 'Direct Cost: Clinical Supplies', 
        description: 'Medical Gloves', 
        netAmount: 37.60,
        taxAmount: 7.90,
        taxRate: 21, 
        totalAmount: 45.50,
        date: '2023-10-20', 
        dueDate: '2023-11-20',
        status: 'Paid', 
        region: 'Costa del Sol',
        costCentre: { region: 'Costa del Sol', department: 'Operations', serviceType: 'Home Care' },
        approvalLog: []
    }
];

/**
 * Master invoice history.
 */
export const ALL_INVOICES: Invoice[] = [
    // Fix: Added missing required property balanceRemaining
    { id: 'inv1', number: 'ANC-2025-1001', clientId: 'c1', clientName: 'Arthur Thompson', clientRegion: 'Costa del Sol', date: '2025-01-01', dueDate: '2025-01-15', status: 'Paid', type: 'Service', taxRate: 21, subtotal: 100, taxAmount: 21, total: 121, balanceRemaining: 0, lineItems: [] }
];

/**
 * Mock messaging threads.
 */
export const mockConversations: Conversation[] = [
    { id: 'conv1', type: 'CLIENT', title: 'Arthur Thompson (Thread)', clientId: 'c1', unreadCount: 0, participantIds: ['u1', 's1'], sensitivity: 'MEDICAL' }
];

export const mockMessages: Message[] = [];

/**
 * Corporate document reference list.
 */
export const mockCompanyDocs: CentralDocument[] = [];

/**
 * AI interaction audit logs.
 */
export const mockAILogs: AIAuditLog[] = [];

/**
 * Returns mock repository of central agency assets.
 */
export const getMockCentralDocuments = (): CentralDocument[] => [
    { id: 'doc1', name: 'Employee_Handbook_2025', title: 'Employee Handbook 2025', type: 'PDF', size: 1024 * 450, date: '2025-01-01', category: 'Policies', categoryKey: 'policies', status: 'Verified', visibility: 'Internal', region: 'All' },
    { id: 'doc2', name: 'Clinical_Guidelines_v2', title: 'Clinical Guidelines v2', type: 'PDF', size: 1024 * 800, date: '2024-12-15', category: 'Policies', categoryKey: 'policies', status: 'Verified', visibility: 'Internal', region: 'All' }
];

/**
 * Knowledge sources for the RAG engine.
 */
export const mockKnowledgeSources = [
    { id: 'k1', type: 'Clinical', name: 'Patient Care Records', count: 1420, updated: '5m ago', tokens: '1.2M', isExternal: false },
    { id: 'ext1', type: 'Law (BOE)', name: 'Boletín Oficial del Estado', url: 'https://www.boe.es', status: 'Authorized', isExternal: true },
    { id: 'ext2', type: 'Regulation', name: 'AEPD Data Protection', url: 'https://www.aepd.es', status: 'Authorized', isExternal: true },
    { id: 'ext3', type: 'Employment', name: 'SEPE Contracts Registry', url: 'https://www.sepe.es', status: 'Authorized', isExternal: true }
];

/**
 * Spanish legal authority grounding points.
 */
export const mockLegalSources: LegalSource[] = [
    { id: 'ls1', name: 'Boletín Oficial del Estado (BOE)', url: 'https://www.boe.es', scope: 'Constitutional & National Law', priority: 'Primary' },
    { id: 'ls2', name: 'Agencia Española de Protección de Datos (AEPD)', url: 'https://www.aepd.es', scope: 'GDPR & Privacy (LOPDGDD)', priority: 'Primary' },
    { id: 'ls3', name: 'Ministerio de Trabajo y Economía Social (MITES)', url: 'https://www.mites.gob.es', scope: 'Employment & Labor Law', priority: 'Primary' },
    { id: 'ls4', name: 'Servicio Público de Empleo Estatal (SEPE)', url: 'https://www.sepe.es', scope: 'Contracts & Unemployment', priority: 'Secondary' },
    { id: 'ls5', name: 'Tesorería General de la Seguridad Social (TGSS)', url: 'https://www.seg-social.es', scope: 'Social Security & Contributions', priority: 'Primary' },
    { id: 'ls6', name: 'Ministerio de Sanidad', url: 'https://www.sanidad.gob.es', scope: 'National Healthcare Framework', priority: 'Secondary' },
    { id: 'ls7', name: 'Junta de Andalucía (Health & Social Care)', url: 'https://www.juntadeandalucia.es', scope: 'Regional Licensing & Inspections', priority: 'Primary' },
    { id: 'ls8', name: 'Consejo General de Enfermería', url: 'https://www.consejogeneralenfermeria.org', scope: 'Professional Nursing Regulation', priority: 'Secondary' },
    { id: 'ls9', name: 'Ministerio de Justicia', url: 'https://www.mjusticia.gob.es', scope: 'Criminal Records & Delitos Sexuales', priority: 'Primary' }
];
