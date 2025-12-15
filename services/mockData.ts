
import { Client, Staff, Shift, KPIData, AuditLog, Expense, CentralDocument, PayrollMonth, Contract } from '../types';

export const mockExpenses: Expense[] = [
    // Payroll: High amount, No VAT, High Social Security, IRPF retention (Modelo 111)
    { 
        id: 'ex1', 
        category: 'Payroll', 
        description: 'Staff Salaries - Oct', 
        amount: 8500, 
        taxRate: 0, 
        irpfDeduction: 1020, 
        socialSecurity: 2550, 
        date: '2023-10-28', 
        status: 'Paid',
        region: 'Costa del Sol'
    },
    { 
        id: 'ex1b', 
        category: 'Payroll', 
        description: 'Staff Salaries - Oct', 
        amount: 4000, 
        taxRate: 0, 
        irpfDeduction: 480, 
        socialSecurity: 1200, 
        date: '2023-10-28', 
        status: 'Paid',
        region: 'Costa Blanca'
    },
    // Rent
    { 
        id: 'ex2', 
        category: 'Rent', 
        description: 'Office Rent Marbella', 
        amount: 1200, 
        taxRate: 21, 
        irpfDeduction: 228, 
        date: '2023-10-01', 
        status: 'Paid',
        region: 'Costa del Sol'
    },
    // Supplies
    { 
        id: 'ex3', 
        category: 'Supplies', 
        description: 'Medical Consumables', 
        amount: 350, 
        taxRate: 21, 
        date: '2023-10-15', 
        status: 'Paid',
        region: 'Costa del Sol'
    },
    { 
        id: 'ex3b', 
        category: 'Supplies', 
        description: 'PPE & Uniforms', 
        amount: 150, 
        taxRate: 21, 
        date: '2023-10-15', 
        status: 'Paid',
        region: 'Costa Almeria'
    },
    // Professional Services
    { 
        id: 'ex_legal', 
        category: 'Legal/Professional', 
        description: 'Gestoría & Legal Services', 
        amount: 300, 
        taxRate: 21, 
        irpfDeduction: 45, 
        date: '2023-10-05', 
        status: 'Paid',
        region: 'Costa del Sol' // HQ Cost
    },
    { 
        id: 'ex4', 
        category: 'Software', 
        description: 'SaaS Licenses', 
        amount: 150, 
        taxRate: 21, 
        date: '2023-10-05', 
        status: 'Pending',
        region: 'Costa del Sol' // HQ Cost
    },
    { 
        id: 'ex5', 
        category: 'Marketing', 
        description: 'Google Ads', 
        amount: 300, 
        taxRate: 21, 
        date: '2023-10-10', 
        status: 'Paid',
        region: 'Costa del Sol' // HQ Cost
    },
    { 
        id: 'ex6', 
        category: 'Utilities', 
        description: 'Electricity Endesa', 
        amount: 180, 
        taxRate: 21, 
        date: '2023-10-20', 
        status: 'Paid',
        region: 'Costa Blanca'
    },
];

export const mockContracts: Contract[] = [
    {
        id: 'con_1',
        staffId: 's1',
        status: 'ACTIVE',
        version: 1,
        createdAt: '2020-05-15',
        originalPdfUrl: '#',
        signedPdfUrl: '#',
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
    }
];

export const mockPayroll: PayrollMonth[] = [
    {
        id: 'pm_1',
        month: 9,
        year: 2023,
        status: 'FILED',
        totals: { gross: 12500, net: 9800, ssCompany: 3750 },
        entries: [
            { id: 'pe_1', staffId: 's1', staffName: 'Elena Rodriguez', staffNie: '12345678A', regularHours: 160, overtimeHours: 5, holidayHours: 0, sickDays: 0, grossTotal: 2200, netPay: 1800 }
        ]
    },
    {
        id: 'pm_2',
        month: 10,
        year: 2023,
        status: 'SUBMITTED',
        totals: { gross: 13000, net: 10100, ssCompany: 3900 },
        entries: [
            { id: 'pe_2', staffId: 's1', staffName: 'Elena Rodriguez', staffNie: '12345678A', regularHours: 168, overtimeHours: 0, holidayHours: 0, sickDays: 0 }
        ]
    }
];

export const mockStaff: Staff[] = [
  {
    id: 's1',
    firstName: 'Elena',
    lastName: 'Rodriguez',
    role: 'Registered Nurse',
    region: 'Costa del Sol',
    status: 'Active',
    complianceStatus: 'Compliant',
    phone: '+34 600 123 456',
    email: 'elena.r@angelsnursing.es',
    nif: '12345678A',
    socialSecurityNumber: '29/12345678',
    contractType: 'Full-time',
    startDate: '2020-05-15',
    address: 'Calle Real 45',
    city: 'Marbella',
    languages: ['Spanish', 'English', 'French'],
    bankDetails: {
        bankName: 'CaixaBank',
        accountHolder: 'Elena Rodriguez',
        iban: 'ES91 2100 0000 0000 0000 0000 0000',
        swift: 'CAIXESBBXXX'
    },
    emergencyContact: {
        name: 'Carlos Rodriguez',
        relationship: 'Husband',
        phone: '+34 600 000 001'
    },
    uniformSize: 'M',
    vaccinations: {
        covid: true,
        flu: true,
        hepB: true
    },
    qualifications: [
      { id: 'q1', name: 'Enfermería Degree', issuer: 'Universidad de Málaga', dateObtained: '2015-06-30', status: 'Valid' },
      { id: 'q2', name: 'Advanced Life Support', issuer: 'ERC', dateObtained: '2023-01-10', expiryDate: '2025-01-10', status: 'Valid' }
    ],
    contracts: [mockContracts[0]],
    activeContractId: 'con_1',
    leaveRequests: [],
    documents: [
        { id: 'sd1', name: 'Employment_Contract_2020.pdf', type: 'PDF', date: '2020-05-15', category: 'Contract', status: 'Active' },
        { id: 'sd2', name: 'DNI_Scan.jpg', type: 'Image', date: '2020-05-10', category: 'ID', status: 'Active' }
    ],
    availability: [
        { day: 'Monday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Tuesday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Wednesday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Thursday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Friday', shifts: ['Morning'] }
    ],
    assignedClientIds: ['c1', 'c3'],
    notes: [
        { id: 'sn1', date: '2023-09-01', author: 'Sarah Connor', category: 'Commendation', content: 'Client Arthur T. praised Elena for her patience during medication administration.' }
    ],
    performanceReviews: [
        { id: 'pr1', date: '2023-06-15', reviewer: 'Sarah Connor', rating: 5, comments: 'Excellent clinical skills and bedside manner. Consistent reliability.', nextReviewDate: '2024-06-15' }
    ]
  },
  {
    id: 's2',
    firstName: 'David',
    lastName: 'Miller',
    role: 'Care Assistant',
    region: 'Costa del Sol',
    status: 'Active',
    complianceStatus: 'Docs Expiring',
    phone: '+34 600 999 888',
    email: 'david.m@angelsnursing.es',
    nif: 'X9876543B',
    socialSecurityNumber: '29/87654321',
    contractType: 'Part-time',
    startDate: '2022-02-01',
    address: 'Av. Ricardo Soriano 12',
    city: 'Marbella',
    languages: ['English', 'German'],
    bankDetails: {
        bankName: 'Unicaja',
        accountHolder: 'David Miller',
        iban: 'ES45 2103 0000 0000 0000 0000',
    },
    emergencyContact: {
        name: 'Sarah Miller',
        relationship: 'Sister',
        phone: '+44 7700 900 000'
    },
    uniformSize: 'L',
    vaccinations: {
        covid: true,
        flu: false,
        hepB: true
    },
    qualifications: [
      { id: 'q3', name: 'Care Certificate', issuer: 'UK Health', dateObtained: '2019-09-01', status: 'Valid' },
      { 
        id: 'q4', 
        name: 'Manual Handling', 
        issuer: 'Training Co', 
        dateObtained: '2022-10-01', 
        expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Expires in 15 days
        status: 'Expiring Soon' 
      }
    ],
    contracts: [mockContracts[1]],
    activeContractId: '', // Waiting sign
    leaveRequests: [
      { id: 'l1', type: 'Annual', startDate: '2023-12-20', endDate: '2023-12-27', status: 'Approved' }
    ],
    documents: [
        { id: 'sd3', name: 'Passport_Scan.jpg', type: 'Image', date: '2022-01-15', category: 'ID', status: 'Active' },
        { id: 'sd4', name: 'CV_2022.pdf', type: 'PDF', date: '2022-01-20', category: 'CV', status: 'Active' },
        { id: 'sd5', name: 'Contract_PartTime.pdf', type: 'PDF', date: '2022-02-01', category: 'Contract', status: 'Active' }
    ],
    availability: [
        { day: 'Monday', shifts: ['Morning', 'Evening'] },
        { day: 'Wednesday', shifts: ['Morning', 'Evening'] },
        { day: 'Friday', shifts: ['Night'] },
        { day: 'Saturday', shifts: ['Night'] }
    ],
    assignedClientIds: ['c1'],
    notes: [
        { id: 'sn2', date: '2023-11-05', author: 'Sarah Connor', category: 'General', content: 'Requested to change shift pattern to include more night shifts.' }
    ],
    performanceReviews: [
        { id: 'pr2', date: '2023-02-15', reviewer: 'Sarah Connor', rating: 4, comments: 'Good rapport with clients. Documentation needs slight improvement.', nextReviewDate: '2024-02-15' }
    ]
  },
  {
    id: 's3',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    role: 'Senior Carer',
    region: 'Costa Blanca',
    status: 'On Leave',
    complianceStatus: 'Compliant',
    phone: '+34 611 222 333',
    email: 'sarah.j@angelsnursing.es',
    nif: 'Y1234567C',
    socialSecurityNumber: '03/11223344',
    contractType: 'Full-time',
    startDate: '2021-11-10',
    address: 'Carrer de la Mar 5',
    city: 'Alicante',
    languages: ['English', 'Spanish'],
    bankDetails: {
        bankName: 'BBVA',
        accountHolder: 'Sarah Jenkins',
        iban: 'ES22 0182 0000 0000 0000 0000',
    },
    uniformSize: 'S',
    vaccinations: {
        covid: true,
        flu: true,
        hepB: false
    },
    qualifications: [
      { id: 'q5', name: 'NVQ Level 3 Health & Social Care', issuer: 'City & Guilds', dateObtained: '2018-07-15', status: 'Valid' },
      { id: 'q6', name: 'Dementia Care Award', issuer: 'Alzheimers Soc', dateObtained: '2021-05-20', status: 'Valid' }
    ],
    leaveRequests: [
      { id: 'l2', type: 'Sick', startDate: '2023-10-20', endDate: '2023-10-25', status: 'Approved', reason: 'Flu' }
    ],
    documents: [
        { id: 'sd5', name: 'Employment_Contract.pdf', type: 'PDF', date: '2021-11-10', category: 'Contract', status: 'Active' },
        { id: 'sd6', name: 'NIE_Doc.jpg', type: 'Image', date: '2021-11-05', category: 'ID', status: 'Active' }
    ],
    availability: [
        { day: 'Monday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Tuesday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Wednesday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Thursday', shifts: ['Morning', 'Afternoon'] },
        { day: 'Friday', shifts: ['Morning', 'Afternoon'] }
    ],
    assignedClientIds: ['c2'],
    notes: [],
    performanceReviews: []
  },
  {
    id: 's4',
    firstName: 'Antonio',
    lastName: 'Ruiz',
    role: 'Care Assistant',
    region: 'Costa Almeria',
    status: 'Active',
    complianceStatus: 'Non-Compliant',
    phone: '+34 622 333 444',
    email: 'antonio.r@angelsnursing.es',
    nif: '12345678Z',
    contractType: 'Full-time',
    startDate: '2023-01-15',
    address: 'Paseo Maritimo 10',
    city: 'Mojacar',
    qualifications: [],
    leaveRequests: [],
    documents: [], // Missing Contract and ID -> Non-Compliant
    availability: [
        { day: 'Monday', shifts: ['Morning'] },
        { day: 'Wednesday', shifts: ['Morning'] },
        { day: 'Friday', shifts: ['Morning'] }
    ],
    assignedClientIds: ['c4']
  }
];

export const mockClients: Client[] = [
  {
    id: 'c1',
    firstName: 'Arthur',
    lastName: 'Thompson',
    preferredName: 'Artie',
    dob: '1945-03-12',
    gender: 'Male',
    nationality: 'British',
    nie: 'X1234567A',
    sipCardNumber: 'AN-98237462',
    region: 'Costa del Sol',
    status: 'Active',
    careLevel: 'High',
    address: 'Calle del Mar 12, Villa Rosa',
    city: 'Marbella',
    postalCode: '29600',
    phone: '+34 952 111 222',
    accessInstructions: 'Gate code 1234. Key safe located on the left wall behind the planter.',
    keySafeCode: '4590',
    primaryCondition: 'Alzheimer\'s Dementia',
    keyCarerId: 's2',
    medicalConditions: [
      { id: 'mc1', name: 'Alzheimer\'s Disease', diagnosedDate: '2022-01-15', status: 'Active', severity: 'Moderate' },
      { id: 'mc2', name: 'Hypertension', diagnosedDate: '2018-05-20', status: 'Managed', severity: 'Mild' },
      { id: 'mc3', name: 'Osteoarthritis (Left Knee)', diagnosedDate: '2015-11-10', status: 'Active', severity: 'Moderate' }
    ],
    medications: [
      { id: 'm1', name: 'Donepezil', dosage: '10mg', frequency: 'Once daily (Night)', route: 'Oral', startDate: '2022-02-01', active: true },
      { id: 'm2', name: 'Ramipril', dosage: '2.5mg', frequency: 'Once daily (Morning)', route: 'Oral', startDate: '2018-06-01', active: true },
      { id: 'm3', name: 'Paracetamol', dosage: '1g', frequency: 'QDS PRN', route: 'Oral', startDate: '2023-01-01', active: true }
    ],
    allergies: ['Penicillin', 'Sulfa Drugs'],
    dnrStatus: false,
    gpName: 'Dr. Martinez',
    gpPhone: '+34 952 999 000',
    gpClinic: 'Clinica Marbella Central',
    emergencyContacts: [
      { id: 'ec1', name: 'Sarah Thompson', relationship: 'Daughter', phone: '+44 7700 900123', email: 'sarah.t@email.com', isNextOfKin: true, hasPowerOfAttorney: true, address: 'London, UK' },
      { id: 'ec1b', name: 'James Thompson', relationship: 'Son', phone: '+34 611 222 333', isNextOfKin: false, hasPowerOfAttorney: false, address: 'Malaga, Spain' }
    ],
    familyAccess: [
       { id: 'fa1', userId: 'u_fa1', name: 'Sarah Thompson', relationship: 'Daughter', email: 'sarah.t@email.com', accessLevel: 'Full Access', lastLogin: '2023-10-25' }
    ],
    recentNotes: [
      { id: 'n1', date: '2023-10-24 09:30', author: 'Elena R. (RN)', category: 'Clinical', content: 'Arthur was agitated this morning. Refused breakfast initially but accepted toast later. Administered morning meds successfully.', isFlagged: false },
      { id: 'n2', date: '2023-10-22 14:15', author: 'David M. (Carer)', category: 'General', content: 'Good appetite during lunch. Enjoyed a walk in the garden. Mobility seems slightly improved today.', isFlagged: false },
      { id: 'n3', date: '2023-10-20 10:00', author: 'Dr. Martinez', category: 'Clinical', content: 'Routine GP visit. BP 130/80. Chest clear. Continued current medication plan.', isFlagged: false }
    ],
    documents: [
      { id: 'd1', name: 'Care_Contract_Signed.pdf', type: 'PDF', date: '2023-01-01', category: 'Contract' },
      { id: 'd2', name: 'DNR_Form_Review.pdf', type: 'PDF', date: '2023-01-01', category: 'Medical' },
      { id: 'd3', name: 'NIE_Document.jpg', type: 'Image', date: '2022-05-15', category: 'ID' }
    ],
    careTasks: [
      { id: 'ct1', description: 'Assist with morning hygiene and dressing', frequency: 'Daily (Morning)', mandatory: true },
      { id: 'ct2', description: 'Administer medication', frequency: 'Daily (Morning/Night)', mandatory: true },
      { id: 'ct3', description: 'Prepare nutritional meals', frequency: 'Daily (Lunch)', mandatory: false },
      { id: 'ct4', description: 'Cognitive stimulation exercises', frequency: '3x Weekly', mandatory: false }
    ],
    billingType: 'Private',
    invoices: [
       { 
         id: 'inv1', 
         number: 'ANC-2024-00001',
         type: 'Standard',
         date: '2024-03-01', 
         dueDate: '2024-03-31', 
         status: 'Paid', 
         subtotal: 2024.79, 
         taxRate: 21, 
         taxAmount: 425.21, 
         total: 2450.00,
         lineItems: [
            { id: 'li1', description: 'Full Time Care - February', description_es: 'Cuidado Completo - Febrero', quantity: 1, unitPrice: 2024.79, total: 2024.79 }
         ]
       },
       { 
         id: 'inv2', 
         number: 'ANC-2024-00002',
         type: 'Standard', 
         date: '2024-04-01', 
         dueDate: '2024-04-30', 
         status: 'Sent', 
         subtotal: 2024.79, 
         taxRate: 21, 
         taxAmount: 425.21, 
         total: 2450.00,
         lineItems: [
            { id: 'li2', description: 'Full Time Care - March', description_es: 'Cuidado Completo - Marzo', quantity: 1, unitPrice: 2024.79, total: 2024.79 }
         ]
       }
    ]
  },
  {
    id: 'c2',
    firstName: 'Maria',
    lastName: 'Garcia',
    dob: '1950-11-30',
    gender: 'Female',
    nationality: 'Spanish',
    nie: '12345678Z',
    sipCardNumber: 'VAL-11223344',
    region: 'Costa Blanca',
    status: 'Active',
    careLevel: 'Medium',
    address: 'Av. Juan Carlos I, Apt 4B',
    city: 'Alicante',
    postalCode: '03001',
    phone: '+34 600 555 666',
    keySafeCode: 'N/A',
    primaryCondition: 'Post-Op Hip Replacement',
    keyCarerId: 's3',
    medicalConditions: [
      { id: 'mc3', name: 'Post-Op Hip Replacement (Right)', diagnosedDate: '2023-10-01', status: 'Active', severity: 'Moderate' },
      { id: 'mc4', name: 'Type 2 Diabetes', diagnosedDate: '2010-03-10', status: 'Managed', severity: 'Mild' }
    ],
    medications: [
      { id: 'm3', name: 'Metformin', dosage: '500mg', frequency: 'Twice daily with meals', route: 'Oral', startDate: '2010-04-01', active: true },
      { id: 'm4', name: 'Paracetamol', dosage: '1g', frequency: 'QDS as needed', route: 'Oral', startDate: '2023-10-02', active: true },
      { id: 'm5', name: 'Clexane', dosage: '40mg', frequency: 'Once daily', route: 'Subcutaneous', startDate: '2023-10-02', active: false }
    ],
    allergies: [],
    dnrStatus: false,
    gpName: 'Dr. Lopez',
    gpPhone: '+34 965 000 000',
    gpClinic: 'Centro de Salud Alicante Sur',
    emergencyContacts: [
      { id: 'ec2', name: 'Jose Garcia', relationship: 'Husband', phone: '+34 600 555 667', isNextOfKin: true, hasPowerOfAttorney: false }
    ],
    familyAccess: [],
    recentNotes: [
      { id: 'n3', date: '2023-10-25 11:00', author: 'Sarah J. (RN)', category: 'Clinical', content: 'Wound dressing changed. Incision site looks clean, no signs of infection (redness, pus). Sutures intact.', isFlagged: false }
    ],
    documents: [
       { id: 'd4', name: 'Hospital_Discharge_Report.pdf', type: 'PDF', date: '2023-10-05', category: 'Medical' }
    ],
    careTasks: [
       { id: 'ct5', description: 'Wound dressing change', frequency: 'Every 2 days', mandatory: true },
       { id: 'ct6', description: 'Assist with mobilization (walker)', frequency: 'Daily', mandatory: true }
    ],
    billingType: 'Insurance',
    invoices: [
       { 
         id: 'inv3', 
         number: 'ANC-2024-00003', 
         type: 'Standard', 
         date: '2024-03-01', 
         dueDate: '2024-03-31', 
         status: 'Paid', 
         subtotal: 1000.00, 
         taxRate: 21, 
         taxAmount: 210.00, 
         total: 1210.00,
         lineItems: [
             { id: 'li3', description: 'Nursing Care - 50 Hours', description_es: 'Cuidados de Enfermería - 50 Horas', quantity: 50, unitPrice: 20.00, total: 1000.00 }
         ]
       }
    ]
  },
  {
    id: 'c3',
    firstName: 'John',
    lastName: 'Smith',
    dob: '1940-05-15',
    gender: 'Male',
    nationality: 'British',
    nie: 'Y9876543B',
    region: 'Costa del Sol',
    status: 'Hospitalized',
    careLevel: 'Palliative',
    address: 'Urb. La Cala, Villa 5',
    city: 'Mijas',
    postalCode: '29649',
    phone: '+34 952 333 444',
    accessInstructions: 'Key with concierge at main gate.',
    primaryCondition: 'End Stage COPD',
    keyCarerId: 's1',
    medicalConditions: [
      { id: 'mc5', name: 'COPD (Stage 4)', diagnosedDate: '2015-06-20', status: 'Active', severity: 'Severe' },
      { id: 'mc6', name: 'Heart Failure', diagnosedDate: '2019-11-05', status: 'Active', severity: 'Severe' }
    ],
    medications: [
      { id: 'm5', name: 'Morphine Sulfate', dosage: '5mg', frequency: 'Every 4 hours', route: 'Liquid', startDate: '2023-09-01', active: true },
      { id: 'm6', name: 'Furosemide', dosage: '40mg', frequency: 'Morning', route: 'Oral', startDate: '2019-11-10', active: true }
    ],
    allergies: ['Latex', 'Codeine'],
    dnrStatus: true,
    gpName: 'Dr. Stone',
    gpPhone: '+34 952 123 123',
    emergencyContacts: [
      { id: 'ec3', name: 'Jane Smith', relationship: 'Wife', phone: '+34 600 111 222', isNextOfKin: true, hasPowerOfAttorney: true }
    ],
    familyAccess: [
       { id: 'fa2', userId: 'u_fa2', name: 'Jane Smith', relationship: 'Wife', email: 'jane.smith@email.com', accessLevel: 'Full Access', lastLogin: '2023-10-26' }
    ],
    recentNotes: [
      { id: 'n4', date: '2023-10-20 16:45', author: 'Elena R.', category: 'Incident', content: 'Client admitted to Costa del Sol Hospital due to breathing difficulties. SpO2 dropped to 82% on air.', isFlagged: true }
    ],
    documents: [
      { id: 'd3', name: 'Advance_Directive.pdf', type: 'PDF', date: '2023-05-10', category: 'Legal' },
      { id: 'd5', name: 'Power_Of_Attorney.pdf', type: 'PDF', date: '2023-01-20', category: 'Legal' }
    ],
    careTasks: [
       { id: 'ct7', description: 'Monitor O2 saturation', frequency: 'Every 4 hours', mandatory: true },
       { id: 'ct8', description: 'Palliative comfort care', frequency: 'As needed', mandatory: true }
    ],
    billingType: 'Private',
    invoices: []
  },
  {
      id: 'c4',
      firstName: 'Elizabeth',
      lastName: 'Windsor',
      dob: '1948-04-21',
      gender: 'Female',
      nationality: 'British',
      nie: 'Z55443322',
      region: 'Costa Almeria',
      status: 'Active',
      careLevel: 'Low',
      address: 'Paseo Maritimo 10',
      city: 'Mojacar',
      postalCode: '04638',
      phone: '+34 600 111 999',
      primaryCondition: 'Frailty',
      keyCarerId: 's4',
      medicalConditions: [],
      medications: [],
      allergies: [],
      dnrStatus: false,
      emergencyContacts: [],
      familyAccess: [],
      recentNotes: [],
      documents: [],
      billingType: 'Private',
      invoices: []
  }
];

export const mockShifts: Shift[] = [
  // Past Shifts
  {
    id: 'sh1',
    staffId: 's1',
    clientId: 'c1',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    startTime: '09:00',
    endTime: '11:00',
    type: 'Visit',
    status: 'Completed',
  },
  {
    id: 'sh2',
    staffId: 's2',
    clientId: 'c3',
    date: new Date().toISOString().split('T')[0], // Today
    startTime: '14:00',
    endTime: '15:00',
    type: 'Visit',
    status: 'In Progress',
  },
  // Upcoming Shifts for Schedule Demo
  {
    id: 'sh3',
    staffId: 's1',
    clientId: 'c1',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '11:00',
    type: 'Visit',
    status: 'Scheduled',
  },
  {
    id: 'sh4',
    staffId: 's2',
    clientId: 'c2',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '12:00',
    type: 'Visit',
    status: 'Scheduled',
  },
  {
      id: 'sh5',
      staffId: 's3',
      clientId: 'c1',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      startTime: '09:00',
      endTime: '11:00',
      type: 'Visit',
      status: 'Scheduled'
  },
  // Unassigned Shift for Queue
  {
      id: 'sh_ua1',
      staffId: '', // Unassigned
      clientId: 'c3',
      date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
      startTime: '18:00',
      endTime: '20:00',
      type: 'Visit',
      status: 'Scheduled' // Use scheduled for unassigned in mock
  }
];

export const mockAuditLogs: AuditLog[] = [
    {
        id: 'log1',
        date: '2023-10-25 09:15',
        action: 'Viewed Client Profile',
        user: 'Elena Rodriguez',
        category: 'Data Access',
        details: 'Accessed clinical records for Arthur Thompson',
        severity: 'Low'
    },
    {
        id: 'log2',
        date: '2023-10-25 10:30',
        action: 'Failed Login Attempt',
        user: 'Unknown IP',
        category: 'Security',
        details: 'Multiple failed attempts for admin account',
        severity: 'High'
    },
    {
        id: 'log3',
        date: '2023-10-24 14:00',
        action: 'Modified Care Plan',
        user: 'Dr. Sarah Connor',
        category: 'Modification',
        details: 'Updated medication dosage for Maria Garcia',
        severity: 'Medium'
    }
];

export const mockKPIs: KPIData = {
  activeClients: 142,
  activeStaff: 38,
  upcomingShifts: 24,
  pendingIncidents: 2,
};

// 🇪🇸 SPAIN COMPLIANT COMPANY DOCUMENTS
export const mockCompanyDocs: CentralDocument[] = [
    // 1. Legal & Registration
    {
        id: 'co_leg_1', title: 'Certificado de Registro NIF/CIF', type: 'PDF', category: 'Legal',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2020-01-15', version: 1, language: 'Spanish', description: 'Tax Identification Number Registration'
    },
    {
        id: 'co_leg_2', title: 'Escritura de Constitución', type: 'PDF', category: 'Legal',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2020-01-10', version: 1, language: 'Spanish', description: 'Deed of Incorporation'
    },
    {
        id: 'co_leg_3', title: 'Certificado Digital (FNMT)', type: 'PDF', category: 'Legal',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Expiring Soon', uploadDate: '2022-05-20', expiryDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], version: 1, language: 'Spanish'
    },

    // 2. Insurance
    {
        id: 'co_ins_1', title: 'Seguro de Responsabilidad Civil Profesional', type: 'PDF', category: 'Insurance',
        department: 'Finance', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2024-01-01', expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], version: 4, language: 'Spanish', description: 'Professional Liability Insurance (Healthcare)'
    },
    {
        id: 'co_ins_2', title: 'Seguro de Accidentes de Trabajo (Convenio)', type: 'PDF', category: 'Insurance',
        department: 'HR', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2024-01-01', version: 2, language: 'Spanish'
    },

    // 3. Data Protection (GDPR / LOPDGDD)
    {
        id: 'co_gdpr_1', title: 'Registro de Actividades de Tratamiento (RAT)', type: 'PDF', category: 'Data Protection',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2023-06-01', version: 3, language: 'Spanish', description: 'GDPR Article 30 Record of Processing Activities'
    },
    {
        id: 'co_gdpr_2', title: 'Política de Privacidad (Empleados)', type: 'PDF', category: 'Data Protection',
        department: 'HR', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Staff', status: 'Active', uploadDate: '2023-05-15', version: 2, language: 'Spanish'
    },
    {
        id: 'co_gdpr_3', title: 'Designación Delegado Protección Datos (DPO)', type: 'PDF', category: 'Data Protection',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2023-01-10', version: 1, language: 'Spanish'
    },

    // 4. Health & Safety (PRL)
    {
        id: 'co_prl_1', title: 'Plan de Prevención de Riesgos Laborales', type: 'PDF', category: 'Health & Safety',
        department: 'HR', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Staff', status: 'Active', uploadDate: '2023-09-01', version: 2, language: 'Spanish', description: 'Occupational Risk Prevention Plan'
    },
    {
        id: 'co_prl_2', title: 'Evaluación de Riesgos (Domicilios)', type: 'PDF', category: 'Health & Safety',
        department: 'Operations', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Staff', status: 'Active', uploadDate: '2023-09-10', version: 1, language: 'Spanish', description: 'Risk Assessment for Home Visits'
    },
    {
        id: 'co_prl_3', title: 'Protocolo de Actuación ante Agresiones', type: 'PDF', category: 'Health & Safety',
        department: 'Operations', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Staff', status: 'Active', uploadDate: '2022-11-05', version: 1, language: 'Spanish'
    },

    // 5. Governance & Quality
    {
        id: 'co_gov_1', title: 'Manual de Buenas Prácticas Asistenciales', type: 'PDF', category: 'Governance',
        department: 'Clinical', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Staff', status: 'Active', uploadDate: '2023-02-01', version: 3, language: 'Spanish', description: 'Good Practice Guide for Care Staff'
    },
    {
        id: 'co_gov_2', title: 'Hoja de Reclamaciones (Junta de Andalucía)', type: 'PDF', category: 'Governance',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'Costa del Sol', visibility: 'Public', status: 'Active', uploadDate: '2022-01-01', version: 1, language: 'Spanish'
    },

    // 6. Contracts
    {
        id: 'co_con_1', title: 'Contrato de Arrendamiento (Oficina Marbella)', type: 'PDF', category: 'Contract',
        department: 'Admin', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'Costa del Sol', visibility: 'Internal', status: 'Active', uploadDate: '2021-06-01', version: 1, language: 'Spanish'
    },
    {
        id: 'co_con_2', title: 'Contrato Servicios Gestoría Fiscal', type: 'PDF', category: 'Contract',
        department: 'Finance', linkedEntityType: 'Company', linkedEntityName: 'Angels Nursing Care S.L.',
        region: 'All', visibility: 'Internal', status: 'Active', uploadDate: '2020-02-15', version: 1, language: 'Spanish'
    }
];

export const getMockCentralDocuments = (): CentralDocument[] => {
    const docs: CentralDocument[] = [...mockCompanyDocs];

    // Add Staff Docs
    mockStaff.forEach(s => {
        s.documents.forEach(d => {
            docs.push({
                id: d.id,
                title: d.name,
                type: d.type,
                category: d.category,
                department: 'HR',
                linkedEntityId: s.id,
                linkedEntityType: 'Staff',
                linkedEntityName: `${s.firstName} ${s.lastName}`,
                region: s.region,
                visibility: 'Internal',
                status: 'Active', // Default
                uploadDate: d.date,
                version: 1
            });
        });
        // Convert qualifications to documents if url exists (optional, keeping separate for now or merge)
    });

    // Add Client Docs
    mockClients.forEach(c => {
        c.documents.forEach(d => {
             docs.push({
                id: d.id,
                title: d.name,
                type: d.type,
                category: d.category,
                department: d.category === 'Medical' ? 'Clinical' : 'Admin',
                linkedEntityId: c.id,
                linkedEntityType: 'Client',
                linkedEntityName: `${c.firstName} ${c.lastName}`,
                region: c.region,
                visibility: 'Staff',
                status: 'Active', // Default
                uploadDate: d.date,
                version: 1
            });
        });
        // Add Invoices as docs
        c.invoices.forEach(inv => {
             docs.push({
                id: `doc_${inv.id}`,
                title: `Invoice #${inv.number}`,
                type: 'PDF',
                category: 'Invoice',
                department: 'Finance',
                linkedEntityId: c.id,
                linkedEntityType: 'Client',
                linkedEntityName: `${c.firstName} ${c.lastName}`,
                region: c.region,
                visibility: 'Family',
                status: inv.status === 'Paid' ? 'Active' : 'Pending Review',
                uploadDate: inv.date,
                version: 1
            });
        });
    });

    return docs;
};