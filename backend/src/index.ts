import express, { Request as ExpressRequest, Response, NextFunction } from 'express';
import cors from 'cors';
// @ts-ignore
import { PrismaClient, ConversationType, Sensitivity, MessageType } from '@prisma/client';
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
app.use(express.json() as any);

// Fix: Use path.resolve('uploads') to avoid type error on process.cwd() when Process type is incomplete in current TS context
const uploadDir = path.resolve('uploads');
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

const requireAuth = async (req: AuthRequest, res: any, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Invalid token' });
  req.user = { id: 'u1', role: 'admin', email: 'admin@angels.es' }; 
  next();
};

// --- HELPER: Lead Nurse Assignment ---
const getLeadNurseByRegion = async (region: string): Promise<string | null> => {
    if (region === 'Costa del Sol') return 's_debra';
    if (region === 'Costa Blanca') return 's_nicola';
    if (region === 'Costa Almeria') return 's_kath';
    return 'u1';
};

// --- PUBLIC APPOINTMENT REQUEST HOOK ---
app.post('/api/public/appointment-request', async (req, res: any) => {
    const { 
        patientFirstName, patientLastName, requesterEmail, requesterPhone, region, 
        city, address, postalCode, patientDob, patientGender,
        careType, preferredStartDate, specificNeeds, notes, requesterName 
    } = req.body;

    try {
        const leadNurseId = await getLeadNurseByRegion(region);
        const adminId = process.env.ADMIN_USER_ID || 'u1';

        // 1. Create Client record as 'Assessment' status
        const newClient = await prisma.client.create({
            data: {
                firstName: patientFirstName,
                lastName: patientLastName,
                email: requesterEmail,
                phone: requesterPhone,
                region,
                city,
                address,
                postalCode,
                dob: patientDob,
                gender: patientGender,
                status: 'Assessment',
                careLevel: careType === 'Live-in' ? 'High' : careType === 'Night' ? 'High' : 'Medium',
                primaryCondition: `${careType} Request`,
            }
        });
        
        // 2. Add Clinical Note with full context
        await prisma.note.create({
            data: {
                clientId: newClient.id,
                author: 'System Intake',
                content: `**INCOMING ASSESSMENT REQUEST**
Requester: ${requesterName} (${requesterPhone})
Patient: ${patientFirstName} ${patientLastName}
Care Frequency: ${careType}
Requested Start: ${preferredStartDate || 'ASAP'}
Identified Needs: ${specificNeeds.join(', ')}
Location: ${address}, ${postalCode}, ${city} (${region})
Medical Notes: ${notes}`,
                category: 'Clinical',
                isFlagged: true
            }
        });

        // 3. Create Unified Team Channel for this specific lead
        const conversation = await prisma.conversation.create({
            data: {
                type: 'CLIENT',
                title: `Lead: ${patientFirstName} ${patientLastName}`,
                sensitivity: 'MEDICAL',
                clientId: newClient.id,
                region: region,
                createdById: adminId,
                participants: {
                    create: [
                        { userId: adminId, role: 'owner' }, 
                        { userId: leadNurseId || adminId, role: 'member' }
                    ]
                }
            }
        });

        // 4. Send System Notification to the new channel
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                type: 'SYSTEM',
                isUrgent: true,
                body: `🚨 NEW ASSESSMENT ASSIGNED TO ${region} DIVISION. Please review the clinical notes in the patient profile and coordinate the home visit.`
            }
        });

        res.json({ 
            success: true, 
            clientId: newClient.id, 
            assigned: !!leadNurseId,
            nurseId: leadNurseId 
        });

    } catch (e: any) {
        console.error("Appointment Error:", e);
        res.status(500).json({ error: "Request Failed" });
    }
});

// (Other routes remain unchanged...)
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Production Server running on ${PORT}`);
});