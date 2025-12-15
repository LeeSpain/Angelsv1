import express, { Request as ExpressRequest, Response, NextFunction } from 'express';
import cors from 'cors';
// @ts-ignore
import { PrismaClient } from '@prisma/client';
import { embedText, generateAnswer } from './services/geminiClient';
import { retrieveChunks } from './services/aiRetrieval';
import { ingestText } from './services/aiIngestion';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Initialize
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// File Storage Setup
// @ts-ignore
const uploadDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// --- MIDDLEWARE ---
interface AuthRequest extends ExpressRequest {
  user?: { id: string; role: string; email: string };
  headers: any;
  body: any;
  query: any;
  params: any;
  file?: any;
}

const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Invalid token' });

  // Simulate user decoding (Replace with jwt.verify in full prod)
  if (token === 'mock-jwt-token') {
      req.user = { id: 'u1', role: 'admin', email: 'admin@angels.es' };
  } else {
      // In a real app, verify JWT here
      req.user = { id: 'u1', role: 'admin', email: 'admin@angels.es' }; 
  }
  next();
};

// --- DOCUMENT ROUTES ---

// 1. Upload Document
app.post('/api/documents/upload', requireAuth, upload.single('file'), async (req: AuthRequest, res: Response) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
    const { title, categoryKey, sensitivity } = req.body;
    const { id: userId } = req.user!;

    try {
        const doc = await prisma.document.create({
            data: {
                title: title || req.file.originalname,
                filename: req.file.originalname,
                storagePath: req.file.path,
                mimeType: req.file.mimetype,
                size: req.file.size,
                categoryKey: categoryKey || 'uncategorized',
                sensitivity: sensitivity || 'INTERNAL',
                uploadedByUserId: userId
            }
        });

        // Optional: Auto-ingest into AI if text-based (simplified)
        if (doc.mimeType === 'application/pdf' || doc.mimeType === 'text/plain') {
            // Trigger background ingestion task here
        }

        res.json(doc);
    } catch (e: any) {
        console.error("Upload Error:", e);
        res.status(500).json({ error: "Failed to save document record." });
    }
});

// 2. List Documents (With Role Filtering)
app.get('/api/documents', requireAuth, async (req: AuthRequest, res: Response) => {
    const { categoryKey } = req.query;
    const { role } = req.user!;

    try {
        const whereClause: any = {};
        
        if (categoryKey && categoryKey !== 'all') {
            whereClause.categoryKey = String(categoryKey);
        }

        // ROLE-BASED ACCESS CONTROL (RBAC)
        if (role === 'accountant') {
            whereClause.sensitivity = { not: 'MEDICAL' };
        }

        const docs = await prisma.document.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' }
        });

        res.json(docs);
    } catch (e: any) {
        console.error("List Docs Error:", e);
        res.status(500).json({ error: "Failed to fetch documents." });
    }
});

// 3. Download Document
app.get('/api/documents/:id/download', requireAuth, async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { role } = req.user!;

    try {
        const doc = await prisma.document.findUnique({ where: { id } });
        
        if (!doc) return res.status(404).json({ error: "Document not found" });

        // RBAC Check
        if (role === 'accountant' && doc.sensitivity === 'MEDICAL') {
            return res.status(403).json({ error: "Access Denied: Medical Record" });
        }

        if (fs.existsSync(doc.storagePath)) {
            res.setHeader('Content-Disposition', `attachment; filename="${doc.filename}"`);
            res.setHeader('Content-Type', doc.mimeType);
            const fileStream = fs.createReadStream(doc.storagePath);
            fileStream.pipe(res);
        } else {
            res.status(404).json({ error: "File not found on server" });
        }
    } catch (e: any) {
        console.error("Download Error:", e);
        res.status(500).json({ error: "Download failed." });
    }
});

// --- RAG Query ---
app.post('/api/ai/query', requireAuth, async (req: AuthRequest, res: Response) => {
  const { query, language: reqLang } = req.body;
  const { id: userId, role: userRole } = req.user!;
  const language = reqLang || 'en';
  const start = Date.now();

  try {
    const queryVector = await embedText(query);
    const chunks = await retrieveChunks({
      queryVector,
      userId,
      userRole,
      limit: 5,
      language
    });

    const contextChunks = chunks.map(c => ({
      id: c.id,
      title: c.title,
      snippet: c.chunkText,
      url: c.url
    }));

    const systemPrompt = `You are an AI assistant for Angels Nursing Care. Role: ${userRole}.`;
    
    const { text: answer } = await generateAnswer({
      systemPrompt,
      userPrompt: query,
      contextChunks,
      language: language as "en" | "es"
    });

    // Audit Log
    await prisma.aIAuditLog.create({
        data: {
            userId,
            userRole,
            action: 'QUERY',
            prompt: query,
            response: answer,
            metadata: {
                model: 'gemini-2.5-flash',
                latencyMs: Date.now() - start,
                retrievedCount: chunks.length,
                retrievedIds: chunks.map(c => c.id)
            }
        }
    });

    res.json({
      answer,
      sources: chunks.map(c => ({
        id: c.id,
        title: c.title,
        type: c.entityType,
        sensitivity: c.sensitivity,
        snippet: c.chunkText.substring(0, 150) + '...',
        url: c.url,
        score: c.score
      })),
      recommendedActions: [],
      auditId: 'audit-' + Date.now()
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// --- Public Appointment Request ---
app.post('/api/public/appointment-request', async (req, res) => {
    const { 
        firstName, lastName, email, phone, region, 
        city, address, postalCode, 
        mobility, needs, notes, requester 
    } = req.body;

    try {
        // 1. Assign Lead Nurse
        let assignedStaffId = null;
        if (region === 'Costa Blanca') {
            const staff = await prisma.staff.findFirst({ where: { firstName: 'Nicola', lastName: 'Wakeman' } });
            assignedStaffId = staff?.id;
        } else if (region === 'Costa Almeria') {
            const staff = await prisma.staff.findFirst({ where: { firstName: 'Kath', lastName: 'Pope' } });
            assignedStaffId = staff?.id;
        } else if (region === 'Costa del Sol') {
            const staff = await prisma.staff.findFirst({ where: { firstName: 'Debra', lastName: 'Smith' } });
            assignedStaffId = staff?.id;
        }

        // 2. Create Client (Lead)
        const newClient = await prisma.client.create({
            data: {
                firstName,
                lastName,
                email,
                phone,
                region,
                city,
                address,
                postalCode,
                status: 'Assessment',
                careLevel: mobility === 'Bedbound' ? 'High' : mobility === 'Assisted' ? 'Medium' : 'Low',
                primaryCondition: needs.join(', ') || 'General Care',
                medicalConditions: { create: [] },
                notes: {
                    create: {
                        author: 'System',
                        content: `**New Web Inquiry**\nRequester: ${requester}\nMobility: ${mobility}\nNotes: ${notes}\nAssigned: ${assignedStaffId ? 'Lead Nurse' : 'Admin Queue'}`,
                        category: 'Admin',
                        isFlagged: true
                    }
                }
            }
        });

        // 3. Ingest into AI
        await ingestText({
            entityType: 'CLIENT',
            entityId: newClient.id,
            title: `${firstName} ${lastName} - Profile`,
            text: `New lead in ${region}. Status: Assessment. Mobility: ${mobility}. Needs: ${needs.join(', ')}. Contact: ${phone}.`,
            sensitivity: 'INTERNAL', 
            aclRoles: ['admin', 'lead_nurse'],
            language: 'en'
        });

        res.json({ success: true, clientId: newClient.id, assigned: !!assignedStaffId });

    } catch (e: any) {
        console.error("Appointment Error:", e);
        res.status(500).json({ error: "Failed to process request" });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Production Server running on ${PORT}`);
});