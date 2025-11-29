
import { Client, Staff, Shift, KPIData } from '../types';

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
    qualifications: [
      { id: 'q1', name: 'Enfermería Degree', issuer: 'Universidad de Málaga', dateObtained: '2015-06-30', status: 'Valid' },
      { id: 'q2', name: 'Advanced Life Support', issuer: 'ERC', dateObtained: '2023-01-10', expiryDate: '2025-01-10', status: 'Valid' }
    ],
    leaveRequests: [],
    assignedClientIds: ['c1', 'c3']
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
    qualifications: [
      { id: 'q3', name: 'Care Certificate', issuer: 'UK Health', dateObtained: '2019-09-01', status: 'Valid' },
      { id: 'q4', name: 'Manual Handling', issuer: 'Training Co', dateObtained: '2022-10-01', expiryDate: '2023-11-01', status: 'Expiring Soon' }
    ],
    leaveRequests: [
      { id: 'l1', type: 'Annual', startDate: '2023-12-20', endDate: '2023-12-27', status: 'Approved' }
    ],
    assignedClientIds: ['c1']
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
    qualifications: [
      { id: 'q5', name: 'NVQ Level 3 Health & Social Care', issuer: 'City & Guilds', dateObtained: '2018-07-15', status: 'Valid' },
      { id: 'q6', name: 'Dementia Care Award', issuer: 'Alzheimers Soc', dateObtained: '2021-05-20', status: 'Valid' }
    ],
    leaveRequests: [
      { id: 'l2', type: 'Sick', startDate: '2023-10-20', endDate: '2023-10-25', status: 'Approved', reason: 'Flu' }
    ],
    assignedClientIds: ['c2']
  },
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
       // VAT calculation: 2024.79 * 0.21 = 425.2059 -> 425.21. Total = 2450.00
       { id: 'inv1', number: 'ANC-2024-00001', date: '2024-03-01', dueDate: '2024-03-31', status: 'Paid', subtotal: 2024.79, taxRate: 21, taxAmount: 425.21, total: 2450.00 },
       { id: 'inv2', number: 'ANC-2024-00002', date: '2024-04-01', dueDate: '2024-04-30', status: 'Sent', subtotal: 2024.79, taxRate: 21, taxAmount: 425.21, total: 2450.00 }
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
       { id: 'inv3', number: 'ANC-2024-00003', date: '2024-03-01', dueDate: '2024-03-31', status: 'Paid', subtotal: 1000.00, taxRate: 21, taxAmount: 210.00, total: 1210.00 }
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
];

export const mockShifts: Shift[] = [
  {
    id: 'sh1',
    staffId: 's1',
    clientId: 'c1',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '11:00',
    type: 'Visit',
    status: 'Completed',
  },
  {
    id: 'sh2',
    staffId: 's2',
    clientId: 'c3',
    date: new Date().toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '15:00',
    type: 'Visit',
    status: 'In Progress',
  },
  {
    id: 'sh3',
    staffId: 's1',
    clientId: 'c2',
    date: new Date().toISOString().split('T')[0],
    startTime: '18:00',
    endTime: '20:00',
    type: 'Visit',
    status: 'Scheduled',
  },
];

export const mockKPIs: KPIData = {
  activeClients: 142,
  activeStaff: 38,
  upcomingShifts: 24,
  pendingIncidents: 2,
};
