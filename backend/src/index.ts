
import express, { Request as ExpressRequest, Response, NextFunction } from 'express';
import cors from 'cors';
import multer from 'multer';
import { embedText, generateAnswer } from './services/geminiClient';
import { retrieveChunks } from './services/aiRetrieval';
import { ingestText } from './services/aiIngestion';
import { db } from './services/store';

// Initialize Express
const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json());

// --- MOCK SEED DATA ---
// We ingest this on startup so the AI has knowledge immediately
const seedData = async () => {
    console.log("Seeding in-memory vector store...");
    
    await ingestText({
        entityType: 'DOCUMENT',
        entityId: 'doc_handbook',
        title: 'Staff Handbook 2024',
        text: 'The Staff Handbook outlines the code of conduct. All staff must wear uniforms. Shifts are 8 hours. Overtime is paid at 1.5x.',
        sensitivity: 'INTERNAL',
        aclRoles: ['staff', 'admin'],
        url: '/documents/handbook.pdf'
    });

    await ingestText({
        entityType: 'STAFF',
        entityId: 's1',
        title: 'Elena Rodriguez - Staff Profile',
        text: 'Elena Rodriguez is a Registered Nurse. Status: Active. Region: Costa del Sol. Contract: Indefinido (Permanent). Missing Documents: None. Compliance: Compliant.',
        sensitivity: 'HR',
        aclRoles: ['admin', 'hr_finance'],
        url: '/staff/s1'
    });

    await ingestText({
        entityType: 'STAFF',
        entityId: 's2',
        title: 'David Miller - Staff Profile',
        text: 'David Miller is a Care Assistant. Status: Active. Region: Costa Blanca. Contract: Temporal. Notes: Contract is currently unsigned/pending return. Compliance: Non-Compliant due to missing contract signature.',
        sensitivity: 'HR',
        aclRoles: ['admin', 'hr_finance'],
        url: '/staff/s2'
    });

    await ingestText({
        entityType: 'POLICY',
        entityId: 'pol_1',
        title: 'Uniform Policy',
        text: 'Tunics must be washed at 60 degrees. Black trousers only. ID badges must be visible at all times during client visits.',
        sensitivity: 'GENERAL',
        aclRoles: ['staff', 'admin', 'public'],
        url: '/policies/uniform'
    });

    console.log(`Seeding complete. ${db.chunks.length} chunks in memory.`);
};

// --- MIDDLEWARE ---
interface AuthRequest extends ExpressRequest {
  user?: { id: string; role: string; email: string };
  file?: any;
  headers: any;
  body: any;
}

const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const mockRole = req.headers['x-mock-role'] as string || 'admin';
  req.user = { id: 'u1', role: mockRole, email: 'user@angels.es' };
  next();
};

// --- ROUTES ---

// 1. RAG Query
app.post('/api/ai/query', requireAuth, async (req: AuthRequest, res: Response) => {
  const { query, language: reqLang } = req.body;
  const { id: userId, role: userRole } = req.user!;
  const language = reqLang || 'en';

  try {
    const queryVector = await embedText(query);
    const chunks = await retrieveChunks({
      queryVector,
      userId,
      userRole,
      limit: 3,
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
      auditId: 'mock-audit-id'
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Ingest Endpoint (For manual testing via frontend)
app.post('/api/ai/ingest', requireAuth, async (req: AuthRequest, res: Response) => {
    const { title, text, type, sensitivity } = req.body;
    try {
        const result = await ingestText({
            entityType: type || 'DOCUMENT',
            entityId: `doc_${Date.now()}`,
            title,
            text,
            sensitivity: sensitivity || 'INTERNAL',
            aclRoles: ['admin', 'staff'],
            language: 'en'
        });
        res.json({ success: true, ...result });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

// Mock other endpoints to prevent 404s
app.get('/api/staff', (req, res) => res.json([]));
app.get('/api/clients', (req, res) => res.json([]));
app.get('/api/invoices', (req, res) => res.json([]));
app.get('/api/payroll/months', (req, res) => res.json([]));
app.post('/api/auth/login', (req, res) => res.json({ token: 'mock', user: { id: 'u1', role: 'admin' } }));

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
    seedData();
});
