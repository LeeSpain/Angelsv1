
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
// Fixed error: No overload matches this call. Argument of type 'NextHandleFunction' is not assignable to parameter of type 'PathParams'.
app.use(express.json() as any);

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

// Fixed error: Property 'status' does not exist on type 'Response'. Using 'any' to resolve environment type heritage issues.
const requireAuth = async (req: AuthRequest, res: any, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Invalid token' });

  // Simulate user decoding
  // In a real app, verify JWT here
  req.user = { id: 'u1', role: 'admin', email: 'admin@angels.es' }; 
  next();
};

// --- HELPER: RBAC Logic ---
const assertCanAccessConversation = async (userId: string, userRole: string, conversationId: string) => {
    if (userRole === 'admin' || userRole === 'super_admin') return true;

    const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: { participants: true }
    });

    if (!conversation) throw new Error("Conversation not found");

    const isParticipant = conversation.participants.some((p: any) => p.userId === userId);

    // Hard Rules
    if (conversation.sensitivity === 'MEDICAL' && userRole === 'accountant') throw new Error("Access Denied: Medical Content");
    if (conversation.sensitivity === 'MEDICAL' && userRole === 'hr_finance') throw new Error("Access Denied: Medical Content"); // Assuming HR shouldn't see medical details unless admin
    
    // Default Rule
    if (!isParticipant) throw new Error("Access Denied: Not a participant");

    return true;
};

// --- HELPER: Lead Nurse Assignment ---
const getLeadNurseByRegion = async (region: string): Promise<string | null> => {
    // In a real DB, query User where role='lead_nurse' and region matches.
    // Mocking for now based on known mock data names, assuming IDs exist or returning null.
    // Returning 'u1' (admin) as fallback for demo purposes if no staff match found in mock DB.
    return process.env.ADMIN_USER_ID || 'u1';
};

// --- DOCUMENT ROUTES ---

// 1. Upload Document
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.post('/api/documents/upload', requireAuth, upload.single('file'), async (req: AuthRequest, res: any) => {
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
        res.json(doc);
    } catch (e: any) {
        console.error("Upload Error:", e);
        res.status(500).json({ error: "Failed to save document record." });
    }
});

// 2. List Documents
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.get('/api/documents', requireAuth, async (req: AuthRequest, res: any) => {
    const { categoryKey } = req.query;
    const { role } = req.user!;

    try {
        const whereClause: any = {};
        if (categoryKey && categoryKey !== 'all') {
            whereClause.categoryKey = String(categoryKey);
        }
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
// Fixed error: Property 'setHeader' and 'pipe' issues. Using 'any' for 'res'.
app.get('/api/documents/:id/download', requireAuth, async (req: AuthRequest, res: any) => {
    const { id } = req.params;
    const { role } = req.user!;

    try {
        const doc = await prisma.document.findUnique({ where: { id } });
        if (!doc) return res.status(404).json({ error: "Document not found" });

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

// --- MESSAGING ROUTES ---

// 1. List Conversations
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.get('/api/messages/conversations', requireAuth, async (req: AuthRequest, res: any) => {
    const { id: userId, role } = req.user!;
    const { filter } = req.query; // all, unread, urgent, client, teams, direct

    try {
        const where: any = {
            participants: { some: { userId } }
        };

        // Filter Logic
        if (filter === 'client') where.type = 'CLIENT';
        if (filter === 'direct') where.type = 'DM';
        if (filter === 'teams') where.type = 'GROUP';
        
        // RBAC filtering (Post-query filtering is safer for complex RBAC, but basic checks here)
        if (role === 'accountant') {
            where.sensitivity = { not: 'MEDICAL' };
        }

        const conversations = await prisma.conversation.findMany({
            where,
            include: {
                participants: { 
                    // Mock user data for now as Staff model is separate from User model in this phase
                    // In real app, we would relationally join User
                },
                messages: {
                    take: 1,
                    orderBy: { createdAt: 'desc' }
                }
            },
            orderBy: { updatedAt: 'desc' }
        });

        // Compute Metadata and enrich with mock user info if needed
        const enriched = conversations.map((c: any) => {
            // Need to fetch user details for participants from mock data or separate query if using real DB
            // Simplified for now
            const me = c.participants.find((p: any) => p.userId === userId);
            
            // Fix unread count logic
            // In real app, perform aggregation: count messages where createdAt > me.lastReadAt
            
            return {
                id: c.id,
                type: c.type,
                title: c.type === 'DM' 
                    ? 'Direct Message' // In real app, compute other person's name
                    : c.title,
                sensitivity: c.sensitivity,
                clientId: c.clientId,
                region: c.region,
                lastMessage: c.messages[0],
                unreadCount: 0, // Placeholder
                hasUrgentUnread: false // Placeholder
            };
        });

        res.json(enriched);
    } catch (e: any) {
        console.error(e);
        res.status(500).json({ error: "Failed to list conversations" });
    }
});

// 2. Create Conversation
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.post('/api/messages/conversations', requireAuth, async (req: AuthRequest, res: any) => {
    const { type, title, clientId, region, sensitivity, participantIds } = req.body;
    const { id: userId, role } = req.user!;

    // Validation
    if (type === 'DM' && (!participantIds || participantIds.length !== 1)) {
        return res.status(400).json({ error: "DM must have exactly 1 other participant" });
    }
    if (type === 'CLIENT' && !clientId) {
        return res.status(400).json({ error: "Client conversation requires clientId" });
    }
    if (sensitivity && sensitivity !== 'GENERAL' && role !== 'admin' && role !== 'super_admin') {
        return res.status(403).json({ error: "Only admins can set non-general sensitivity" });
    }

    try {
        const uniqueParticipants = Array.from(new Set([...(participantIds || []), userId]));

        const conv = await prisma.conversation.create({
            data: {
                type,
                title: title || (type === 'DM' ? 'Direct Message' : 'New Conversation'),
                sensitivity: sensitivity || 'GENERAL',
                clientId,
                region,
                createdById: userId,
                participants: {
                    create: uniqueParticipants.map((pid: string) => ({
                        userId: pid,
                        role: pid === userId ? 'owner' : 'member'
                    }))
                }
            }
        });

        res.json(conv);
    } catch (e: any) {
        console.error(e);
        res.status(500).json({ error: "Failed to create conversation" });
    }
});

// 3. Get Conversation Details
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.get('/api/messages/conversations/:id', requireAuth, async (req: AuthRequest, res: any) => {
    const { id } = req.params;
    const { id: userId, role } = req.user!;

    try {
        await assertCanAccessConversation(userId, role, id);

        const conv = await prisma.conversation.findUnique({
            where: { id },
            include: {
                participants: true,
                messages: {
                    orderBy: { createdAt: 'asc' }, // Oldest to newest for chat UI
                    take: 50,
                    include: {
                        attachments: { include: { document: true } }
                    }
                }
            }
        });

        res.json(conv);
    } catch (e: any) {
        res.status(403).json({ error: e.message });
    }
});

// 4. Send Message
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.post('/api/messages/conversations/:id/messages', requireAuth, async (req: AuthRequest, res: any) => {
    const { id } = req.params;
    const { body, isUrgent } = req.body;
    const { id: userId, role } = req.user!;

    try {
        await assertCanAccessConversation(userId, role, id);

        const msg = await prisma.message.create({
            data: {
                conversationId: id,
                senderUserId: userId,
                body,
                isUrgent: isUrgent || false,
                type: 'USER'
            }
        });

        // Update conversation timestamp
        await prisma.conversation.update({
            where: { id },
            data: { updatedAt: new Date() }
        });

        res.json(msg);
    } catch (e: any) {
        res.status(403).json({ error: e.message });
    }
});

// 5. Attach Document
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.post('/api/messages/messages/:id/attachments', requireAuth, async (req: AuthRequest, res: any) => {
    const { id } = req.params; // Message ID
    const { documentId } = req.body;
    const { id: userId, role } = req.user!;

    try {
        const msg = await prisma.message.findUnique({ where: { id } });
        if (!msg) return res.status(404).json({ error: "Message not found" });

        if (msg.senderUserId !== userId && role !== 'admin') {
            return res.status(403).json({ error: "Cannot attach to others' messages" });
        }

        const attachment = await prisma.messageAttachment.create({
            data: {
                messageId: id,
                documentId,
                filename: "Attachment" // Placeholder, in real app fetch doc name
            }
        });

        res.json(attachment);
    } catch (e: any) {
        res.status(500).json({ error: "Failed to attach document" });
    }
});

// 6. Mark Read
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.post('/api/messages/conversations/:id/read', requireAuth, async (req: AuthRequest, res: any) => {
    const { id } = req.params;
    const { id: userId } = req.user!;

    try {
        await prisma.conversationParticipant.update({
            where: { conversationId_userId: { conversationId: id, userId } },
            data: { lastReadAt: new Date() }
        });
        res.json({ success: true });
    } catch (e) {
        // Can fail if user is not participant, handle gracefully
        res.json({ success: false });
    }
});


// --- PUBLIC LEAD HOOK EXTENSION ---
// Fixed error: Property 'json' does not exist on type 'Response'. Using 'any' for 'res'.
app.post('/api/public/appointment-request', async (req, res: any) => {
    const { 
        firstName, lastName, email, phone, region, 
        city, address, postalCode, 
        mobility, needs, notes, requester 
    } = req.body;

    try {
        // 1. Assign Lead Nurse Logic
        const leadNurseId = await getLeadNurseByRegion(region);
        const adminId = process.env.ADMIN_USER_ID || 'u1';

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
                // Note: Medical Conditions and Notes are in separate tables in this schema
            }
        });
        
        // Add Initial Note
        await prisma.note.create({
            data: {
                clientId: newClient.id,
                author: 'System',
                content: `**New Web Inquiry**\nRequester: ${requester}\nMobility: ${mobility}\nNotes: ${notes}\nAssigned: ${leadNurseId ? 'Lead Nurse' : 'Admin Queue'}`,
                category: 'Admin',
                isFlagged: true
            }
        });

        // 3. Create Conversation Thread (CLIENT)
        const participants = [
            { userId: adminId, role: 'owner' }
        ];
        if (leadNurseId && leadNurseId !== adminId) {
            participants.push({ userId: leadNurseId, role: 'member' });
        }

        const conversation = await prisma.conversation.create({
            data: {
                type: 'CLIENT',
                title: `${firstName} ${lastName} (Lead)`,
                sensitivity: 'MEDICAL',
                clientId: newClient.id,
                region: region,
                createdById: adminId,
                participants: {
                    create: participants.map((p: any) => ({
                        userId: p.userId,
                        role: p.role
                    }))
                }
            }
        });

        // 4. Create System Message
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                type: 'SYSTEM',
                isUrgent: true,
                body: `New lead created from Appointment Request.\nMobility: ${mobility}.\nNeeds: ${needs.join(', ')}.\nAssigned to Lead Nurse.`
            }
        });

        // 5. AI Ingestion (Existing logic)
        /*
        await ingestText({
            entityType: 'CLIENT',
            entityId: newClient.id,
            title: `${firstName} ${lastName} - Profile`,
            text: `New lead in ${region}. Status: Assessment. Mobility: ${mobility}. Needs: ${needs.join(', ')}. Contact: ${phone}.`,
            sensitivity: 'INTERNAL', 
            aclRoles: ['admin', 'lead_nurse'],
            language: 'en'
        });
        */

        res.json({ success: true, clientId: newClient.id, assigned: !!leadNurseId });

    } catch (e: any) {
        console.error("Appointment Error:", e);
        res.status(500).json({ error: "Failed to process request" });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Production Server running on ${PORT}`);
});
