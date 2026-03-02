// ---------------------------------------------------------------------------
// Angels Nursing Backend — Production-Grade Express Server
// ---------------------------------------------------------------------------

import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import helmet from 'helmet';

// Middleware
import { authenticateToken, JWT_SECRET } from './middleware/auth';
import { authorize, requirePermission } from './middleware/authorize';
import { validate } from './middleware/validate';
import { requestLogger } from './middleware/logger';

// Schemas
import {
  loginSchema,
  setupSchema,
  createClientSchema,
  createStaffSchema,
  updateStaffSchema,
  createShiftSchema,
  createExpenseSchema,
  contactSubmissionSchema,
  sendMessageSchema,
} from './schemas/index';

// Services
import { generateAnswer } from './services/geminiClient';

// ---------------------------------------------------------------------------
// DATA STORE (Simulated DB — will migrate to Prisma)
// ---------------------------------------------------------------------------
let users: any[] = [
  {
    id: 'u1',
    name: 'System Admin',
    email: 'admin@angelsnursing.es',
    password: bcrypt.hashSync('password', 10),
    role: 'super_admin',
  },
];

let clients: any[] = [
  {
    id: 'c1',
    firstName: 'Arthur',
    lastName: 'Thompson',
    region: 'Costa del Sol',
    city: 'Marbella',
    status: 'Active',
    careLevel: 'High',
    primaryCondition: 'Dementia',
    address: 'Villa Rosa, Calle 5',
    postalCode: '29600',
    dob: '1945-06-15',
    gender: 'Male',
    billingType: 'Private',
    medicalConditions: [{ name: 'Hypertension', status: 'Active' }],
    medications: [],
    allergies: ['Penicillin'],
    dnrStatus: true,
    emergencyContacts: [],
    familyAccess: [],
    recentNotes: [],
    documents: [],
    careTasks: [],
    invoices: [],
  },
];

let staff: any[] = [
  {
    id: 's1',
    firstName: 'Elena',
    lastName: 'Rodriguez',
    email: 'elena.r@angels.es',
    role: 'nurse',
    region: 'Costa del Sol',
    status: 'Active',
    complianceStatus: 'compliant',
    phone: '+34 600 000 001',
    hourlyRate: 18.5,
    documents: [],
    availability: [],
    employmentType: 'contract',
  },
];

let onboardingSubmissions: any[] = [];

let shifts: any[] = [
  {
    id: 'sh1',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '13:00',
    type: 'Visit',
    status: 'Scheduled',
    staffId: 's1',
    clientId: 'c1',
  },
];

let expenses: any[] = [
  {
    id: 'ex1',
    supplierId: 'sup1',
    supplierName: 'Clinical Supplies S.L.',
    category: 'Direct Cost: Clinical Supplies',
    description: 'Medical Gloves',
    netAmount: 37.6,
    taxAmount: 7.9,
    taxRate: 21,
    totalAmount: 45.5,
    date: '2023-10-20',
    dueDate: '2023-11-20',
    status: 'Paid',
    region: 'Costa del Sol',
    costCentre: { region: 'Costa del Sol', department: 'Operations', serviceType: 'Home Care' },
    approvalLog: [],
  },
];

let settings: Record<string, any> = {
  site_hero_bg:
    'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200',
  site_hero_bg_opacity: 70,
  site_hero_secondary:
    'https://images.unsplash.com/photo-1576765608596-b2042ad8be0a?auto=format&fit=crop&q=80&w=1000',
};

// ---------------------------------------------------------------------------
// COMPLIANCE ENGINE
// ---------------------------------------------------------------------------
function computeComplianceStatus(staffMember: any): string {
  const docs = staffMember.documents || [];
  const now = Date.now();

  // Minimal required docs for ALL staff
  const required: string[] = ['ID', 'DelitosSexuales'];

  // Role-based requirements
  if (staffMember.role === 'nurse') {
    required.push('NursingDegree', 'NurseCollegeRegistration', 'Insurance');
  }

  // Autonomo requirements
  if (staffMember.employmentType === 'autonomo') {
    required.push('AutonomoRETA', 'AutonomoHacienda');
  }

  // Missing or unverified docs
  const missing = required.filter(
    (r) => !docs.some((d: any) => d.type === r && d.status === 'verified'),
  );
  if (missing.length > 0) return 'non_compliant';

  // Expiring soon (30 days)
  const expiringSoon = docs.some((d: any) => {
    if (!d.expiryDate) return false;
    const exp = new Date(d.expiryDate).getTime();
    return exp - now < 30 * 24 * 60 * 60 * 1000;
  });

  return expiringSoon ? 'expiring' : 'compliant';
}

// ---------------------------------------------------------------------------
// EXPRESS APP SETUP
// ---------------------------------------------------------------------------
const app = express();

// Security headers
app.use(helmet());

// CORS — lock to specific origin in production
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  }),
);

// Body parser with size limit
app.use(express.json({ limit: '10mb' }));

// Request logging (global)
app.use(requestLogger);

// Ensure uploads dir exists
const uploadsDir = path.resolve('uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ---------------------------------------------------------------------------
// HELPER: sign JWT
// ---------------------------------------------------------------------------
function signToken(user: { id: string; email: string; role: string; name: string }): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '24h' },
  );
}

// ===========================================================================
// PUBLIC ROUTES (no authentication required)
// ===========================================================================

// --- Auth: Login ---
app.post('/api/auth/login', validate(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = users.find((u) => u.email === email);

    if (!user) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const token = signToken(user);
    const { password: _pw, ...safeUser } = user;

    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

// --- Auth: Initial Setup ---
app.post('/api/auth/setup', validate(setupSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;

    // Prevent duplicate emails
    if (users.find((u) => u.email === email)) {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: any = {
      id: 'u' + Date.now(),
      name,
      email,
      password: hashedPassword,
      role: 'super_admin',
    };
    users.push(newUser);

    const token = signToken(newUser);
    const { password: _pw, ...safeUser } = newUser;

    res.json({ success: true, token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

// --- Public: Appointment Request ---
app.post('/api/public/appointment-request', (req: Request, res: Response, next: NextFunction) => {
  try {
    const newLead = {
      id: 'c_lead_' + Date.now(),
      ...req.body,
      status: 'Assessment',
      invoices: [],
      recentNotes: [],
      documents: [],
      medications: [],
      medicalConditions: [],
      careTasks: [],
    };
    clients.push(newLead);
    res.json({ success: true, clientId: newLead.id });
  } catch (err) {
    next(err);
  }
});

// --- Public: Contact Form ---
app.post('/api/public/contact', validate(contactSubmissionSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, email, phone, region, serviceInterest, message, source, createdAt } = req.body;

    const entry = {
      id: `contact_${Date.now()}`,
      fullName,
      email,
      phone: phone || '',
      region: region || '',
      serviceInterest: serviceInterest || '',
      message,
      source: source || 'unknown',
      createdAt: createdAt || new Date().toISOString(),
    };

    const filePath = path.resolve('uploads', 'contact-submissions.jsonl');
    fs.appendFileSync(filePath, JSON.stringify(entry) + '\n', 'utf8');

    res.json({ success: true, id: entry.id });
  } catch (err) {
    next(err);
  }
});

// ===========================================================================
// PROTECTED ROUTES (authentication required)
// ===========================================================================

// --- Clients ---
app.get('/api/clients', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(clients);
  } catch (err) {
    next(err);
  }
});

app.post(
  '/api/clients',
  authenticateToken,
  validate(createClientSchema),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const newClient = { ...req.body, id: 'c' + Date.now(), invoices: [] };
      clients.push(newClient);
      res.json(newClient);
    } catch (err) {
      next(err);
    }
  },
);

// --- Staff ---
app.get(
  '/api/staff',
  authenticateToken,
  requirePermission('staff:view_all'),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(staff);
    } catch (err) {
      next(err);
    }
  },
);

app.post(
  '/api/staff',
  authenticateToken,
  requirePermission('staff:create'),
  validate(createStaffSchema),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const newStaff = { ...req.body, id: 's' + Date.now(), documents: [], availability: [] };
      newStaff.complianceStatus = computeComplianceStatus(newStaff);
      staff.push(newStaff);
      res.json(newStaff);
    } catch (err) {
      next(err);
    }
  },
);

app.patch(
  '/api/staff/:id',
  authenticateToken,
  requirePermission('staff:edit_clinical'),
  validate(updateStaffSchema),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const idx = staff.findIndex((s: any) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Staff member not found.' });
        return;
      }

      staff[idx] = { ...staff[idx], ...req.body, updatedAt: new Date().toISOString() };
      staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);
      res.json(staff[idx]);
    } catch (err) {
      next(err);
    }
  },
);

// --- Onboarding Submission ---
app.post(
  '/api/staff/:id/onboarding',
  authenticateToken,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const staffId = req.params.id;
      const submission = req.body;

      onboardingSubmissions.push({
        id: `sub_${Date.now()}`,
        staffId,
        ...submission,
        receivedAt: new Date().toISOString(),
      });

      const idx = staff.findIndex((s) => s.id === staffId);
      if (idx !== -1) {
        staff[idx] = {
          ...staff[idx],
          onboardingCompleted: true,
          onboardingDate: new Date().toISOString(),
          address: submission.personalDetails?.address || staff[idx].address,
          city: submission.personalDetails?.city || staff[idx].city,
          bankDetails: submission.employmentDetails?.bankDetails || staff[idx].bankDetails,
          availability: submission.availability || staff[idx].availability,
        };
      }

      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  },
);

// --- Staff Documents Sub-Routes ---
app.post(
  '/api/staff/:id/documents',
  authenticateToken,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const idx = staff.findIndex((s: any) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Staff member not found.' });
        return;
      }

      const doc = {
        id: `doc_${Date.now()}`,
        type: req.body.type,
        name: req.body.name || req.body.type,
        status: req.body.status || 'pending',
        issueDate: req.body.issueDate || null,
        expiryDate: req.body.expiryDate || null,
        fileUrl: req.body.fileUrl || null,
        verifiedBy: req.body.verifiedBy || null,
        verifiedAt: req.body.verifiedAt || null,
        notes: req.body.notes || '',
        createdAt: new Date().toISOString(),
      };

      staff[idx].documents = staff[idx].documents || [];
      staff[idx].documents.push(doc);
      staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);

      res.json(doc);
    } catch (err) {
      next(err);
    }
  },
);

app.patch(
  '/api/staff/:id/documents/:docId',
  authenticateToken,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const idx = staff.findIndex((s: any) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Staff member not found.' });
        return;
      }

      const docs = staff[idx].documents || [];
      const dIdx = docs.findIndex((d: any) => d.id === req.params.docId);
      if (dIdx === -1) {
        res.status(404).json({ error: 'Document not found.' });
        return;
      }

      docs[dIdx] = { ...docs[dIdx], ...req.body, updatedAt: new Date().toISOString() };
      staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);

      res.json(docs[dIdx]);
    } catch (err) {
      next(err);
    }
  },
);

app.delete(
  '/api/staff/:id/documents/:docId',
  authenticateToken,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const idx = staff.findIndex((s: any) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Staff member not found.' });
        return;
      }

      staff[idx].documents = (staff[idx].documents || []).filter(
        (d: any) => d.id !== req.params.docId,
      );
      staff[idx].complianceStatus = computeComplianceStatus(staff[idx]);

      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  },
);

// --- Shifts ---
app.get('/api/shifts', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(shifts);
  } catch (err) {
    next(err);
  }
});

app.post(
  '/api/shifts',
  authenticateToken,
  validate(createShiftSchema),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const newShift = { ...req.body, id: 'sh' + Date.now() };
      shifts.push(newShift);
      res.json(newShift);
    } catch (err) {
      next(err);
    }
  },
);

// --- Expenses ---
app.get('/api/expenses', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(expenses);
  } catch (err) {
    next(err);
  }
});

app.post(
  '/api/expenses',
  authenticateToken,
  validate(createExpenseSchema),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const newExpense = { ...req.body, id: 'ex' + Date.now() };
      expenses.push(newExpense);
      res.json(newExpense);
    } catch (err) {
      next(err);
    }
  },
);

// --- Invoices ---
app.get('/api/invoices', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    const allInvoices = clients.flatMap((c) =>
      (c.invoices || []).map((i: any) => ({
        ...i,
        clientName: `${c.firstName} ${c.lastName}`,
        clientRegion: c.region,
      })),
    );
    res.json(allInvoices);
  } catch (err) {
    next(err);
  }
});

// --- Settings ---
app.get('/api/settings', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

app.post('/api/settings', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    settings = { ...settings, ...req.body };
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

app.post('/api/settings/reset', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    settings = {
      site_hero_bg:
        'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200',
      site_hero_bg_opacity: 70,
      site_hero_secondary:
        'https://images.unsplash.com/photo-1576765608596-b2042ad8be0a?auto=format&fit=crop&q=80&w=1000',
    };
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

// --- Messaging ---
app.get('/api/messages', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json([]);
  } catch (err) {
    next(err);
  }
});

app.get('/api/messages/:id', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ id: req.params.id, messages: [] });
  } catch (err) {
    next(err);
  }
});

app.post(
  '/api/messages/:id/send',
  authenticateToken,
  validate(sendMessageSchema),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        id: 'm' + Date.now(),
        body: req.body.text,
        createdAt: new Date().toISOString(),
        type: 'USER',
      });
    } catch (err) {
      next(err);
    }
  },
);

app.post('/api/messages/:id/read', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/messages', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ id: 'conv' + Date.now(), ...req.body });
  } catch (err) {
    next(err);
  }
});

// --- Notifications ---
app.get('/api/notifications', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json([]);
  } catch (err) {
    next(err);
  }
});

// --- Documents ---
app.get('/api/documents', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json([]);
  } catch (err) {
    next(err);
  }
});

app.get('/api/documents/:id/download', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.send('File Content');
  } catch (err) {
    next(err);
  }
});

// --- Contracts ---
app.post('/api/contracts/:id/otp', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/contracts/:id/verify', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/contracts/:id/sign', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, evidence: {} });
  } catch (err) {
    next(err);
  }
});

app.post('/api/contracts/upload/:staffId', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      id: 'con' + Date.now(),
      createdAt: new Date().toISOString(),
      status: 'UPLOADED_PARSED',
      meta: { contractType: 'Indefinido' },
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/contracts/:id/confirm', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/contracts/:id/approve', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/contracts/:id/finalize', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// --- Exports ---
app.post('/api/exports/inspection', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// --- AI Query (legacy RAG endpoint) ---
app.post('/api/ai/query', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      answer:
        'This is a placeholder AI response. In production, this would use the RAG pipeline.',
      sources: [],
      recommendedActions: [],
      auditId: 'audit_' + Date.now(),
    });
  } catch (err) {
    next(err);
  }
});

// --- AI Chat (Gemini proxy) ---
app.post('/api/ai/chat', authenticateToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, language } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'A "message" string is required.' });
      return;
    }

    const result = await generateAnswer({
      systemPrompt:
        'You are a helpful AI assistant for Angels Nursing, a home care company operating in Spain. Answer questions accurately and concisely.',
      userPrompt: message,
      contextChunks: [],
      language: language === 'es' ? 'es' : 'en',
    });

    res.json({ reply: result.text });
  } catch (err) {
    next(err);
  }
});

// ===========================================================================
// GLOBAL ERROR HANDLER
// ===========================================================================
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ===========================================================================
// START SERVER
// ===========================================================================
const PORT = parseInt(process.env.PORT || '3001', 10);
app.listen(PORT, () => {
  console.log(`Angels Backend running on http://localhost:${PORT}`);
  console.log(`  Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`  CORS origin : ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

// ---------------------------------------------------------------------------
// New npm packages required (add to package.json dependencies):
//   helmet
//   express-rate-limit
// ---------------------------------------------------------------------------
