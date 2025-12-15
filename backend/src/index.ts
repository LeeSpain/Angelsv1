import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import multer from 'multer';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import archiver from 'archiver';

// Initialize Prisma
const prisma = new PrismaClient();
const app = express();

// Configure Uploads
const upload = multer({ dest: 'uploads/' });

// Middleware
app.use(cors());
app.use(express.json());

// --- TYPES ---
interface AuthRequest extends Request {
  user?: { id: string; role: string; email: string };
  file?: any; 
  headers: any;
  params: any;
  body: any;
}

// --- MIDDLEWARE ---

// 1. Authentication Middleware (Placeholder Token Parsing)
const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization;
  
  if (!token) return res.status(401).json({ error: 'Unauthorized: No token provided' });

  // SIMULATION: In production, verify JWT here.
  // For MVP, we check a custom header 'x-mock-role' to simulate different users, 
  // or default to an admin/accountant user if not present.
  const mockRole = req.headers['x-mock-role'] as string || 'accountant';
  const mockId = req.headers['x-mock-user-id'] as string || 'u1';

  req.user = { 
      id: mockId, 
      role: mockRole, 
      email: 'user@angels.es' 
  };
  
  next();
};

// 2. Role Authorization Middleware
const requireRole = (allowedRoles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    // Super admin can access everything
    if (req.user.role === 'super_admin') return next();

    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: `Forbidden: Requires one of [${allowedRoles.join(', ')}]` });
    }
    next();
};

// --- ROUTES ---

// AUTH
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  // Mock login - in real app, check DB and bcrypt password
  if (password === 'password') {
    let role = 'staff';
    if (email.includes('admin')) role = 'admin';
    if (email.includes('accountant')) role = 'accountant';
    
    res.json({
      token: 'mock-jwt-token-123',
      user: { id: 'u1', name: 'Dr. Sarah', role, email }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// STAFF (Accountants need view access for payroll, but not edit clinical)
app.get('/api/staff', requireAuth, requireRole(['admin', 'hr_finance', 'accountant', 'scheduler']), async (req, res) => {
  const staff = await prisma.staff.findMany({
    include: { contracts: true, documents: true }
  });
  res.json(staff);
});

// CONTRACTS
// Upload: Admin/HR/Accountant
app.post('/api/contracts/:staffId/upload', requireAuth, requireRole(['admin', 'hr_finance', 'accountant']), upload.single('file'), async (req: AuthRequest, res: Response) => {
    // ... existing upload logic ...
    res.json({ id: 'mock-contract-id', status: 'UPLOADED_PARSED' }); 
});

// Sign: Staff only (Own contract check simulated)
app.post('/api/contracts/:id/complete-sign', requireAuth, requireRole(['staff', 'nurse', 'carer']), async (req: AuthRequest, res: Response) => {
    // In production: Check if contract.staffId === req.user.id
    res.json({ signedAt: new Date(), status: 'SIGNED' });
});

// Finalize: Accountant Only
app.put('/api/contracts/:id/accountant-finalise', requireAuth, requireRole(['accountant']), async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const contract = await prisma.contract.update({
        where: { id },
        data: { status: 'FILED_COMPLETED' }
    });
    res.json(contract);
});

// PAYROLL (Accountant & HR)
app.get('/api/payroll/months', requireAuth, requireRole(['accountant', 'hr_finance', 'admin']), async (req: AuthRequest, res: Response) => {
    const months = await prisma.payrollMonth.findMany({ orderBy: [{ year: 'desc' }, { month: 'desc' }], take: 12 });
    res.json(months);
});

app.post('/api/payroll/months', requireAuth, requireRole(['accountant', 'hr_finance']), async (req: AuthRequest, res: Response) => {
    // ... create logic ...
    res.json({ success: true });
});

app.post('/api/payroll/months/:id/upload', requireAuth, requireRole(['accountant', 'hr_finance']), upload.single('file'), async (req: AuthRequest, res: Response) => {
    // ... csv parse logic ...
    res.json({ success: true, imported: 5 });
});

app.get('/api/payroll/months/:id/export.csv', requireAuth, requireRole(['accountant', 'hr_finance', 'admin']), async (req: AuthRequest, res: Response) => {
    // ... export logic ...
    res.send("Staff,Gross,Net\nJohn Doe,2000,1600");
});

// INVOICES (Accountant & Admin)
app.get('/api/invoices', requireAuth, requireRole(['accountant', 'admin', 'hr_finance']), async (req: AuthRequest, res: Response) => {
    const invoices = await prisma.invoice.findMany({ include: { client: true } });
    res.json(invoices);
});

// PDF Gen
app.get('/api/invoices/:id/pdf', requireAuth, requireRole(['accountant', 'admin', 'hr_finance']), async (req: AuthRequest, res: Response) => {
    // ... pdf generation logic ...
    res.send("<html><body>Invoice PDF Placeholder</body></html>");
});

// CLIENTS (Protected from Accountants)
app.get('/api/clients', requireAuth, requireRole(['admin', 'scheduler', 'nurse', 'lead_nurse']), async (req: AuthRequest, res: Response) => {
    // Accountants will get 403 here due to requireRole middleware not including 'accountant'
    res.json([{ id: 'c1', name: 'Client 1' }]);
});


// --- INSPECTION EXPORT ENDPOINT ---
app.post('/api/exports/inspection', requireAuth, requireRole(['accountant', 'admin', 'hr_finance']), async (req: AuthRequest, res: Response) => {
    const { startDate, endDate } = req.body;
    
    if (!startDate || !endDate) return res.status(400).json({ error: 'Start and End date required' });

    const start = new Date(startDate);
    const end = new Date(endDate);

    // 1. Setup Archive
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    res.attachment(`Inspection_Export_${startDate}_${endDate}.zip`);
    archive.pipe(res);

    try {
        // 2. Gather Data
        
        // A. Payroll Data (CSV)
        const payrolls = await prisma.payrollMonth.findMany({
            where: {
                // In real app, check date range. Mocking retrieval.
            },
            include: { lines: true }
        });
        
        let payrollCsv = "Month,Year,Staff,Gross,Net,SS\n";
        payrolls.forEach(p => {
            p.lines.forEach(l => {
                payrollCsv += `${p.month},${p.year},${l.staffNameSnapshot},${l.grossSalary},${l.netSalary},${l.socialSecurity}\n`;
            });
        });
        archive.append(payrollCsv, { name: 'payroll_summary.csv' });

        // B. Contracts (PDFs)
        // Fetch signed contracts in range
        const contracts = await prisma.contract.findMany({
            where: { status: 'FILED_COMPLETED' },
            include: { staff: true }
        });

        for (const contract of contracts) {
            // In real app, read from blob storage. Here, mocking PDF content.
            const mockPdfContent = `Contract for ${contract.staff?.firstName} ${contract.staff?.lastName}\nSigned: ${contract.updatedAt}`;
            archive.append(mockPdfContent, { name: `contracts/${contract.staff?.lastName}_${contract.id}.txt` }); // Using .txt for mock, would be .pdf
        }

        // C. Invoices (PDFs)
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: start, lte: end }
            }
        });

        for (const inv of invoices) {
            const mockInvPdf = `Invoice #${inv.number}\nDate: ${inv.date}\nTotal: ${inv.total}`;
            archive.append(mockInvPdf, { name: `invoices/${inv.number}.txt` });
        }

        // D. Audit Logs (JSON)
        const logs = await prisma.auditLog.findMany({
            where: { createdAt: { gte: start, lte: end } }
        });
        archive.append(JSON.stringify(logs, null, 2), { name: 'audit_logs.json' });

        // 3. Finalize
        await archive.finalize();

    } catch (e) {
        console.error("Export failed", e);
        res.status(500).end(); 
    }
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));