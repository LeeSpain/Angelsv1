
import { Client, Staff, Shift, Region, StaffAvailability, AIAuditLog, Conversation, Message, CentralDocument, Invoice, Expense } from '../types';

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
            visitsPerWeek: 5,
            durationHours: 2,
            preferredTimeSlots: ["09:00"]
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
            visitsPerWeek: 3,
            durationHours: 1,
            preferredTimeSlots: ["11:00"]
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
        phone: '+34 600 000 001',
        availability: defaultAvailability,
        hourlyRate: 22,
        assignedClientIds: ['c1'],
        documents: [],
        contracts: []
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
        phone: '+34 600 000 002',
        availability: defaultAvailability,
        hourlyRate: 15,
        assignedClientIds: ['c2'],
        documents: [],
        contracts: []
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
// Added getMockCentralDocuments to fix Documents.tsx error
export const getMockCentralDocuments = (): CentralDocument[] => [];
// Added mockExpenses to fix api.ts error
export const mockExpenses: Expense[] = [];
export const ALL_INVOICES: Invoice[] = [];
export const mockAnnouncements: any[] = [];
