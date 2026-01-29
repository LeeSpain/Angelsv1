
import { Client, Staff, Shift, Region, StaffAvailability, AIAuditLog, Conversation, Message, CentralDocument, Invoice, Expense, CareSlot, HRCase, Training, StaffAuditEntry } from '../types';

const defaultWeeklyPattern: CareSlot[] = [
    { day: 'Monday', startTime: '09:00', endTime: '13:00', isActive: true },
    { day: 'Tuesday', startTime: '09:00', endTime: '13:00', isActive: true },
    { day: 'Wednesday', startTime: '09:00', endTime: '13:00', isActive: true },
    { day: 'Thursday', startTime: '09:00', endTime: '13:00', isActive: true },
    { day: 'Friday', startTime: '09:00', endTime: '13:00', isActive: true },
    { day: 'Saturday', startTime: '09:00', endTime: '13:00', isActive: false },
    { day: 'Sunday', startTime: '09:00', endTime: '13:00', isActive: false },
];

export const mockAILogs: AIAuditLog[] = [
    { id: 'log_1', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), user: 'Nicola Wakeman', prompt: 'Summarize the compliance status of the Costa Blanca team.', response: 'Analysis complete. 92% compliance detected.', tokensUsed: 450, model: 'Gemini 3.0 Pro' }
];

export const mockKnowledgeSources = [
    { id: 'k1', type: 'Clinical', name: 'Patient Care Records', count: 1420, updated: '5m ago', tokens: '1.2M', isExternal: false },
    { id: 'ext1', type: 'Law (BOE)', name: 'Boletín Oficial del Estado', url: 'https://www.boe.es', status: 'Authorized', isExternal: true }
];

export const mockClients: Client[] = [
    {
        id: 'c1',
        firstName: 'Arthur',
        lastName: 'Thompson',
        region: 'Costa del Sol',
        city: 'Marbella',
        status: 'Active',
        careLevel: 'High',
        primaryCondition: 'Dementia',
        careRequirement: {
            serviceType: 'Visit',
            weeklyPattern: [...defaultWeeklyPattern],
            startDate: '2025-01-01'
        },
        medicalConditions: [{ name: 'Alzheimer\'s', status: 'Active' }],
        medications: [{ name: 'Donepezil', dosage: '10mg', frequency: 'Daily', active: true }],
        allergies: ['Penicillin'],
        dnrStatus: true,
        address: 'Villa Rosa, Calle 5',
        keySafeCode: '1234',
        familyAccess: [],
        recentNotes: [],
        documents: [],
        careTasks: [],
        invoices: []
    }
];

const defaultAvailability: StaffAvailability[] = [
    { day: 'Monday', isAvailable: true, startTime: '08:00', endTime: '20:00' },
    { day: 'Tuesday', isAvailable: true, startTime: '08:00', endTime: '20:00' },
    { day: 'Wednesday', isAvailable: true, startTime: '08:00', endTime: '20:00' },
    { day: 'Thursday', isAvailable: true, startTime: '08:00', endTime: '20:00' },
    { day: 'Friday', isAvailable: true, startTime: '08:00', endTime: '20:00' },
    { day: 'Saturday', isAvailable: false, startTime: '08:00', endTime: '20:00' },
    { day: 'Sunday', isAvailable: false, startTime: '08:00', endTime: '20:00' },
];

export const mockStaff: Staff[] = [
    {
        id: 's1',
        firstName: 'Elena',
        lastName: 'Rodriguez',
        email: 'elena.r@angels.es',
        role: 'Registered Nurse',
        region: 'Costa del Sol',
        status: 'Active',
        complianceStatus: 'Compliant',
        employmentType: 'Employee',
        phone: '+34 600 000 001',
        nif: 'X1234567A',
        socialSecurityNumber: '29/1234567890',
        collegialNumber: 'COEM-282828',
        address: 'Av. Ricardo Soriano 12',
        city: 'Marbella',
        startDate: '2024-01-10',
        availability: defaultAvailability,
        hourlyRate: 22,
        maxWeeklyHours: 40,
        assignedClientIds: ['c1'],
        uniformSize: 'M',
        trousersSize: '40',
        bankDetails: {
            bankName: 'CaixaBank',
            accountHolder: 'Elena Rodriguez',
            iban: 'ES91 2100 0456 1200 9876 5432',
            swift: 'CAIXESMM'
        },
        emergencyContact: {
            name: 'Carlos Rodriguez',
            relationship: 'Spouse',
            phone: '+34 611 222 333'
        },
        vaccinations: {
            covid: true,
            covidDate: '2024-11-15',
            flu: true,
            fluDate: '2024-12-01',
            hepB: true,
            hepBDate: '2023-05-20'
        },
        complianceChecklist: {
            deliitosSexuales: true,
            prlTraining: true,
            foodHandlerCert: true,
            rcInsurance: false
        },
        documents: [
            { id: 'd1', name: 'NIE_Elena.pdf', type: 'PDF', date: '2024-01-01', category: 'ID (DNI/NIE)', status: 'Verified', visibility: 'Internal' },
            { id: 'd2', name: 'Nursing_Degree_Verified.pdf', type: 'PDF', date: '2024-01-01', category: 'Nursing Degree', status: 'Verified', visibility: 'Internal' }
        ],
        contracts: [],
        training: [
            { id: 't1', name: 'Advanced Life Support', completionDate: '2024-05-15', expiryDate: '2025-05-15', status: 'Completed' }
        ],
        cases: [],
        auditTrail: [
            { id: 'au1', timestamp: '2024-01-01', user: 'Nicola Wakeman', action: 'Account Created', details: 'Profile initialized via HQ' }
        ]
    }
];

export const mockShifts: Shift[] = [];
export const mockConversations: Conversation[] = [];
export const mockMessages: Record<string, Message[]> = {};

// --- COMPREHENSIVE RESOURCE VAULT ---
export const mockCompanyDocs: CentralDocument[] = [
    // HR & POLICIES
    { id: 'doc_pol_1', name: 'Angels_Code_of_Conduct_2025.pdf', title: 'Professional Code of Conduct', type: 'PDF', size: 1200000, date: '2025-01-10', category: 'HR & Personnel', categoryKey: 'hr', status: 'Official', visibility: 'Internal', region: 'All' },
    { id: 'doc_pol_2', name: 'GDPR_Data_Protection_Policy.pdf', title: 'GDPR & LOPDGDD Compliance', type: 'PDF', size: 850000, date: '2025-01-05', category: 'HR & Personnel', categoryKey: 'hr', status: 'Official', visibility: 'Internal', region: 'All' },
    { id: 'doc_pol_3', name: 'Staff_Handbook_V4.pdf', title: 'Angels Staff Handbook', type: 'PDF', size: 4500000, date: '2025-01-01', category: 'HR & Personnel', categoryKey: 'hr', status: 'Official', visibility: 'Internal', region: 'All' },
    
    // CLINICAL TEMPLATES
    { id: 'doc_clin_1', name: 'Care_Plan_Template_Blank.docx', title: 'Master Care Plan Template', type: 'DOCX', size: 45000, date: '2024-12-15', category: 'Clinical Records', categoryKey: 'clinical', status: 'Template', visibility: 'Internal', region: 'All' },
    { id: 'doc_clin_2', name: 'Incident_Report_Form_Digital.pdf', title: 'Incident Reporting Protocol', type: 'PDF', size: 210000, date: '2025-01-20', category: 'Clinical Records', categoryKey: 'clinical', status: 'Official', visibility: 'Internal', region: 'All' },
    { id: 'doc_clin_3', name: 'Medication_MAR_Chart_Sample.pdf', title: 'MAR Chart Standard', type: 'PDF', size: 150000, date: '2024-11-20', category: 'Clinical Records', categoryKey: 'clinical', status: 'Guidance', visibility: 'Internal', region: 'All' },

    // LEGAL & CORPORATE
    { id: 'doc_leg_1', name: 'Angels_Nursing_CIF_Verification.pdf', title: 'Agency Tax ID (CIF)', type: 'PDF', size: 320000, date: '2024-01-01', category: 'Corporate Legal', categoryKey: 'legal', status: 'Official', visibility: 'Internal', region: 'All' },
    { id: 'doc_leg_2', name: 'Liability_Insurance_Certificate_2025.pdf', title: 'Professional Liability Policy', type: 'PDF', size: 540000, date: '2025-01-01', category: 'Corporate Legal', categoryKey: 'legal', status: 'Official', visibility: 'Internal', region: 'All' },
    
    // REGIONAL SPECIFIC
    { id: 'doc_reg_1', name: 'Malaga_Health_Authority_License.pdf', title: 'Junta de Andalucía License', type: 'PDF', size: 1100000, date: '2024-05-15', category: 'Corporate Legal', categoryKey: 'legal', status: 'Official', visibility: 'Internal', region: 'Costa del Sol' },
    { id: 'doc_reg_2', name: 'Alicante_Regional_Contact_List.pdf', title: 'Costa Blanca Emergency POCs', type: 'PDF', size: 85000, date: '2025-02-01', category: 'Internal Administration', categoryKey: 'policies', status: 'Official', visibility: 'Internal', region: 'Costa Blanca' }
];

export const getMockCentralDocuments = (): CentralDocument[] => mockCompanyDocs;
export const mockExpenses: Expense[] = [];
export const ALL_INVOICES: Invoice[] = [];
export const mockAnnouncements: any[] = [];
