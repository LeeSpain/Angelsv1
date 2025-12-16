// src/services/geminiClient.ts
// TEMP STUB (internal messaging first).
// No external AI deps. ESM-safe. Replace later with real Gemini.

export type RetrievalChunk = {
  id: string;
  title: string;
  snippet: string;
  url?: string | null;
};

export async function embedText(_text: string): Promise<number[]> {
  // Deterministic dummy embedding (768 dims)
  return Array.from({ length: 768 }, () => 0);
}

export async function generateAnswer(params: {
  systemPrompt: string;
  userPrompt: string;
  contextChunks: RetrievalChunk[];
  language: "en" | "es";
}): Promise<{ text: string }> {
  const { contextChunks, language } = params;

  // Strict "no data" behavior
  if (!contextChunks || contextChunks.length === 0) {
    return {
      text:
        language === "es"
          ? "No se encontró información relevante en la base de datos interna para responder a esta consulta."
          : "No Data Found",
    };
  }

  // Stubbed response
  return {
    text:
      language === "es"
        ? "IA no configurada todavía."
        : "AI not configured yet.",
  };
}
