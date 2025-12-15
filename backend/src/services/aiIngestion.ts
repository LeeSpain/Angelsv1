
// @ts-ignore
const { PrismaClient } = require('@prisma/client');
import { embedText } from "./geminiClient";
import { chunkText } from "./textChunker";

const prisma = new PrismaClient();

export type SensitivityLevel = 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL';
export type EntityType = 'CLIENT' | 'STAFF' | 'DOCUMENT' | 'INVOICE' | 'SHIFT' | 'POLICY' | 'CONTRACT';

interface IngestParams {
  entityType: EntityType;
  entityId: string;
  title: string;
  url?: string | null;
  language?: string;
  sensitivity: SensitivityLevel;
  aclRoles: string[];
  ownerUserId?: string | null;
  staffId?: string | null;
  text: string;
}

function createSnippet(text: string, length = 250): string {
  if (!text) return "";
  return text.slice(0, length).replace(/\n/g, " ").trim();
}

export async function ingestText(params: IngestParams): Promise<{ chunksCreated: number }> {
  const { 
    entityType, entityId, title, url, language, 
    sensitivity, aclRoles, ownerUserId, text 
  } = params;

  if (!text || text.trim().length === 0) return { chunksCreated: 0 };

  const chunks = chunkText(text);
  let chunksCreated = 0;

  console.log(`[AI Ingest] Processing ${chunks.length} chunks for ${title} (${entityId})...`);

  // Use a transaction to ensure atomicity: Delete old -> Insert new
  await prisma.$transaction(async (tx: any) => {
    // 1. Clean up existing chunks for this entity to prevent duplicates
    await tx.$executeRaw`DELETE FROM "AIKnowledgeChunk" WHERE "entityId" = ${entityId} AND "entityType" = ${entityType}`;

    // 2. Process and insert new chunks
    for (const chunkContent of chunks) {
      try {
        const embeddingVector = await embedText(chunkContent);
        const vectorStr = `[${embeddingVector.join(",")}]`;
        const snippet = createSnippet(chunkContent);

        await tx.$executeRaw`
          INSERT INTO "AIKnowledgeChunk" (
            id, "entityType", "entityId", title, "chunkText", snippet, url, language, sensitivity, "aclRoles", "ownerUserId", embedding
          ) VALUES (
            gen_random_uuid(), ${entityType}, ${entityId}, ${title}, ${chunkContent}, ${snippet}, ${url}, ${language || 'en'}, ${sensitivity}, ${aclRoles}, ${ownerUserId}, ${vectorStr}::vector
          )
        `;
        chunksCreated++;
      } catch (error) {
        console.error(`[AI Ingest] Failed to ingest chunk for ${entityId}`, error);
        throw error; // Rollback transaction
      }
    }
  });

  return { chunksCreated };
}