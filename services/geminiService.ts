
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { Client, CentralDocument, Staff, Document, Expense } from "../types";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    // Adhere to strictly use process.env.API_KEY directly.
    if (process.env.API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
      console.warn("Gemini API Key not found. AI features will use mock responses.");
    }
  }

  // --- Feature: Gemini Intelligence (Analysis) ---
  // Model: gemini-3-flash-preview (Standard for text tasks)
  async generateCarePlanSummary(client: Client, lang: 'en' | 'es' = 'en'): Promise<string> {
    const medicationsList = client.medications
      .filter(m => m.active)
      .map(m => `- ${m.name} (${m.dosage}, ${m.frequency})`)
      .join('\n');
      
    const conditionsList = client.medicalConditions
      .map(c => `- ${c.name} (Status: ${c.status}, Severity: ${c.severity || 'N/A'})`)
      .join('\n');

    const notesSummary = client.recentNotes.slice(0, 5).map(n => `[${n.date}] ${n.category}: ${n.content}`).join('\n');
    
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

      // Use gemini-3-flash-preview for text summarization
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
          
          // Use gemini-3-flash-preview for multimodal task with responseSchema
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
        
      // Maps grounding is only supported in Gemini 2.5 series models
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { tools: [{ googleMaps: {} }] }
      });
      return response.text || "No location data found.";
    } catch (e) { return "Unable to fetch location data."; }
  }

  // --- Feature: AI Chatbot ---
  async chat(message: string, lang: 'en' | 'es' = 'en'): Promise<string> {
    if (!this.ai) return lang === 'es' ? "No puedo responder ahora." : "I cannot respond right now.";
    try {
      // Complex text task, use gemini-3-pro-preview
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `You are 'Daisy', the intelligence core of Angels Nursing Care Spain.
                   
                   LEGAL REFERENCE RULE:
                   When responding to legal, compliance, or regulatory questions:
                   1. Refer ONLY to approved Spanish government sources (BOE, AEPD, MITES, SEPE, TGSS, Sanidad, Junta de Andalucía).
                   2. Prefer BOE (boe.es) for definitive legal wording.
                   3. CLEARLY state when info may have changed.
                   4. AI RULE: READ -> REFER -> SUMMARISE -> NEVER INVENT.
                   
                   IMPORTANT: Respond in ${lang === 'es' ? 'Spanish (Español)' : 'English'}.
                   User message: "${message}"`,
      });
      return response.text || "Thinking...";
    } catch (e) { return "Error."; }
  }

  // --- Feature: Generate Speech (TTS) ---
  async speakText(text: string): Promise<string | null> {
      if (!this.ai) return null;
      try {
          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash-preview-tts',
              contents: { parts: [{ text: text.substring(0, 300) }] },
              config: {
                  // Must use Modality.AUDIO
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
           // Use gemini-3-flash-preview for text tasks
           const response = await this.ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
          });
          return response.text || "No review generated.";
      } catch (e) { return "Review failed."; }
  }

  // --- Feature: Generate Service Agreement ---
  async generateServiceAgreement(client: Client, lang: 'en' | 'es' = 'en'): Promise<string> {
      if (!this.ai) return "Service agreement generation unavailable.";
      try {
          const prompt = `
            Create a draft Service Agreement for a nursing care client in Spain.
            
            **Client Details**:
            - Name: ${client.firstName} ${client.lastName}
            - ID/NIE: ${client.nie || 'Pending'}
            - Address: ${client.address}, ${client.city}
            
            **Services**:
            - Care Level: ${client.careLevel}
            - Condition: ${client.primaryCondition}
            
            **Terms**:
            - Refer to Spanish Civil Code and LOPDGDD for terms.
            - Standard Spanish Law compliance.
            - GDPR clause included.
            
            Output as Markdown text. Respond in ${lang === 'es' ? 'Spanish' : 'English'}.
          `;

          // Use gemini-3-flash-preview for text tasks
          const response = await this.ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
          });

          return response.text || "Draft generation failed.";
      } catch (error) {
          console.error("Gemini API Error:", error);
          return "Error generating agreement.";
      }
  }

  // --- Feature: Explain Hospital Letter ---
  async explainHospitalLetter(text: string, lang: 'en' | 'es' = 'en'): Promise<string> {
      if (!this.ai) return "Explanation unavailable.";
      try {
          const prompt = `
            You are a medical assistant. Explain the following hospital letter or medical text in simple terms for a patient or family member.
            Highlight key actions, dates, or diagnosis.
            
            **Text**:
            "${text}"
            
            Respond in ${lang === 'es' ? 'Spanish' : 'English'}.
          `;

          // Use gemini-3-flash-preview for text tasks
          const response = await this.ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
          });

          return response.text || "Could not explain text.";
      } catch (error) {
          console.error("Gemini API Error:", error);
          return "Error explaining text.";
      }
  }
}

export const geminiService = new GeminiService();
