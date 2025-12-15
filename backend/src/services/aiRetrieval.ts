
// @ts-ignore
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

export type SensitivityLevel = 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL';
export type EntityType = 'CLIENT' | 'STAFF' | 'DOCUMENT' | 'INVOICE' | 'SHIFT' | 'POLICY'; 

type Role = "super_admin" | "admin" | "hr_finance" | "accountant" | "staff" | "nurse" | "carer" | string;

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

  // Cast vector to string for pgvector query
  const vectorStr = `[${queryVector.join(",")}]`;

  // ACL Logic:
  // 1. User must have role in aclRoles OR user must be ownerUserId
  // 2. HARD BLOCK: Accountant cannot see MEDICAL sensitivity ever.
  
  const results = await prisma.$queryRaw`
    SELECT 
      id,
      "chunkText",
      title,
      url,
      sensitivity,
      "entityType",
      "entityId",
      1 - (embedding <=> ${vectorStr}::vector) as score
    FROM "AIKnowledgeChunk"
    WHERE 
      (
        "aclRoles" && ARRAY[${userRole}, 'public']::text[]
        OR
        "ownerUserId" = ${userId}
      )
      AND NOT (
        ${userRole} = 'accountant' AND sensitivity = 'MEDICAL'
      )
    ORDER BY embedding <=> ${vectorStr}::vector
    LIMIT ${limit};
  ` as any[];

  return results.map(r => ({
    id: r.id,
    chunkText: r.chunkText,
    title: r.title,
    url: r.url,
    sensitivity: r.sensitivity as SensitivityLevel,
    entityType: r.entityType as EntityType,
    entityId: r.entityId,
    score: r.score
  }));
}