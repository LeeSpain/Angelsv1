// src/services/aiIngestion.ts
// TEMP STUB (internal messaging first).
// ESM-safe. No embedding, no pgvector, no Prisma raw SQL. Replace later.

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

/**
 * No-op ingestion for now.
 */
export async function ingestText(_params: any): Promise<{ chunksCreated: number }> {
  return { chunksCreated: 0 };
}
