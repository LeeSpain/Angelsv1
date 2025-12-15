
// In-memory store for prototype purposes
// In production, use PostgreSQL with pgvector or Pinecone

export interface AIChunk {
  id: string;
  entityType: string;
  entityId: string;
  title: string;
  chunkText: string;
  snippet: string;
  url?: string;
  language: string;
  sensitivity: string;
  aclRoles: string[];
  embedding: number[];
}

class InMemoryStore {
  public chunks: AIChunk[] = [];

  addChunk(chunk: AIChunk) {
    this.chunks.push(chunk);
  }

  clear() {
    this.chunks = [];
  }
}

export const db = new InMemoryStore();
