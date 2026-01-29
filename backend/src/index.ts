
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

let staff: any[] = [
    { id: 's1', firstName: 'Elena', lastName: 'Rodriguez', email: 'elena.r@angels.es', role: 'nurse', region: 'Costa del Sol', status: 'Active', complianceStatus: 'compliant', phone: '+34 600 000 001', hourlyRate: 18.5, documents: [], availability: [], employmentType: 'contract' }
];

let onboardingSubmissions: any[] = [];

let shifts = [
    { id: 'sh1', date: new Date().toISOString().split('T')[0], startTime: '09:00', endTime: '13:00', type: 'Visit', status: 'Scheduled', staffId: 's1', clientId: 'c1' }
];

let expenses = [
    // Fix: Aligning with Expense type and corrected LedgerCategory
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

let settings = {
    site_hero_bg: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200",
    site_hero_bg_opacity: 70,
    site_hero_secondary: "https://images.unsplash.com/photo-1576765608596-b2042ad8be0a?auto=format&fit=crop&q=80&w=1000"
};

// --- COMPLIANCE ENGINE ---
function computeComplianceStatus(staffMember: any) {
  const docs = staffMember.documents || [];
  const now = Date.now();

  // Minimal required docs for ALL staff
  const required = ["ID", "DelitosSexuales"];

  // Role-based requirements
  if (staffMember.role === "nurse") {
    required.push("NursingDegree", "NurseCollegeRegistration", "Insurance");
  }

  // Autonomo requirements
  if (staffMember.employmentType === "autonomo") {
    required.push("AutonomoRETA", "AutonomoHacienda");
  }

  // Missing or unverified docs
  const missing = required.filter((r) => !docs.some((d: any) => d.type === r && d.status === "verified"));
  if (missing.length > 0) return "non_compliant";

  // Expiring soon (30 days)
  const expiringSoon = docs.some((d: any) => {
    if (!d.expiryDate) return false;
    const exp = new Date(d.expiryDate).getTime();
    return exp - now < 30 * 24 * 60 * 60 * 1000;
  });

  return expiringSoon ? "expiring" : "compliant";
}

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads dir exists
const uploadsDir = path.resolve("uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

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
    newStaff.complianceStatus = computeComplianceStatus(newStaff);
    staff.push(newStaff);
    res.json(newStaff);
});

app.patch("/api/staff/:id", (req, res) => {
  const idx = staff.findIndex((s: any) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  staff[idx] = { ...staff[idx], ...req.body, updatedAt: new Date().toISOString() };
  staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);
  return res.json(staff[idx]);
});

// --- ONBOARDING SUBMISSION ---
app.post("/api/staff/:id/onboarding", (req, res) => {
  const staffId = req.params.id;
  const submission = req.body;
  
  onboardingSubmissions.push({
    id: `sub_${Date.now()}`,
    staffId,
    ...submission,
    receivedAt: new Date().toISOString()
  });

  const idx = staff.findIndex(s => s.id === staffId);
  if (idx !== -1) {
    staff[idx] = { 
      ...staff[idx], 
      onboardingCompleted: true, 
      onboardingDate: new Date().toISOString(),
      // Auto-update common fields from onboarding
      address: submission.personalDetails?.address || staff[idx].address,
      city: submission.personalDetails?.city || staff[idx].city,
      bankDetails: submission.employmentDetails?.bankDetails || staff[idx].bankDetails,
      availability: submission.availability || staff[idx].availability
    };
  }

  res.json({ success: true });
});

// --- STAFF DOCUMENTS SUB-ROUTES ---
app.post("/api/staff/:id/documents", (req, res) => {
  const idx = staff.findIndex((s: any) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const doc = {
    id: `doc_${Date.now()}`,
    type: req.body.type, // e.g. "ID", "DelitosSexuales", "Insurance", "NursingDegree"
    name: req.body.name || req.body.type,
    status: req.body.status || "pending", // pending | verified | rejected
    issueDate: req.body.issueDate || null,
    expiryDate: req.body.expiryDate || null,
    fileUrl: req.body.fileUrl || null,
    verifiedBy: req.body.verifiedBy || null,
    verifiedAt: req.body.verifiedAt || null,
    notes: req.body.notes || "",
    createdAt: new Date().toISOString(),
  };

  staff[idx].documents = staff[idx].documents || [];
  staff[idx].documents.push(doc);

  // Update compliance status quick rule
  staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);

  return res.json(doc);
});

app.patch("/api/staff/:id/documents/:docId", (req, res) => {
  const idx = staff.findIndex((s: any) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const docs = staff[idx].documents || [];
  const dIdx = docs.findIndex((d: any) => d.id === req.params.docId);
  if (dIdx === -1) return res.status(404).json({ error: "Doc not found" });

  docs[dIdx] = { ...docs[dIdx], ...req.body, updatedAt: new Date().toISOString() };
  staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);

  return res.json(docs[dIdx]);
});

app.delete("/api/staff/:id/documents/:docId", (req, res) => {
  const idx = staff.findIndex((s: any) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  staff[idx].documents = (staff[idx].documents || []).filter((d: any) => d.id !== req.params.docId);
  staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);

  return res.json({ success: true });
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

app.post('/api/settings/reset', (req, res) => {
    settings = {
        site_hero_bg: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200",
        site_hero_bg_opacity: 70,
        site_hero_secondary: "https://images.unsplash.com/photo-1576765608596-b2042ad8be0a?auto=format&fit=crop&q=80&w=1000"
    };
    res.json(settings);
});

// Messaging routes
app.get('/api/messages', (req, res) => res.json([]));
app.get('/api/messages/:id', (req, res) => res.json({ id: req.params.id, messages: [] }));
app.post('/api/messages/:id/send', (req, res) => res.json({ id: 'm' + Date.now(), body: req.body.text, createdAt: new Date().toISOString(), type: 'USER' }));
app.post('/api/messages/:id/read', (req, res) => res.json({ success: true }));
app.post('/api/messages', (req, res) => res.json({ id: 'conv' + Date.now(), ...req.body }));

// Added notifications API route to support platform alerts in Messages.tsx
app.get('/api/notifications', (req, res) => res.json([]));

// Document routes
app.get('/api/documents', (req, res) => res.json([]));
app.get('/api/documents/:id/download', (req, res) => res.send('File Content'));

// Contract routes
app.post('/api/contracts/:id/otp', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/verify', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/sign', (req, res) => res.json({ success: true, evidence: {} }));
app.post('/api/contracts/upload/:staffId', (req, res) => res.json({ id: 'con' + Date.now(), createdAt: new Date().toISOString(), status: 'UPLOADED_PARSED', meta: { contractType: 'Indefinido' } }));
app.post('/api/contracts/:id/confirm', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/approve', (req, res) => res.json({ success: true }));
app.post('/api/contracts/:id/finalize', (req, res) => res.json({ success: true }));

// Export routes
app.post('/api/exports/inspection', (req, res) => res.json({ success: true }));

// AI query route
app.post('/api/ai/query', (req, res) => {
    res.json({ 
        answer: "This is a placeholder AI response. In production, this would use the RAG pipeline.", 
        sources: [], 
        recommendedActions: [], 
        auditId: "audit_" + Date.now() 
    });
});

// --- PUBLIC ROUTES ---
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

app.post("/api/public/contact", (req, res) => {
  const { fullName, email, phone, region, serviceInterest, message, source, createdAt } = req.body || {};

  if (!fullName || !email || !message) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const entry = {
    id: `contact_${Date.now()}`,
    fullName,
    email,
    phone: phone || "",
    region: region || "",
    serviceInterest: serviceInterest || "",
    message,
    source: source || "unknown",
    createdAt: createdAt || new Date().toISOString(),
  };

  const filePath = path.resolve("uploads", "contact-submissions.jsonl");
  fs.appendFileSync(filePath, JSON.stringify(entry) + "\n", "utf8");

  return res.json({ success: true, id: entry.id });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Live Backend Running on http://localhost:${PORT}`));
