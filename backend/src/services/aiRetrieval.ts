// src/services/aiRetrieval.ts
// TEMP STUB (internal messaging first).
// ESM-safe. No Prisma raw SQL, no pgvector. Replace later.

export type SensitivityLevel =
  | "GENERAL"
  | "INTERNAL"
  | "FINANCE"
  | "HR"
  | "MEDICAL"
  | "LEGAL";

export type EntityType =
  | "CLIENT"
  | "STAFF"
  | "DOCUMENT"
  | "INVOICE"
  | "SHIFT"
  | "POLICY"
  | "CONTRACT";

export type RetrievalResult = {
  id: string;
  chunkText: string;
  title: string;
  url: string | null;
  sensitivity: SensitivityLevel;
  entityType: EntityType;
  entityId: string;
  score: number;
};

/**
 * Returns no chunks for now.
 * This keeps the backend stable while you ship internal messaging.
 */
export async function retrieveChunks(_params: {
  queryVector: number[];
  userId: string;
  userRole: string;
  limit?: number;
  entityTypes?: EntityType[];
  language?: string;
}): Promise<RetrievalResult[]> {
  return [];
}
