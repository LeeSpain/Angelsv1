
import { GoogleGenAI } from "@google/genai";

// --- Constants ---
const MODEL_EMBED = "text-embedding-004";
const MODEL_GENERATE = "gemini-2.5-flash";

// --- Initialization ---
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
if (!apiKey) {
  console.warn("Gemini API Key is missing. AI features will fail.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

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
  if (!apiKey || apiKey === 'dummy-key') {
      console.warn("Using mock embedding (random) due to missing API key");
      return Array.from({length: 768}, () => Math.random());
  }
  
  try {
    const response = await ai.models.embedContent({
      model: MODEL_EMBED,
      content: { parts: [{ text }] },
    });

    const values = response.embedding?.values;
    if (!values) {
      throw new Error("Received empty embedding from Gemini API.");
    }

    return values;
  } catch (error: any) {
    console.error("Gemini Embed Error:", error);
    // Fallback for demo stability if API fails
    return Array.from({length: 768}, () => Math.random());
  }
}

/**
 * Generates a grounded answer based on the provided context chunks.
 */
export async function generateAnswer(params: GenerateParams): Promise<{ text: string }> {
  if (!apiKey || apiKey === 'dummy-key') {
      return { text: "AI Response (Mock): API Key missing. Context found: " + params.contextChunks.length + " chunks." };
  }

  const { systemPrompt, userPrompt, contextChunks, language } = params;

  // 1. Enforce No Data Logic
  if (!contextChunks || contextChunks.length === 0) {
    const noDataMsg = language === 'es'
      ? "No se encontró información relevante en la base de datos interna para responder a esta consulta."
      : "No relevant information found in the internal database to answer this query.";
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
        temperature: 0.3, // Low temperature for factual grounding
      },
      contents: [
        { role: 'user', parts: [{ text: finalUserMessage }] }
      ]
    });

    const outputText = response.text;

    if (!outputText) {
      throw new Error("Empty response received from Gemini.");
    }

    return { text: outputText };

  } catch (error: any) {
    console.error("Gemini Generate Error:", error);
    return { text: "Error generating response. Please check backend logs." };
  }
}
