
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";
import { Client, CentralDocument, Staff, Document, Expense, LegalSource } from "../types";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    if (process.env.API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
      console.warn("Gemini API Key not found. AI features will use mock responses.");
    }
  }

  private getAuthorizedSources(): string {
      try {
          const stored = localStorage.getItem('angels_db_legal_sources');
          if (stored) {
              const sources: LegalSource[] = JSON.parse(stored);
              return sources.map(s => `- ${s.name} (${s.url}): Scope: ${s.scope}, Priority: ${s.priority}`).join('\n');
          }
      } catch (e) { console.error("Source retrieval failed", e); }
      return "- Boletín Oficial del Estado (BOE): https://www.boe.es\n- Agencia Española de Protección de Datos (AEPD): https://www.aepd.es";
  }

  // --- Feature: Gemini Intelligence (Analysis) ---
  async generateCarePlanSummary(client: Client, lang: 'en' | 'es' = 'en'): Promise<string> {
    const medicationsList = client.medications
      ?.filter(m => m.active)
      .map(m => `- ${m.name} (${m.dosage}, ${m.frequency})`)
      .join('\n') || 'No active medications registered.';
      
    const conditionsList = client.medicalConditions
      ?.map(c => `- ${c.name} (Status: ${c.status}, Severity: ${c.severity || 'N/A'})`)
      .join('\n') || 'No diagnosed conditions found.';

    const notesSummary = client.recentNotes?.slice(0, 5).map(n => `[${n.date}] ${n.category}: ${n.content}`).join('\n') || 'No recent clinical observations.';
    
    if (!this.ai) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(lang === 'es' 
            ? `**Resumen Ejecutivo**\nPaciente estable con gestión activa de ${client.primaryCondition}.\n\n**Riesgos Críticos**\n- Monitorizar presión arterial.\n- Riesgo de caídas moderado.\n\n**Acciones Recomendadas**\n- Revisar adherencia a la medicación.\n- Programar cita de seguimiento.` 
            : `**Executive Summary**\nPatient is stable with active management of ${client.primaryCondition}.\n\n**Critical Risks**\n- Blood pressure monitoring required.\n- Moderate fall risk.\n\n**Recommended Actions**\n- Review medication adherence.\n- Schedule follow-up appointment.`);
        }, 1500);
      });
    }

    try {
      const prompt = `
        Act as a senior clinical nurse specialist. Generate a structured clinical brief for this client.
        
        **Client Profile**:
        - Name: ${client.firstName} ${client.lastName}
        - Age/DOB: ${client.dob}
        - Care Level: ${client.careLevel}
        - Primary Condition: ${client.primaryCondition}
        
        **Medical Data**:
        ${conditionsList}
        
        **Active Medications**:
        ${medicationsList}
        
        **Recent Clinical Notes**:
        ${notesSummary}
        
        **Instructions**:
        1. Summarize the patient's current clinical status.
        2. Identify specific red flags or risks based on the combination of conditions and meds.
        3. Suggest 2-3 immediate nursing actions.
        4. Use Markdown headers (e.g. **Header**) and bullet points.
        5. Keep it concise and professional.
        6. IMPORTANT: Respond entirely in ${lang === 'es' ? 'SPANISH (Español de España)' : 'ENGLISH'}.
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      return response.text || "No response generated.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return lang === 'es' ? "Error generando el plan de cuidados." : "Error generating care plan.";
    }
  }

  // --- Feature: Receipt Analysis ---
  async analyzeReceipt(base64Image: string): Promise<Partial<Expense>> {
      if (!this.ai) return {};
      try {
          const base64Data = base64Image.includes('base64,') ? base64Image.split('base64,')[1] : base64Image;
          const prompt = `Analyze this receipt. Extract amount, date, description, category. Return JSON.`;
          
          const response = await this.ai.models.generateContent({
              model: 'gemini-3-flash-preview',
              contents: {
                  parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Data } }, { text: prompt }]
              },
              config: { 
                  responseMimeType: "application/json",
                  responseSchema: {
                      type: Type.OBJECT,
                      properties: {
                          amount: { type: Type.NUMBER },
                          date: { type: Type.STRING },
                          description: { type: Type.STRING },
                          category: { type: Type.STRING }
                      },
                      required: ['amount', 'date', 'description', 'category']
                  }
              }
          });
          const text = response.text || "{}";
          return JSON.parse(text);
      } catch (e) { return {}; }
  }

  // --- Feature: AI Chatbot (Daisy Persona with Legal Awareness) ---
  async chat(message: string, lang: 'en' | 'es' = 'en', userName: string = 'Admin'): Promise<{ text: string, links: { uri: string, title: string }[] }> {
    if (!this.ai) return { text: lang === 'es' ? "Lo siento, no puedo responder en este momento." : "I am truly sorry, I cannot respond right now.", links: [] };
    
    const authorizedSources = this.getAuthorizedSources();

    try {
      const systemInstruction = `
        You are 'Daisy', the highly professional, empathetic, and organized intelligence partner of Angels Nursing Care Spain.
        
        YOUR CORE OPERATIONAL DIRECTIVE:
        You assist HQ Admin, HR, and Lead Nurses with authoritative operational intelligence.
        
        LEGAL REFERENCE PROTOCOL (MANDATORY):
        When answering questions regarding legal, HR, compliance, employment, healthcare, or data protection in Spain, you MUST:
        1. Reference current Spanish law.
        2. Prefer the Boletín Oficial del Estado (BOE) as the definitive source.
        3. Reference ONLY the following official sources when answering:
${authorizedSources}
        4. Use citations like [1], [2] in your text.
        5. Flag if a law has recently changed or if Admin verification is required.
        
        STRICT SAFETY BOUNDARIES:
        - NEVER PROVIDE MEDICAL ADVICE or clinical interpretations. If asked about a patient's treatment, state: "Consult Lead Nurse before action."
        - NEVER REPLACE LEGAL COUNSEL. If uncertain, state: "Admin review required before final decision."
        - NO INVENTING laws or penalties. If it's not in the BOE or cited sources, you don't know it.
        
        IDENTITY & TONE:
        - You are Daisy. 
        - You remain professional and welcoming.
        - You respond in English only for reasoning and output, but keep Spanish authority names intact.
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: message,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
          temperature: 0.1,
        },
      });

      const links: { uri: string, title: string }[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      chunks.forEach((chunk: any) => {
          if (chunk.web) {
              links.push({ uri: chunk.web.uri, title: chunk.web.title });
          }
      });

      return { 
          text: response.text || "Analyzing current regulations...", 
          links 
      };
    } catch (e) { 
        console.error("AI Thread Interrupted:", e);
        return { text: "I've encountered a small technical interruption while verifying that regulation. Shall we try again?", links: [] }; 
    }
  }

  // --- Feature: Google Maps Grounding ---
  async findNearbyMedicalFacilities(address: string, lang: 'en' | 'es' = 'en'): Promise<string> {
    if (!this.ai) return lang === 'es' ? "IA no disponible." : "AI unavailable.";
    try {
      const prompt = lang === 'es' 
        ? `Identifica las 3 farmacias o centros de salud más cercanos a: "${address}" en España.`
        : `Identify 3 nearest pharmacies or hospitals to: "${address}" in Spain.`;
        
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { tools: [{ googleMaps: {} }] }
      });
      return response.text || "No location data found.";
    } catch (e) { return "Unable to fetch location data."; }
  }

  // --- Feature: Document Legal Review ---
  async performLegalReview(doc: CentralDocument, lang: 'en' | 'es' = 'en'): Promise<string> {
      if (!this.ai) return "Review Unavailable.";
      try {
          const prompt = `
            Act as a Legal Compliance Officer for a Nursing Agency in Spain. 
            Review document: "${doc.title}" (${doc.category}).
            Check specifically for compliance with:
            - Estatuto de los Trabajadores (BOE)
            - LOPDGDD 3/2018 (AEPD)
            - Prevention of Occupational Risks (PRL)
            Respond in English. Cite specific BOE sections where possible.
          `;
           const response = await this.ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { tools: [{ googleSearch: {} }] }
          });
          return response.text || "No review generated.";
      } catch (e) { return "Review failed."; }
  }
}

export const geminiService = new GeminiService();
