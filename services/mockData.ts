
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
    },
    {
        id: 'c2',
        firstName: 'Maria',
        lastName: 'Garcia',
        region: 'Costa Blanca',
        city: 'Alicante',
        status: 'Active',
        careLevel: 'Medium',
        primaryCondition: 'Post-Op Recovery',
        careRequirement: {
            serviceType: 'Nursing Procedure',
            weeklyPattern: defaultWeeklyPattern.map(s => s.day === 'Monday' || s.day === 'Wednesday' || s.day === 'Friday' ? { ...s, isActive: true } : { ...s, isActive: false }),
            startDate: '2025-02-15'
        },
        medicalConditions: [{ name: 'Hip Replacement', status: 'Active' }],
        medications: [],
        allergies: [],
        dnrStatus: false,
        address: 'Calle Mayor 12',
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
        socialSecurityNumber: '291234567890',
        startDate: '2024-01-10',
        city: 'Marbella',
        availability: defaultAvailability,
        hourlyRate: 22,
        maxWeeklyHours: 40,
        assignedClientIds: ['c1'],
        documents: [
            { id: 'd1', name: 'NIE_Elena.pdf', type: 'PDF', date: '2024-01-01', category: 'ID (DNI/NIE)', status: 'Verified', visibility: 'Internal' },
            { id: 'd2', name: 'Nursing_Degree.pdf', type: 'PDF', date: '2024-01-01', category: 'Nursing Degree', status: 'Verified', visibility: 'Internal' }
        ],
        contracts: [
            { id: 'con1', staffId: 's1', createdAt: '2024-01-05', status: 'Active', type: 'Employee', startDate: '2024-01-10', meta: { contractType: 'Indefinido', startDate: '2024-01-10', grossSalaryYearly: 28000 } }
        ],
        training: [
            { id: 't1', name: 'BLS & CPR Refresh', completionDate: '2024-05-15', expiryDate: '2025-05-15', status: 'Completed' }
        ],
        cases: [],
        auditTrail: [
            { id: 'au1', timestamp: '2024-01-01', user: 'Nicola Wakeman', action: 'Account Created', details: 'Initial onboarding via recruitment hub.' }
        ]
    },
    {
        id: 's2',
        firstName: 'David',
        lastName: 'Miller',
        email: 'david.m@angels.es',
        role: 'Care Assistant',
        region: 'Costa Blanca',
        status: 'Active',
        complianceStatus: 'Non-Compliant',
        employmentType: 'Autónomo',
        phone: '+34 600 000 002',
        nif: 'Y9876543B',
        socialSecurityNumber: '031234567890',
        startDate: '2024-03-20',
        city: 'Alicante',
        availability: defaultAvailability,
        hourlyRate: 15,
        maxWeeklyHours: 20,
        assignedClientIds: ['c2'],
        documents: [],
        contracts: [],
        training: [],
        cases: [
            { id: 'case1', type: 'Absence', title: 'Unplanned Absence', description: 'Failed to attend shift for Maria Garcia without prior notice.', status: 'Open', date: '2025-02-10', owner: 'Nicola Wakeman', attachments: [], notes: ['Investigating transport issues.'] }
        ],
        auditTrail: []
    }
];

export const mockShifts: Shift[] = [
    { 
        id: 'sh1', 
        date: new Date().toISOString().split('T')[0], 
        startTime: '09:00', 
        endTime: '11:00', 
        type: 'Visit', 
        status: 'Confirmed', 
        staffId: 's1', 
        clientId: 'c1',
        auditLog: [
            { action: 'Created', userId: 'u1', userName: 'Admin', timestamp: new Date().toISOString() }
        ]
    }
];

export const mockConversations: Conversation[] = [];
export const mockMessages: Record<string, Message[]> = {};
export const mockCompanyDocs: CentralDocument[] = [];
export const getMockCentralDocuments = (): CentralDocument[] => [];
export const mockExpenses: Expense[] = [];
export const ALL_INVOICES: Invoice[] = [];
export const mockAnnouncements: any[] = [];
