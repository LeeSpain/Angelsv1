
import { db, AIChunk } from "./store";

// Mock definitions
export type SensitivityLevel = 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL';
export type EntityType = 'CLIENT' | 'STAFF' | 'DOCUMENT' | 'INVOICE' | 'SHIFT' | 'POLICY'; 

type Role = "super_admin" | "admin" | "hr_finance" | "accountant" | "staff" | "nurse" | "carer" | string;

const SENSITIVITY_MATRIX: Record<string, SensitivityLevel[]> = {
  super_admin: ['GENERAL', 'INTERNAL', 'FINANCE', 'HR', 'MEDICAL', 'LEGAL'],
  admin:       ['GENERAL', 'INTERNAL', 'FINANCE', 'HR', 'MEDICAL', 'LEGAL'],
  hr_finance:  ['GENERAL', 'INTERNAL', 'FINANCE', 'HR', 'LEGAL'],
  accountant:  ['GENERAL', 'INTERNAL', 'FINANCE', 'LEGAL'],
  staff:       ['GENERAL', 'INTERNAL'],
  nurse:       ['GENERAL', 'INTERNAL', 'MEDICAL'],
  carer:       ['GENERAL', 'INTERNAL', 'MEDICAL'],
};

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

// Cosine Similarity Helper
function cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        magnitudeA += vecA[i] * vecA[i];
        magnitudeB += vecB[i] * vecB[i];
    }
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
}

export async function retrieveChunks(params: {
  queryVector: number[];
  userId: string;
  userRole: Role;
  limit?: number;
  entityTypes?: EntityType[];
  language?: string;
}) : Promise<RetrievalResult[]> {

  const { queryVector, userId, userRole } = params;
  const limit = params.limit ?? 5;
  const allowedSensitivities = SENSITIVITY_MATRIX[userRole] || ['GENERAL'];

  // Filter and Score
  const results = db.chunks
    .filter(chunk => {
        // 1. Role Access Check
        // (Simplified: Does user role exist in chunk ACL?)
        // In real app: check array intersection
        const roleMatch = chunk.aclRoles.includes(userRole) || chunk.aclRoles.includes('public');
        
        // 2. Sensitivity Check
        const sensitivityMatch = allowedSensitivities.includes(chunk.sensitivity as SensitivityLevel);
        
        // 3. Safety Net (Accountant vs Medical)
        if (userRole === 'accountant' && chunk.sensitivity === 'MEDICAL') return false;

        return roleMatch && sensitivityMatch;
    })
    .map(chunk => ({
        ...chunk,
        score: cosineSimilarity(queryVector, chunk.embedding),
        // Map types safely
        sensitivity: chunk.sensitivity as SensitivityLevel,
        entityType: chunk.entityType as EntityType,
        url: chunk.url || null
    }))
    .sort((a, b) => b.score - a.score) // Descending score
    .slice(0, limit);

  return results;
}
