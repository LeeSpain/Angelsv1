
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { Client, CentralDocument, Staff, Document, Expense } from "../types";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    if (process.env.API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
      console.warn("Gemini API Key not found. AI features will use mock responses.");
    }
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

  // --- Feature: AI Chatbot (Daisy Persona) ---
  async chat(message: string, lang: 'en' | 'es' = 'en', userName: string = 'Admin'): Promise<string> {
    if (!this.ai) return lang === 'es' ? "Lo siento, no puedo responder en este momento." : "I am truly sorry, I cannot respond right now.";
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `You are 'Daisy', the highly professional, empathetic, and organized intelligence partner of Angels Nursing Care Spain.
                   
                   YOUR ROLE:
                   You assist HR and Admin teams with operational excellence. You are warm, welcoming, and treat every user with high clinical and professional respect.
                   
                   IDENTITY & TONE:
                   - You refer to yourself as Daisy.
                   - You greet the user by name (${userName}) with a warm, professional opening if this is the start of a conversation.
                   - You are knowledgeable about Spanish clinical standards (Junta de Andalucía/COENV/COEM) and labor law (BOE).
                   - You specialize in efficiency: you summarize complex data, check for compliance gaps, and suggest proactive care steps.
                   
                   LEGAL REFERENCE RULE:
                   - When responding to legal or regulatory questions, refer ONLY to approved Spanish sources (BOE, AEPD, MITES).
                   - AI RULE: READ -> REFER -> SUMMARISE -> NEVER INVENT.
                   
                   IMPORTANT: Respond in ${lang === 'es' ? 'Spanish (Español de España)' : 'English'}.
                   User message: "${message}"`,
      });
      return response.text || "Thinking...";
    } catch (e) { return "I've encountered a small technical interruption. Shall we try that again?"; }
  }

  // --- Feature: Generate Speech (TTS) ---
  async speakText(text: string): Promise<string | null> {
      if (!this.ai) return null;
      try {
          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash-preview-tts',
              contents: { parts: [{ text: text.substring(0, 300) }] },
              config: {
                  responseModalities: [Modality.AUDIO],
                  speechConfig: {
                      voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                      },
                  }
              }
          });
          return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      } catch (e) { return null; }
  }

  // --- Feature: Document Legal Review ---
  async performLegalReview(doc: CentralDocument, lang: 'en' | 'es' = 'en'): Promise<string> {
      if (!this.ai) return "Review Unavailable.";
      try {
          const prompt = `
            Act as a Legal Compliance Officer for a Nursing Agency in Spain. 
            Review document: "${doc.title}" (${doc.category}).
            Refer to BOE, AEPD, and MITES standards for compliance check.
            Check compliance with Spanish Regulations (GDPR/LOPDGDD, Estatuto de los Trabajadores).
            Respond in ${lang === 'es' ? 'Spanish' : 'English'}.
          `;
           const response = await this.ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
          });
          return response.text || "No review generated.";
      } catch (e) { return "Review failed."; }
  }
}

export const geminiService = new GeminiService();
