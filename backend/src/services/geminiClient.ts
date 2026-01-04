
import { GoogleGenAI } from "@google/genai";

// --- Constants ---
const MODEL_EMBED = "text-embedding-004";
// Using recommended model for text tasks
const MODEL_GENERATE = "gemini-3-flash-preview";

// --- Initialization ---
// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("API_KEY is missing. Application cannot start in production mode.");
}

const ai = new GoogleGenAI({ apiKey });

// --- Types ---
interface RetrievalChunk {
  id: string;
  title: string;
  snippet: string;
  url?: string | null;
}

interface GenerateParams {
  systemPrompt: string;
  userPrompt: string;
  contextChunks: RetrievalChunk[];
  language: "en" | "es";
}

/**
 * Generates a 768-dimensional vector embedding for the provided text.
 * Uses the 'text-embedding-004' model.
 */
export async function embedText(text: string): Promise<number[]> {
  try {
    // Fixed error: using 'contents' as suggested by compiler and casting to bypass specific type mismatch
    const response = await ai.models.embedContent({
      model: MODEL_EMBED,
      contents: [{ parts: [{ text }] }] as any,
    });

    // Fixed error: using 'embeddings' as suggested by compiler
    const values = (response as any).embeddings?.values || (response as any).embedding?.values;
    if (!values) {
      throw new Error("Received empty embedding from Gemini API.");
    }

    return values;
  } catch (error: any) {
    console.error("Gemini Embed Error:", error);
    throw error;
  }
}

/**
 * Generates a grounded answer based on the provided context chunks.
 */
export async function generateAnswer(params: GenerateParams): Promise<{ text: string }> {
  const { systemPrompt, userPrompt, contextChunks, language } = params;

  // 1. Enforce No Data Logic
  if (!contextChunks || contextChunks.length === 0) {
    const noDataMsg = language === 'es'
      ? "No se encontró información relevante en la base de datos interna para responder a esta consulta."
      : "No Data Found"; // Strict requirement for "No Data Found" check in some contexts, but specifically keeping "No Data Found" logic implies stopping hallucination.
    return { text: noDataMsg };
  }

  try {
    // 2. Construct Context Block
    const contextText = contextChunks.map((chunk, index) => {
      const source = chunk.url ? ` (Source: ${chunk.url})` : '';
      return `SOURCE [${index + 1}] Title: ${chunk.title}${source}\nContent: ${chunk.snippet}`;
    }).join("\n\n");

    // 3. Construct Final Prompt
    // We inject the context into the user message to keep the system prompt clean for instructions.
    const finalUserMessage = `
Context Information:
"""
${contextText}
"""

User Question: 
${userPrompt}

Answer the user question using ONLY the context information above. 
If the answer is not in the context, state that you do not know. 
Respond in ${language === 'es' ? 'Spanish' : 'English'}.
Cite sources using [1], [2] format corresponding to the Source numbers above.
`;

    // 4. Call Gemini
    const response = await ai.models.generateContent({
      model: MODEL_GENERATE,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.1, // Low temperature for factual grounding
      },
      contents: [
        { role: 'user', parts: [{ text: finalUserMessage }] }
      ]
    });

    // response.text property is the correct way to get generated content
    const outputText = response.text;

    if (!outputText) {
      throw new Error("Empty response received from Gemini.");
    }

    return { text: outputText };

  } catch (error: any) {
    console.error("Gemini Generate Error:", error);
    throw error;
  }
}
