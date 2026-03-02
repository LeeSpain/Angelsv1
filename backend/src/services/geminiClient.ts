
import { GoogleGenAI } from "@google/genai";

const MODEL_EMBED = "text-embedding-004";
const MODEL_GENERATE = "gemini-3-flash-preview";

if (!process.env.API_KEY) {
  throw new Error("API_KEY is missing. Application cannot start in production mode.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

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

export async function embedText(text: string): Promise<number[]> {
  try {
    const response = await ai.models.embedContent({
      model: MODEL_EMBED,
      contents: { parts: [{ text }] },
    });

    const values = (response as any).embedding?.values ?? (response as any).embeddings?.values;
    if (!values) {
      throw new Error("Received empty embedding from Gemini API.");
    }

    return values;
  } catch (error: any) {
    console.error("Gemini Embed Error:", error);
    throw error;
  }
}

export async function generateAnswer(params: GenerateParams): Promise<{ text: string }> {
  const { systemPrompt, userPrompt, contextChunks, language } = params;

  if (!contextChunks || contextChunks.length === 0) {
    const noDataMsg = language === 'es'
      ? "No se encontró información relevante en la base de datos interna para responder a esta consulta."
      : "No Data Found";
    return { text: noDataMsg };
  }

  try {
    const contextText = contextChunks.map((chunk, index) => {
      const source = chunk.url ? ` (Source: ${chunk.url})` : '';
      return `SOURCE [${index + 1}] Title: ${chunk.title}${source}\nContent: ${chunk.snippet}`;
    }).join("\n\n");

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

    // Fix: Using generateContent with simplified string contents and correct config mapping
    const response = await ai.models.generateContent({
      model: MODEL_GENERATE,
      contents: finalUserMessage,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.1,
      },
    });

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
