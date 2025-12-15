
import { Contract, Client, Staff, Shift, Expense, CentralDocument, PayrollRun, Invoice } from '../types';

export const mockContracts: Contract[] = [
    {
        id: 'con_1',
        staffId: 's1',
        status: 'FILED_COMPLETED',
        version: 1,
        createdAt: '2020-05-15',
        originalPdfUrl: '#',
        signedPdfUrl: '#',
        evidencePackUrl: '#',
        meta: {
            contractType: 'Indefinido',
            startDate: '2020-05-15',
            grossSalaryYearly: 24000,
            category: 'Enfermera',
            hoursPerWeek: 40
        }
    },
    {
        id: 'con_2',
        staffId: 's2',
        status: 'READY_TO_SIGN',
        version: 1,
        createdAt: '2023-10-25',
        originalPdfUrl: '#',
        meta: {
            contractType: 'Temporal',
            startDate: '2023-11-01',
            grossSalaryYearly: 18000,
            category: 'Auxiliar de Enfermería',
            hoursPerWeek: 20
        }
    },
    {
        id: 'con_3',
        staffId: 's3',
        status: 'AWAITING_ACCOUNTANT_CONFIRMATION',
        version: 1,
        createdAt: '2023-10-28',
        originalPdfUrl: '#',
        signedPdfUrl: '#',
        meta: {
            contractType: 'Indefinido',
            startDate: '2023-11-05',
            grossSalaryYearly: 26000,
            category: 'Senior Carer',
            hoursPerWeek: 40
        },
        signature: {
            signedAt: '2023-10-29T10:00:00Z',
            signerIp: '127.0.0.1',
            otpVerified: true,
            otpMethod: 'SMS',
            consentText: 'Signed via Angels Nursing Platform',
            originalHash: 'hash_123',
            signedHash: 'hash_456',
            auditLogId: 'audit_789'
        }
    }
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
        medicalConditions: [
            { name: 'Alzheimer\'s', diagnosedDate: '2019-04-12', status: 'Active', severity: 'Moderate' },
            { name: 'Hypertension', diagnosedDate: '2015-08-20', status: 'Active', severity: 'Low' }
        ],
        medications: [
            { name: 'Donepezil', dosage: '10mg', frequency: 'Daily', route: 'Oral', active: true },
            { name: 'Amlodipine', dosage: '5mg', frequency: 'Daily', route: 'Oral', active: true }
        ],
        allergies: ['Penicillin'],
        dnrStatus: true,
        address: 'Villa Rosa, Calle 5',
        postalCode: '29600',
        dob: '1945-06-15',
        gender: 'Male',
        nationality: 'British',
        nie: 'X1234567A',
        emergencyContacts: [
            { name: 'Sarah Thompson', relationship: 'Daughter', phone: '+34 600 111 222' }
        ],
        familyAccess: [],
        recentNotes: [
            { id: 'n1', date: '2023-10-25', author: 'Elena R.', content: 'Arthur was agitated this morning.', category: 'Clinical', isFlagged: false },
            { id: 'n2', date: '2023-10-24', author: 'Dr. Connor', content: 'Medication review completed.', category: 'Medical', isFlagged: false }
        ],
        documents: [
            { id: 'd1', name: 'Care Plan 2023.pdf', type: 'PDF', date: '2023-01-15', category: 'Care Plan', status: 'Active', visibility: 'Internal', department: 'Clinical' },
            { id: 'd2', name: 'DNR Form.pdf', type: 'PDF', date: '2023-01-15', category: 'Legal', status: 'Active', visibility: 'Internal', department: 'Legal' }
        ],
        careTasks: [
            { id: 'ct1', description: 'Morning Hygiene', frequency: 'Daily', mandatory: true },
            { id: 'ct2', description: 'Medication Administration', frequency: 'Daily', mandatory: true }
        ],
        billingType: 'Private',
        invoices: [
            { id: 'inv1', number: 'ANC-2023-1001', clientId: 'c1', date: '2023-10-01', dueDate: '2023-10-31', status: 'Paid', type: 'Standard', lineItems: [], subtotal: 2000, taxRate: 0, taxAmount: 0, total: 2000 }
        ],
        keySafeCode: '1234',
        accessInstructions: 'Side gate is open.'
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
        medicalConditions: [
            { name: 'Hip Replacement Recovery', diagnosedDate: '2023-09-10', status: 'Active', severity: 'Medium' }
        ],
        medications: [
            { name: 'Paracetamol', dosage: '1g', frequency: 'Q4H PRN', route: 'Oral', active: true }
        ],
        allergies: [],
        dnrStatus: false,
        address: 'Calle Mayor 12',
        postalCode: '03001',
        dob: '1950-11-20',
        gender: 'Female',
        nationality: 'Spanish',
        nie: '12345678Z',
        emergencyContacts: [],
        familyAccess: [],
        recentNotes: [],
        documents: [],
        careTasks: [],
        billingType: 'Insurance',
        invoices: []
    }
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
        contractType: 'Indefinido',
        startDate: '2020-05-15',
        qualifications: [
            { id: 'q1', name: 'Nursing Degree', status: 'Valid', issuer: 'University of Malaga', expiryDate: '' },
            { id: 'q2', name: 'First Aid', status: 'Valid', issuer: 'Red Cross', expiryDate: '2024-12-31' }
        ],
        leaveRequests: [],
        assignedClientIds: ['c1'],
        documents: [
            { id: 'sd1', name: 'Passport.pdf', type: 'PDF', date: '2020-05-10', category: 'ID / Passport', status: 'Active', visibility: 'Internal', department: 'HR' },
            { id: 'sd2', name: 'Contract Signed.pdf', type: 'PDF', date: '2020-05-15', category: 'Contract', status: 'Active', visibility: 'Internal', department: 'HR' }
        ],
        availability: [],
        hourlyRate: 18.50,
        contracts: [mockContracts[0]],
        nif: '12345678A',
        socialSecurityNumber: '29/12345678',
        bankDetails: { bankName: 'BBVA', accountHolder: 'Elena Rodriguez', iban: 'ES91 0000 0000 0000', swift: 'BBVAESMM' }
    },
    {
        id: 's2',
        firstName: 'David',
        lastName: 'Miller',
        email: 'david.m@angels.es',
        role: 'Care Assistant',
        region: 'Costa Blanca',
        status: 'Active',
        complianceStatus: 'Docs Expiring',
        phone: '+34 600 000 002',
        contractType: 'Temporal',
        startDate: '2023-01-10',
        qualifications: [],
        leaveRequests: [],
        assignedClientIds: ['c2'],
        documents: [],
        availability: [],
        hourlyRate: 12.00,
        contracts: [mockContracts[1]]
    }
];

export const mockShifts: Shift[] = [
    { id: 'sh1', date: new Date().toISOString().split('T')[0], startTime: '09:00', endTime: '13:00', type: 'Visit', status: 'Scheduled', staffId: 's1', clientId: 'c1' },
    { id: 'sh2', date: new Date().toISOString().split('T')[0], startTime: '14:00', endTime: '18:00', type: 'Visit', status: 'Scheduled', staffId: 's2', clientId: 'c2' },
    { id: 'sh3', date: '2023-11-01', startTime: '20:00', endTime: '08:00', type: 'Night Shift', status: 'Scheduled', staffId: 's1', clientId: 'c1' }
];

export const mockExpenses: Expense[] = [
    { id: 'ex1', category: 'Supplies', description: 'Medical Gloves', amount: 45.50, taxRate: 21, date: '2023-10-20', status: 'Paid', region: 'Costa del Sol' },
    { id: 'ex2', category: 'Travel', description: 'Fuel Allowance - Oct', amount: 120.00, taxRate: 21, date: '2023-10-28', status: 'Pending', region: 'Costa Blanca' }
];

export const mockCompanyDocs: CentralDocument[] = [
    { id: 'cd1', name: 'Staff Handbook 2024.pdf', title: 'Staff Handbook', type: 'PDF', category: 'Policies', department: 'HR', visibility: 'Staff', status: 'Active', date: '2023-09-01', uploadDate: '2023-09-01', region: 'All', version: 2 },
    { id: 'cd2', name: 'GDPR Policy.pdf', title: 'Data Protection Policy', type: 'PDF', category: 'Data Protection', department: 'Legal', visibility: 'Internal', status: 'Active', date: '2023-01-01', uploadDate: '2023-01-01', region: 'All', version: 1 }
];

export const mockPayroll: PayrollRun[] = [
    { id: 'pay_oct_23', month: 'October 2023', status: 'SUBMITTED', totalAmount: 45000, staffCount: 25 },
    { id: 'pay_sep_23', month: 'September 2023', status: 'PAID', totalAmount: 44200, staffCount: 24 }
];

export const getMockCentralDocuments = () => mockCompanyDocs;

// Generate ALL_INVOICES for Dashboard aggregation
export const ALL_INVOICES: Invoice[] = mockClients.flatMap(c => c.invoices.map(i => ({...i, clientName: c.firstName + ' ' + c.lastName, clientRegion: c.region})));
