
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

// --- DATA STORE (Simulated DB) ---
let users = [
    { id: 'u1', name: 'System Admin', email: 'admin@angelsnursing.es', password: 'password', role: 'super_admin' }
];

let clients = [
    {
        id: 'c1', firstName: 'Arthur', lastName: 'Thompson', region: 'Costa del Sol', city: 'Marbella', status: 'Active', careLevel: 'High', primaryCondition: 'Dementia',
        address: 'Villa Rosa, Calle 5', postalCode: '29600', dob: '1945-06-15', gender: 'Male', billingType: 'Private',
        medicalConditions: [{ name: 'Hypertension', status: 'Active' }], medications: [], allergies: ['Penicillin'], dnrStatus: true,
        emergencyContacts: [], familyAccess: [], recentNotes: [], documents: [], careTasks: [], invoices: []
    }
];

let staff = [
    { id: 's1', firstName: 'Elena', lastName: 'Rodriguez', email: 'elena.r@angels.es', role: 'Registered Nurse', region: 'Costa del Sol', status: 'Active', complianceStatus: 'Compliant', phone: '+34 600 000 001', hourlyRate: 18.5, documents: [], availability: [] }
];

let shifts = [
    { id: 'sh1', date: new Date().toISOString().split('T')[0], startTime: '09:00', endTime: '13:00', type: 'Visit', status: 'Scheduled', staffId: 's1', clientId: 'c1' }
];

let expenses = [
    { id: 'ex1', category: 'Supplies', description: 'Medical Gloves', amount: 45.50, taxRate: 21, date: '2023-10-20', status: 'Paid', region: 'Costa del Sol' }
];

let settings = {
    site_hero_bg: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200",
    site_hero_bg_opacity: 70,
    site_hero_secondary: "https://images.unsplash.com/photo-1576765608596-b2042ad8be0a?auto=format&fit=crop&q=80&w=1000"
};

const app = express();
app.use(cors());
app.use(express.json());

// --- AUTH ROUTES ---
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: 'live-session-token-' + Date.now(), user });
});

app.post('/api/auth/setup', (req, res) => {
    const { name, email, password } = req.body;
    const newUser = { id: 'u' + Date.now(), name, email, password, role: 'super_admin' };
    users.push(newUser as any);
    res.json({ success: true, user: newUser });
});

// --- RESOURCE ROUTES ---
app.get('/api/clients', (req, res) => res.json(clients));
app.post('/api/clients', (req, res) => {
    const newClient = { ...req.body, id: 'c' + Date.now(), invoices: [] };
    clients.push(newClient);
    res.json(newClient);
});

app.get('/api/staff', (req, res) => res.json(staff));
app.post('/api/staff', (req, res) => {
    const newStaff = { ...req.body, id: 's' + Date.now(), documents: [], availability: [] };
    staff.push(newStaff);
    res.json(newStaff);
});

app.get('/api/shifts', (req, res) => res.json(shifts));
app.post('/api/shifts', (req, res) => {
    const newShift = { ...req.body, id: 'sh' + Date.now() };
    shifts.push(newShift);
    res.json(newShift);
});

app.get('/api/expenses', (req, res) => res.json(expenses));
app.post('/api/expenses', (req, res) => {
    const newExpense = { ...req.body, id: 'ex' + Date.now() };
    expenses.push(newExpense);
    res.json(newExpense);
});

app.get('/api/invoices', (req, res) => {
    const allInvoices = clients.flatMap(c => (c.invoices || []).map(i => ({
        ...i, clientName: `${c.firstName} ${c.lastName}`, clientRegion: c.region
    })));
    res.json(allInvoices);
});

app.get('/api/settings', (req, res) => res.json(settings));
app.post('/api/settings', (req, res) => {
    settings = { ...settings, ...req.body };
    res.json(settings);
});

// Added missing messaging routes to avoid runtime 404s
app.get('/api/messages', (req, res) => res.json([]));
app.get('/api/messages/:id', (req, res) => res.json({ id: req.params.id, messages: [] }));
app.post('/api/messages/:id/send', (req, res) => res.json({ id: 'm' + Date.now(), body: req.body.text, createdAt: new Date().toISOString(), type: 'USER' }));
app.post('/api/messages/:id/read', (req, res) => res.json({ success: true }));
app.post('/api/messages', (req, res) => res.json({ id: 'conv' + Date.now(), ...req.body }));

// Added missing document routes to avoid runtime 404s
app.get('/api/documents', (req, res) => res.json([]));
app.get('/api/documents/:id/download', (req, res) => res.send('File Content'));

// Added missing contract routes to avoid runtime 404s
app.post('/api/contracts/:id/otp', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/verify', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/sign', (req, res) => res.json({ success: true, evidence: {} }));
app.post('/api/contracts/upload/:staffId', (req, res) => res.json({ id: 'con' + Date.now(), createdAt: new Date().toISOString(), status: 'UPLOADED_PARSED', meta: { contractType: 'Indefinido' } }));
app.post('/api/contracts/:id/confirm', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/approve', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/finalize', (req, res) => res.json({ success: true }));

// Added missing export routes to avoid runtime 404s
app.post('/api/exports/inspection', (req, res) => res.json({ success: true }));

// Added missing AI query route to handle search grounding/RAG requests
app.post('/api/ai/query', (req, res) => {
    res.json({ 
        answer: "This is a placeholder AI response. In production, this would use the RAG pipeline.", 
        sources: [], 
        recommendedActions: [], 
        auditId: "audit_" + Date.now() 
    });
});

// --- PUBLIC LEAD INTAKE ---
app.post('/api/public/appointment-request', (req, res) => {
    const newLead = {
        id: 'c_lead_' + Date.now(),
        ...req.body,
        status: 'Assessment',
        invoices: [], recentNotes: [], documents: [], medications: [], medicalConditions: [], careTasks: []
    };
    clients.push(newLead);
    res.json({ success: true, clientId: newLead.id });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Live Backend Running on http://localhost:${PORT}`));
