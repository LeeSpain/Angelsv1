import express, { Response, NextFunction } from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createRequire } from "module";

dotenv.config();

// ESM-safe require() for local modules
const require = createRequire(import.meta.url);

const { embedText, generateAnswer } = require("./services/geminiClient");
const { retrieveChunks } = require("./services/aiRetrieval");
const { ingestText } = require("./services/aiIngestion");

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

/* =========================
   Auth (Mock / Dev Safe)
   ========================= */

type AppUser = {
  id: string;
  role: string; // admin | lead_nurse | nurse | carer | hr | accountant | staff
  email?: string;
  region?: string | null;
};

type AuthedRequest = express.Request & { user?: AppUser };

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

  // Your repo uses a mock token pattern
  if (!token) {
    return res.status(401).json({ error: "Missing Authorization token" });
  }

  // Dev: treat mock token as admin
  if (token === "mock-jwt-token") {
    req.user = { id: "u1", role: "admin", email: "admin@angels.es", region: null };
    return next();
  }

  // If you later add real JWT, decode & validate here.
  // For now, treat anything else as a basic staff user.
  req.user = { id: "u2", role: "staff", email: "staff@angels.es", region: null };
  next();
}

/* =========================
   File Storage (Documents)
   ========================= */

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (_req, file, cb) {
    const safe = file.originalname.replace(/[^\w.\-]+/g, "_");
    cb(null, `${Date.now()}_${safe}`);
  },
});

const upload = multer({ storage });

/* =========================
   Messaging RBAC Helpers
   ========================= */

type Sensitivity = "GENERAL" | "HR" | "FINANCE" | "MEDICAL";

function isAdmin(user?: AppUser) {
  return user?.role === "admin";
}
function isAccountant(user?: AppUser) {
  return user?.role === "accountant";
}
function isHR(user?: AppUser) {
  return user?.role === "hr";
}
function isNurseFamily(user?: AppUser) {
  return user?.role === "lead_nurse" || user?.role === "nurse" || user?.role === "carer";
}

async function assertCanAccessConversation(opts: {
  user: AppUser;
  conversationId: string;
}) {
  const { user, conversationId } = opts;

  const convo = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });
  if (!convo) {
    const err: any = new Error("Conversation not found");
    err.status = 404;
    throw err;
  }

  const isParticipant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: user.id } },
  });

  // Admin can access all
  if (isAdmin(user)) return { convo, isParticipant: !!isParticipant };

  // Non-admin must be participant
  if (!isParticipant) {
    const err: any = new Error("Forbidden: not a participant");
    err.status = 403;
    throw err;
  }

  const sens = convo.sensitivity as Sensitivity;

  // Hard rule: accountant can NEVER access MEDICAL
  if (sens === "MEDICAL" && isAccountant(user)) {
    const err: any = new Error("Forbidden: accountant cannot access MEDICAL");
    err.status = 403;
    throw err;
  }

  // HR rules
  if (sens === "HR" && !isHR(user)) {
    const err: any = new Error("Forbidden: HR only");
    err.status = 403;
    throw err;
  }

  // Finance rules
  if (sens === "FINANCE" && !(isAccountant(user))) {
    const err: any = new Error("Forbidden: finance only");
    err.status = 403;
    throw err;
  }

  // Medical rules
  if (sens === "MEDICAL" && !(isNurseFamily(user))) {
    const err: any = new Error("Forbidden: medical only");
    err.status = 403;
    throw err;
  }

  return { convo, isParticipant: true };
}

/* =========================
   Health Check
   ========================= */

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

/* =========================
   Documents API
   ========================= */

app.post("/api/documents/upload", requireAuth, upload.single("file"), async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    if (!req.file) return res.status(400).json({ error: "Missing file" });

    const title = (req.body.title || req.file.originalname) as string;
    const categoryKey = (req.body.categoryKey || "general") as string;

    const doc = await prisma.document.create({
      data: {
        title,
        filename: req.file.originalname,
        storagePath: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
        categoryKey,
        uploadedByUserId: req.user.id,
        sensitivity: "INTERNAL",
      },
    });

    res.json(doc);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Upload failed" });
  }
});

app.get("/api/documents", requireAuth, async (_req, res) => {
  const docs = await prisma.document.findMany({ orderBy: { createdAt: "desc" } });
  res.json(docs);
});

app.get("/api/documents/:id/download", requireAuth, async (req, res) => {
  const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
  if (!doc) return res.status(404).json({ error: "Not found" });

  const filePath = path.join(UPLOAD_DIR, doc.storagePath);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File missing on disk" });

  res.download(filePath, doc.filename);
});

/* =========================
   Clients API (minimal)
   ========================= */

app.get("/api/clients", requireAuth, async (_req, res) => {
  const clients = await prisma.client.findMany({ orderBy: { createdAt: "desc" } });
  res.json(clients);
});

app.get("/api/clients/:id", requireAuth, async (req, res) => {
  const client = await prisma.client.findUnique({ where: { id: req.params.id } });
  if (!client) return res.status(404).json({ error: "Client not found" });
  res.json(client);
});

/* =========================
   Public Appointment Request Hook
   Creates Client + CLIENT Conversation + SYSTEM message
   ========================= */

function getAdminUserId() {
  return process.env.ADMIN_USER_ID || "u1";
}

// placeholder: you can replace with real lookup logic later
async function getLeadNurseByRegion(_region?: string | null) {
  // Example: return the first staff with role lead_nurse in the region
  if (!_region) return null;
  const nurse = await prisma.staff.findFirst({
    where: { role: "lead_nurse", region: _region },
  });
  return nurse?.id || null;
}

app.post("/api/public/appointment-request", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      region,
      city,
      address,
      postalCode,
    } = req.body || {};

    if (!firstName || !lastName) {
      return res.status(400).json({ error: "firstName and lastName are required" });
    }

    // 1) Create client lead
    const client = await prisma.client.create({
      data: {
        firstName,
        lastName,
        email: email || null,
        phone: phone || null,
        region: region || null,
        city: city || null,
        address: address || null,
        postalCode: postalCode || null,
        status: "Assessment",
      },
    });

    // 2) Create CLIENT conversation thread (MEDICAL)
    const convo = await prisma.conversation.create({
      data: {
        type: "CLIENT",
        title: `${client.firstName} ${client.lastName}`,
        clientId: client.id,
        region: client.region || null,
        sensitivity: "MEDICAL",
        createdById: getAdminUserId(),
      },
    });

    // 3) Add participants (Admin + Assigned lead nurse if available)
    const adminId = getAdminUserId();
    const nurseId = await getLeadNurseByRegion(client.region);

    await prisma.conversationParticipant.create({
      data: {
        conversationId: convo.id,
        userId: adminId,
        role: "owner",
      },
    });

    if (nurseId) {
      await prisma.conversationParticipant.create({
        data: {
          conversationId: convo.id,
          userId: nurseId,
          role: "member",
        },
      });
    }

    // 4) System message
    const assignedName = nurseId ? "Assigned Lead Nurse" : "Unassigned";
    await prisma.message.create({
      data: {
        conversationId: convo.id,
        senderUserId: null,
        type: "SYSTEM",
        body: `New lead created from Appointment Request. Assigned to ${assignedName}.`,
        isUrgent: true,
      },
    });

    res.json({ ok: true, clientId: client.id, conversationId: convo.id });
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Failed to create appointment request" });
  }
});

/* =========================
   Messaging API (Phase 1)
   ========================= */

app.get("/api/messages/conversations", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const filter = (req.query.filter as string) || "all";

    // Non-admin: only their conversations. Admin: all.
    const whereConvo: any = isAdmin(req.user)
      ? {}
      : {
          participants: {
            some: { userId: req.user.id },
          },
        };

    const conversations = await prisma.conversation.findMany({
      where: whereConvo,
      orderBy: { updatedAt: "desc" },
      include: {
        participants: true,
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    // Compute unread + urgent badges
    const results = await Promise.all(
      conversations.map(async (c) => {
        // RBAC deny MEDICAL for accountant etc.
        if (!isAdmin(req.user)) {
          const sens = c.sensitivity as Sensitivity;
          if (sens === "MEDICAL" && isAccountant(req.user)) return null;
          if (sens === "HR" && !isHR(req.user)) return null;
          if (sens === "FINANCE" && !isAccountant(req.user)) return null;
          if (sens === "MEDICAL" && !isNurseFamily(req.user)) return null;
        }

        const participant = c.participants.find((p) => p.userId === req.user!.id);
        const lastReadAt = participant?.lastReadAt || null;

        const unreadCount = await prisma.message.count({
          where: {
            conversationId: c.id,
            ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
          },
        });

        const hasUrgentUnread = await prisma.message.findFirst({
          where: {
            conversationId: c.id,
            isUrgent: true,
            ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
          },
          select: { id: true },
        });

        const last = c.messages[0] || null;

        const row = {
          id: c.id,
          type: c.type,
          title: c.title,
          sensitivity: c.sensitivity,
          clientId: c.clientId,
          region: c.region,
          lastMessage: last
            ? {
                body: last.body,
                createdAt: last.createdAt,
                isUrgent: last.isUrgent,
                senderUserId: last.senderUserId,
                type: last.type,
              }
            : null,
          unreadCount,
          hasUrgentUnread: !!hasUrgentUnread,
        };

        return row;
      })
    );

    let filtered = results.filter(Boolean) as any[];

    if (filter === "unread") filtered = filtered.filter((x) => x.unreadCount > 0);
    if (filter === "urgent") filtered = filtered.filter((x) => x.hasUrgentUnread);
    if (filter === "client") filtered = filtered.filter((x) => x.type === "CLIENT");
    if (filter === "direct") filtered = filtered.filter((x) => x.type === "DM");
    if (filter === "teams") filtered = filtered.filter((x) => x.type === "GROUP");

    res.json(filtered);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Failed to load conversations" });
  }
});

app.post("/api/messages/conversations", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { type, title, clientId, region, sensitivity, participantIds } = req.body || {};

    if (!type) return res.status(400).json({ error: "type is required" });

    const sens: Sensitivity = (sensitivity || "GENERAL") as Sensitivity;

    // Only admin can create non-GENERAL
    if (!isAdmin(req.user) && sens !== "GENERAL") {
      return res.status(403).json({ error: "Only admin can create non-GENERAL threads" });
    }

    if (type === "CLIENT" && !clientId) {
      return res.status(400).json({ error: "clientId is required for CLIENT threads" });
    }

    // Participants rules: only admin can add others. Non-admin: only self.
    let participants: string[] = [req.user.id];
    if (Array.isArray(participantIds) && participantIds.length > 0) {
      if (!isAdmin(req.user)) {
        return res.status(403).json({ error: "Only admin can set participants" });
      }
      participants = Array.from(new Set(participantIds));
      if (!participants.includes(req.user.id)) participants.push(req.user.id);
    }

    // DM must have exactly 2 participants (admin only allowed to create DM with 2)
    if (type === "DM" && participants.length !== 2) {
      return res.status(400).json({ error: "DM must have exactly 2 participants" });
    }

    const convo = await prisma.conversation.create({
      data: {
        type,
        title: title || null,
        clientId: clientId || null,
        region: region || null,
        sensitivity: sens,
        createdById: req.user.id,
      },
    });

    // Create participants
    await prisma.conversationParticipant.createMany({
      data: participants.map((userId: string) => ({
        conversationId: convo.id,
        userId,
        role: userId === req.user!.id ? "owner" : "member",
      })),
      skipDuplicates: true,
    });

    res.json(convo);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Failed to create conversation" });
  }
});

app.get("/api/messages/conversations/:id", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { convo } = await assertCanAccessConversation({
      user: req.user,
      conversationId: req.params.id,
    });

    const full = await prisma.conversation.findUnique({
      where: { id: convo.id },
      include: {
        participants: true,
        messages: {
          orderBy: { createdAt: "asc" },
          take: 50,
          include: { attachments: true },
        },
      },
    });

    res.json(full);
  } catch (e: any) {
    const status = e.status || 500;
    res.status(status).json({ error: e.message || "Failed to load conversation" });
  }
});

app.post("/api/messages/conversations/:id/messages", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const { body, isUrgent } = req.body || {};
    if (!body || typeof body !== "string") {
      return res.status(400).json({ error: "body is required" });
    }

    await assertCanAccessConversation({ user: req.user, conversationId: req.params.id });

    const msg = await prisma.message.create({
      data: {
        conversationId: req.params.id,
        senderUserId: req.user.id,
        type: "USER",
        body,
        isUrgent: !!isUrgent,
      },
    });

    // update conversation updatedAt
    await prisma.conversation.update({
      where: { id: req.params.id },
      data: { updatedAt: new Date() },
    });

    res.json(msg);
  } catch (e: any) {
    const status = e.status || 500;
    res.status(status).json({ error: e.message || "Failed to send message" });
  }
});

app.post("/api/messages/messages/:id/attachments", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { documentId, filename } = req.body || {};
    if (!documentId) return res.status(400).json({ error: "documentId is required" });

    const msg = await prisma.message.findUnique({ where: { id: req.params.id } });
    if (!msg) return res.status(404).json({ error: "Message not found" });

    // Only sender or admin
    if (!isAdmin(req.user) && msg.senderUserId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    // Ensure doc exists
    const doc = await prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) return res.status(404).json({ error: "Document not found" });

    const attach = await prisma.messageAttachment.create({
      data: {
        messageId: msg.id,
        documentId: doc.id,
        filename: filename || doc.filename,
      },
    });

    res.json(attach);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Failed to attach document" });
  }
});

app.post("/api/messages/conversations/:id/read", requireAuth, async (req: AuthedRequest, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    await assertCanAccessConversation({ user: req.user, conversationId: req.params.id });

    await prisma.conversationParticipant.upsert({
      where: { conversationId_userId: { conversationId: req.params.id, userId: req.user.id } },
      create: { conversationId: req.params.id, userId: req.user.id, role: "member", lastReadAt: new Date() },
      update: { lastReadAt: new Date() },
    });

    res.json({ ok: true });
  } catch (e: any) {
    const status = e.status || 500;
    res.status(status).json({ error: e.message || "Failed to mark read" });
  }
});

/* =========================
   AI Endpoints (optional)
   ========================= */

app.post("/api/ai/ingest", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const { text, title, url } = req.body || {};
    if (!text) return res.status(400).json({ error: "text is required" });

    const embedding = await embedText(text);
    await ingestText({ text, title: title || "Untitled", url: url || null, embedding });

    res.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Ingest failed" });
  }
});

app.post("/api/ai/ask", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const { systemPrompt, userPrompt, language } = req.body || {};
    if (!userPrompt) return res.status(400).json({ error: "userPrompt is required" });

    const chunks = await retrieveChunks(userPrompt);
    const answer = await generateAnswer({
      systemPrompt: systemPrompt || "You are a helpful assistant.",
      userPrompt,
      contextChunks: chunks || [],
      language: language === "es" ? "es" : "en",
    });

    res.json(answer);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Ask failed" });
  }
});

/* =========================
   Start Server
   ========================= */

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

app.listen(PORT, () => {
  console.log(`✅ API running on http://localhost:${PORT}`);
});

