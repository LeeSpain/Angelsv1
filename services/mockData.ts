import { Contract, Client, Staff, Shift, Expense, CentralDocument, PayrollRun, Invoice, StaffAvailability, Announcement, Conversation, Message } from '../types';

const defaultAvailability: StaffAvailability[] = [
    { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
    { day: 'Saturday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
    { day: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
];

export const mockAnnouncements: Announcement[] = [
    {
        id: 'ann_1',
        title: 'New Uniform Policy',
        content: 'Please ensure you are wearing the new ID badges visible at all times during visits.',
        date: new Date().toISOString().split('T')[0],
        author: 'HR Dept',
        priority: 'High',
        type: 'General',
        region: 'All',
        status: 'Open'
    },
    {
        id: 'ann_2',
        title: 'Training Session: Manual Handling',
        content: 'Mandatory refresher on Zoom next Tuesday at 14:00.',
        date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
        author: 'Training Team',
        priority: 'Medium',
        type: 'General',
        region: 'All',
        status: 'Open'
    },
    {
        id: 'ann_3',
        title: 'Shift Cover Needed: Arthur T.',
        content: 'Immediate cover needed. Mornings 09:00-11:00 Mon-Fri. Client requires 2-person assist.',
        date: new Date().toISOString().split('T')[0],
        author: 'Scheduler',
        priority: 'High',
        type: 'Opportunity',
        region: 'Costa del Sol',
        linkedClientId: 'c1',
        locationLabel: 'Marbella (Golden Mile)',
        status: 'Open'
    }
];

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
    },
    {
        id: 'c3',
        firstName: 'Jean',
        lastName: 'Dupont',
        region: 'Costa Almeria',
        city: 'Mojacar',
        status: 'Assessment',
        careLevel: 'Low',
        primaryCondition: 'Elderly Support',
        medicalConditions: [],
        medications: [],
        allergies: [],
        dnrStatus: false,
        address: 'Pueblo Luna 42',
        postalCode: '04638',
        dob: '1940-03-12',
        gender: 'Male',
        nationality: 'French',
        emergencyContacts: [],
        familyAccess: [],
        recentNotes: [],
        documents: [],
        careTasks: [],
        billingType: 'Private',
        invoices: []
    },
    {
        id: 'c4',
        firstName: 'Robert',
        lastName: 'Smith',
        region: 'Costa Calida',
        city: 'Cartagena',
        status: 'Active',
        careLevel: 'High',
        primaryCondition: 'Parkinson\'s',
        medicalConditions: [],
        medications: [],
        allergies: [],
        dnrStatus: true,
        address: 'Av. del Puerto 10',
        postalCode: '30201',
        dob: '1938-09-25',
        gender: 'Male',
        nationality: 'British',
        emergencyContacts: [],
        familyAccess: [],
        recentNotes: [],
        documents: [],
        careTasks: [],
        billingType: 'Private',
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
        availability: defaultAvailability,
        hourlyRate: 18.50,
        contracts: [mockContracts[0]],
        nif: '12345678A',
        socialSecurityNumber: '29/12345678',
        bankDetails: { bankName: 'BBVA', accountHolder: 'Elena Rodriguez', iban: 'ES91 0000 0000 0000', swift: 'BBVAESMM' },
        vaccinations: { covid: true, flu: true, hepB: true },
        uniformSize: 'M',
        emergencyContact: { name: 'Juan Rodriguez', relationship: 'Husband', phone: '+34 666 777 888' }
    },
    {
        id: 's_debra',
        firstName: 'Debra',
        lastName: 'Smith',
        email: 'debra.s@angels.es',
        role: 'Lead Nurse',
        region: 'Costa del Sol',
        status: 'Active',
        complianceStatus: 'Compliant',
        phone: '+34 600 555 666',
        contractType: 'Indefinido',
        startDate: '2015-06-15',
        qualifications: [
            { id: 'q_debra_1', name: 'Nursing Degree', status: 'Valid', issuer: 'University of Malaga', expiryDate: '' },
            { id: 'q_debra_2', name: 'Management L5', status: 'Valid', issuer: 'Open University', expiryDate: '' }
        ],
        leaveRequests: [],
        assignedClientIds: ['c1'],
        documents: [
            { id: 'sd_deb1', name: 'TIE_Card.pdf', type: 'PDF', date: '2020-01-10', category: 'ID / Passport', status: 'Active', visibility: 'Internal', department: 'HR' },
            { id: 'sd_deb2', name: 'Contract_Perm.pdf', type: 'PDF', date: '2015-06-15', category: 'Contract', status: 'Active', visibility: 'Internal', department: 'HR' }
        ],
        availability: defaultAvailability,
        hourlyRate: 25.00,
        contracts: [],
        nif: 'X5556667D',
        socialSecurityNumber: '29/55544433',
        bankDetails: { bankName: 'CaixaBank', accountHolder: 'Debra Smith', iban: 'ES91 0000 2222 3333', swift: 'CAIXAESMM' },
        vaccinations: { covid: true, flu: true, hepB: true },
        uniformSize: 'L'
    },
    {
        id: 's_nicola',
        firstName: 'Nicola',
        lastName: 'Wakeman',
        email: 'nicola.w@angels.es',
        role: 'Lead Nurse',
        region: 'Costa Blanca',
        status: 'Active',
        complianceStatus: 'Compliant',
        phone: '+34 600 111 222',
        contractType: 'Indefinido',
        startDate: '2019-03-10',
        qualifications: [
            { id: 'q_nicola_1', name: 'Nursing Degree', status: 'Valid', issuer: 'University of Alicante', expiryDate: '' },
            { id: 'q_nicola_2', name: 'Advanced Life Support', status: 'Valid', issuer: 'Red Cross', expiryDate: '2025-05-20' }
        ],
        leaveRequests: [],
        assignedClientIds: ['c2'],
        documents: [
            { id: 'sd_nic1', name: 'Passport_Copy.pdf', type: 'PDF', date: '2019-03-01', category: 'ID / Passport', status: 'Active', visibility: 'Internal', department: 'HR' },
            { id: 'sd_nic2', name: 'Employment_Contract.pdf', type: 'PDF', date: '2019-03-10', category: 'Contract', status: 'Active', visibility: 'Internal', department: 'HR' }
        ],
        availability: defaultAvailability,
        hourlyRate: 22.00,
        contracts: [],
        nif: 'Y1234567B',
        socialSecurityNumber: '03/98765432',
        bankDetails: { bankName: 'Sabadell', accountHolder: 'Nicola Wakeman', iban: 'ES91 0000 4444 5555', swift: 'BSABESMM' },
        vaccinations: { covid: true, flu: true, hepB: true },
        uniformSize: 'M'
    },
    {
        id: 's_kath',
        firstName: 'Kath',
        lastName: 'Pope',
        email: 'kath.p@angels.es',
        role: 'Lead Nurse',
        region: 'Costa Almeria',
        status: 'Active',
        complianceStatus: 'Compliant',
        phone: '+34 600 333 444',
        contractType: 'Indefinido',
        startDate: '2018-11-01',
        qualifications: [
            { id: 'q_kath_1', name: 'Nursing Degree', status: 'Valid', issuer: 'UK Nursing Council', expiryDate: '' },
            { id: 'q_kath_2', name: 'Palliative Care Cert', status: 'Valid', issuer: 'Hospice UK', expiryDate: '' }
        ],
        leaveRequests: [],
        assignedClientIds: [],
        documents: [
            { id: 'sd_kat1', name: 'Residency_Card.pdf', type: 'PDF', date: '2018-10-15', category: 'ID / Passport', status: 'Active', visibility: 'Internal', department: 'HR' },
            { id: 'sd_kat2', name: 'Senior_Contract.pdf', type: 'PDF', date: '2018-11-01', category: 'Contract', status: 'Active', visibility: 'Internal', department: 'HR' }
        ],
        availability: defaultAvailability,
        hourlyRate: 23.50,
        contracts: [],
        nif: 'Z9876543C',
        socialSecurityNumber: '04/12348765',
        bankDetails: { bankName: 'Unicaja', accountHolder: 'Kath Pope', iban: 'ES91 0000 6666 7777', swift: 'UNICAJA' },
        vaccinations: { covid: true, flu: true, hepB: true },
        uniformSize: 'S'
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
        availability: defaultAvailability,
        hourlyRate: 12.00,
        contracts: [mockContracts[1]],
        nif: 'Y8765432B',
        socialSecurityNumber: '03/87654321',
        bankDetails: { bankName: 'Santander', accountHolder: 'David Miller', iban: 'ES91 0000 1111 2222', swift: 'SANESMM' },
        vaccinations: { covid: true, flu: false, hepB: false },
        uniformSize: 'XL'
    },
    {
        id: 's_calida',
        firstName: 'Carlos',
        lastName: 'Mendez',
        email: 'carlos.m@angels.es',
        role: 'Registered Nurse',
        region: 'Costa Calida',
        status: 'Active',
        complianceStatus: 'Compliant',
        phone: '+34 600 999 888',
        contractType: 'Indefinido',
        startDate: '2022-01-01',
        qualifications: [],
        leaveRequests: [],
        assignedClientIds: ['c4'],
        documents: [],
        availability: defaultAvailability,
        hourlyRate: 19.00
    }
];

export const mockShifts: Shift[] = [
    { id: 'sh1', date: new Date().toISOString().split('T')[0], startTime: '09:00', endTime: '13:00', type: 'Visit', status: 'Scheduled', staffId: 's1', clientId: 'c1' },
    { id: 'sh2', date: new Date().toISOString().split('T')[0], startTime: '14:00', endTime: '18:00', type: 'Visit', status: 'Scheduled', staffId: 's2', clientId: 'c2' },
    { id: 'sh3', date: '2023-11-01', startTime: '20:00', endTime: '08:00', type: 'Night Shift', status: 'Scheduled', staffId: 's1', clientId: 'c1' },
    { id: 'sh_deb1', date: new Date().toISOString().split('T')[0], startTime: '10:00', endTime: '14:00', type: 'Nursing Procedure', status: 'Scheduled', staffId: 's_debra', clientId: 'c1' },
    { id: 'sh_cal1', date: new Date().toISOString().split('T')[0], startTime: '09:00', endTime: '12:00', type: 'Visit', status: 'Scheduled', staffId: 's_calida', clientId: 'c4' }
];

export const mockExpenses: Expense[] = [
    { id: 'ex1', category: 'Supplies', description: 'Medical Gloves', amount: 45.50, taxRate: 21, date: '2023-10-20', status: 'Paid', region: 'Costa del Sol' },
    { id: 'ex2', category: 'Travel', description: 'Fuel Allowance - Oct', amount: 120.00, taxRate: 21, date: '2023-10-28', status: 'Pending', region: 'Costa Blanca' },
    { id: 'ex3', category: 'Marketing', description: 'Regional Flyers', amount: 300.00, taxRate: 21, date: '2023-11-05', status: 'Paid', region: 'Costa Almeria' },
    { id: 'ex4', category: 'Supplies', description: 'Wound Care Kits', amount: 150.00, taxRate: 21, date: '2023-11-10', status: 'Paid', region: 'Costa Calida' }
];

export const mockCompanyDocs: CentralDocument[] = [
    { 
        id: 'cd1', 
        name: 'Staff Handbook 2024.pdf', 
        title: 'Staff Handbook 2024', 
        type: 'PDF', 
        category: 'Policies', 
        categoryKey: 'policies',
        sensitivity: 'GENERAL',
        department: 'HR', 
        visibility: 'Staff', 
        status: 'Active', 
        date: '2023-09-01', 
        uploadDate: '2023-09-01', 
        region: 'All', 
        version: 2,
        size: 1024000
    },
    { 
        id: 'cd2', 
        name: 'GDPR Policy.pdf', 
        title: 'Data Protection Policy', 
        type: 'PDF', 
        category: 'Data Protection',
        categoryKey: 'rat', 
        sensitivity: 'LEGAL',
        department: 'Legal', 
        visibility: 'Internal', 
        status: 'Active', 
        date: '2023-01-01', 
        uploadDate: '2023-01-01', 
        region: 'All', 
        version: 1,
        size: 512000
    },
    {
        id: 'cd3',
        name: 'Model 303 Q3.pdf',
        title: 'VAT Q3 2023',
        type: 'PDF',
        category: 'Tax Filings',
        categoryKey: 'taxes',
        sensitivity: 'FINANCE',
        department: 'Finance',
        visibility: 'Internal',
        status: 'Filed',
        date: '2023-10-15',
        uploadDate: '2023-10-15',
        region: 'All',
        size: 256000
    }
];

export const mockPayroll: PayrollRun[] = [
    { id: 'pay_oct_23', month: 'October 2023', status: 'SUBMITTED', totalAmount: 45000, staffCount: 25 },
    { id: 'pay_sep_23', month: 'September 2023', status: 'PAID', totalAmount: 44200, staffCount: 24 }
];

export const getMockCentralDocuments = () => mockCompanyDocs;

// Generate ALL_INVOICES for Dashboard aggregation
export const ALL_INVOICES: Invoice[] = mockClients.flatMap(c => c.invoices.map(i => ({...i, clientName: c.firstName + ' ' + c.lastName, clientRegion: c.region})));

// --- MESSAGING MOCKS ---
export const mockConversations: Conversation[] = [
    {
        id: 'conv_1',
        type: 'CLIENT',
        title: 'Arthur Thompson (Care Team)',
        sensitivity: 'MEDICAL',
        clientId: 'c1',
        region: 'Costa del Sol',
        unreadCount: 2,
        hasUrgentUnread: true,
        participants: [
            { userId: 'u1', user: { name: 'Admin', role: 'admin' } },
            { userId: 's1', user: { name: 'Elena Rodriguez', role: 'nurse' } },
            { userId: 's_debra', user: { name: 'Debra Smith', role: 'lead_nurse' } }
        ],
        lastMessage: {
            body: 'Arthur had a fall this morning. Please review incident report.',
            createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            isUrgent: true,
            senderUserId: 's1',
            senderName: 'Elena R.',
            type: 'USER'
        }
    },
    {
        id: 'conv_2',
        type: 'DM',
        title: 'Elena Rodriguez',
        sensitivity: 'GENERAL',
        unreadCount: 0,
        hasUrgentUnread: false,
        participants: [
            { userId: 'u1', user: { name: 'Admin', role: 'admin' } },
            { userId: 's1', user: { name: 'Elena Rodriguez', role: 'nurse' } }
        ],
        lastMessage: {
            body: 'Can I swap my Tuesday shift?',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            isUrgent: false,
            senderUserId: 's1',
            senderName: 'Elena R.',
            type: 'USER'
        }
    },
    {
        id: 'conv_3',
        type: 'GROUP',
        title: 'Costa Blanca Team',
        sensitivity: 'GENERAL',
        region: 'Costa Blanca',
        unreadCount: 5,
        hasUrgentUnread: false,
        participants: [
            { userId: 'u1', user: { name: 'Admin', role: 'admin' } },
            { userId: 's_nicola', user: { name: 'Nicola Wakeman', role: 'lead_nurse' } },
            { userId: 's2', user: { name: 'David Miller', role: 'carer' } }
        ],
        lastMessage: {
            body: 'Meeting scheduled for next Friday at the office.',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            isUrgent: false,
            senderUserId: 's_nicola',
            senderName: 'Nicola W.',
            type: 'USER'
        }
    }
];

export const mockMessages: Record<string, Message[]> = {
    'conv_1': [
        {
            id: 'm1', conversationId: 'conv_1', type: 'SYSTEM', body: 'Conversation created for Arthur Thompson', isUrgent: false, createdAt: '2023-10-20T09:00:00Z', attachments: []
        },
        {
            id: 'm2', conversationId: 'conv_1', senderUserId: 's1', senderName: 'Elena R.', type: 'USER', body: 'Arthur had a fall this morning. Checking vitals now.', isUrgent: true, createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(), attachments: []
        },
        {
            id: 'm3', conversationId: 'conv_1', senderUserId: 's_debra', senderName: 'Debra S.', type: 'USER', body: 'Thanks Elena. Any visible injuries?', isUrgent: false, createdAt: new Date(Date.now() - 1000 * 60 * 33).toISOString(), attachments: []
        },
        {
            id: 'm4', conversationId: 'conv_1', senderUserId: 's1', senderName: 'Elena R.', type: 'USER', body: 'Small bruise on left arm. Mobility seems unaffected but he is shaken.', isUrgent: false, createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), attachments: []
        }
    ],
    'conv_2': [
        {
            id: 'm5', conversationId: 'conv_2', senderUserId: 's1', senderName: 'Elena R.', type: 'USER', body: 'Hi, can I swap my Tuesday shift?', isUrgent: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), attachments: []
        },
        {
            id: 'm6', conversationId: 'conv_2', senderUserId: 'u1', senderName: 'Admin', type: 'USER', body: 'I will check the roster. Who is covering?', isUrgent: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(), attachments: []
        }
    ],
    'conv_3': [
        {
            id: 'm7', conversationId: 'conv_3', senderUserId: 's_nicola', senderName: 'Nicola W.', type: 'USER', body: 'Meeting scheduled for next Friday at the office.', isUrgent: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), attachments: []
        }
    ]
};