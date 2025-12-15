
import { embedText } from "./geminiClient";
import { chunkText } from "./textChunker";
import { db, AIChunk } from "./store";
import crypto from 'crypto';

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
    sensitivity, aclRoles, text 
  } = params;

  if (!text || text.trim().length === 0) return { chunksCreated: 0 };

  // 1. Remove old chunks for this entity (Mock DB update)
  db.chunks = db.chunks.filter(c => !(c.entityId === entityId && c.entityType === entityType));

  // 2. Chunking
  const chunks = chunkText(text);
  let chunksCreated = 0;

  console.log(`[AI Ingest] Processing ${chunks.length} chunks for ${title}...`);

  for (const chunkContent of chunks) {
    try {
      const embeddingVector = await embedText(chunkContent);
      
      const newChunk: AIChunk = {
          id: crypto.randomUUID(),
          entityType,
          entityId,
          title,
          chunkText: chunkContent,
          snippet: createSnippet(chunkContent),
          url: url || undefined,
          language: language || 'en',
          sensitivity,
          aclRoles,
          embedding: embeddingVector
      };

      db.addChunk(newChunk);
      chunksCreated++;
    } catch (error) {
      console.error(`[AI Ingest] Failed to ingest chunk for ${entityId}`, error);
    }
  }

  return { chunksCreated };
}
