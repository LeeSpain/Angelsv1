import { GoogleGenAI } from "@google/genai";
import { Client, CentralDocument, Staff, Document } from "../types";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    // @ts-ignore
    const apiKey = process.env.API_KEY;
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    } else {
      console.warn("Gemini API Key not found. AI features will use mock responses.");
    }
  }

  // --- Feature: Gemini Intelligence (Analysis) ---
  // Model: gemini-2.5-flash (Standard)
  async generateCarePlanSummary(client: Client): Promise<string> {
    const medicationsList = client.medications
      .filter(m => m.active)
      .map(m => `- ${m.name} (${m.dosage}, ${m.frequency})`)
      .join('\n');
      
    const conditionsList = client.medicalConditions
      .map(c => `- ${c.name} (Status: ${c.status}, Severity: ${c.severity || 'N/A'})`)
      .join('\n');

    const notesSummary = client.recentNotes.slice(0, 3).map(n => `[${n.date}] ${n.category}: ${n.content}`).join('\n');
    
    if (!this.ai) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(`**AI Clinical Summary for ${client.firstName} ${client.lastName}**\n\n**Primary Focus**: Managing ${client.primaryCondition} and ensuring medication adherence.\n\n**Risk Factors**:\n- High fall risk due to ${client.careLevel} dependency.\n- Monitor for side effects of ${client.medications[0]?.name || 'medication'}.\n\n**Recommendations**:\n1. Regular vitals monitoring (BP/HR).\n2. ${client.careLevel === 'High' ? '2-person assist for mobility.' : 'Supervision during mobility.'}\n3. Ensure hydration and skin integrity checks.`);
        }, 1500);
      });
    }

    try {
      const prompt = `
        You are a senior nursing supervisor. Create a concise, professional clinical summary and care recommendations for the following client in Spain.
        
        **Client Profile**:
        - Name: ${client.firstName} ${client.lastName}
        - Age: ${new Date().getFullYear() - new Date(client.dob).getFullYear()}
        - Care Level: ${client.careLevel}
        - Primary Condition: ${client.primaryCondition}
        
        **Medical History**:
        ${conditionsList}
        
        **Current Medications**:
        ${medicationsList}
        
        **Recent Clinical Notes**:
        ${notesSummary}
        
        **Alerts**:
        - Allergies: ${client.allergies.join(', ') || 'None'}
        - DNR: ${client.dnrStatus ? 'Yes' : 'No'}
        
        **Instructions**:
        Provide a Markdown formatted summary including:
        1. Clinical Snapshot (Current status based on notes and conditions)
        2. Key Risks & Alerts
        3. Immediate Care Priorities
        4. Spanish Compliance Note (e.g. documentation needs)
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response.text || "No response generated.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Error generating care plan. Please try again later.";
    }
  }

  // --- Feature: Google Maps Grounding ---
  // Model: gemini-2.5-flash (with googleMaps tool)
  async findNearbyMedicalFacilities(address: string): Promise<string> {
    if (!this.ai) return "AI unavailable (Missing API Key).";
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Identify 3 nearest pharmacies, hospitals, or medical centers to this address in Spain: "${address}". List them with their names and approximate distance/location if available.`,
        config: {
          tools: [{ googleMaps: {} }],
        }
      });
      return response.text || "No location data found.";
    } catch (e) {
      console.error("Maps Error:", e);
      return "Unable to fetch location data via Gemini.";
    }
  }

  // --- Feature: AI Chatbot ---
  // Model: gemini-3-pro-preview
  async chat(message: string): Promise<string> {
    if (!this.ai) return "I cannot respond right now (AI Offline).";
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `You are 'Angels Assistant', a helpful AI for the Angels Nursing Care platform in Spain. Answer the user's question politely and professionally. If it relates to medical advice, add a disclaimer. User message: "${message}"`,
      });
      return response.text || "I'm having trouble thinking right now.";
    } catch (e) {
      console.error("Chat Error:", e);
      return "Sorry, I encountered an error.";
    }
  }

  // --- Feature: Fast AI Responses (Low Latency) ---
  // Model: gemini-2.5-flash-lite
  async checkDrugInteractions(medications: string[]): Promise<string> {
    if (!this.ai) return "AI Check unavailable.";
    try {
        const prompt = `Analyze these medications for major interactions: ${medications.join(', ')}. Return 'No interactions' or 'Warning: [Brief Detail]'. Max 15 words.`;
        const response = await this.ai.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            contents: prompt,
        });
        return response.text || "No interactions found.";
    } catch (e) {
        console.error("Lite Error:", e);
        return "Check failed.";
    }
  }

  // --- Feature: Generate Speech (TTS) ---
  // Model: gemini-2.5-flash-preview-tts
  async speakText(text: string): Promise<string | null> {
      if (!this.ai) return null;
      try {
          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash-preview-tts',
              contents: { parts: [{ text: text.substring(0, 300) }] }, // Limit text length for demo
              config: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                      voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
                  }
              }
          });
          const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          return audioData || null;
      } catch (e) {
          console.error("TTS Error:", e);
          return null;
      }
  }

  // --- Feature: Document Analysis ---
  // Model: gemini-2.5-flash
  async analyzeDocument(doc: CentralDocument): Promise<string> {
      if (!this.ai) return "AI Analysis Unavailable.";
      try {
          const prompt = `
            You are a Compliance Assistant. Analyze the following document metadata and provide a structured summary.

            **Document Metadata:**
            - Title: ${doc.title}
            - Category: ${doc.category}
            - Department: ${doc.department}
            - Linked Entity: ${doc.linkedEntityName} (${doc.linkedEntityType})
            - Expiry Date: ${doc.expiryDate || 'None'}
            - Current Status: ${doc.status}
            - Description: ${doc.description || 'None'}

            **Output Instructions:**
            Provide a response in the following structured format (Markdown):
            
            **1. Overview:**
            [A 1-sentence summary of what this document is.]

            **2. Key Entities:**
            - [List the primary staff/client linked to this]
            
            **3. Compliance Status:**
            - Status: [Active/Expired/Expiring Soon]
            - Risk Level: [Low/Medium/High based on expiry]
            - Action: [Recommended action if any]
          `;
           const response = await this.ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });
          return response.text || "No analysis generated.";
      } catch (e) {
          console.error("Doc Analysis Error:", e);
          return "Analysis failed.";
      }
  }

  // --- Feature: Global Compliance Check ---
  // Model: gemini-2.5-flash
  async checkGlobalCompliance(docs: CentralDocument[]): Promise<string> {
       if (!this.ai) return "Compliance Check Unavailable.";
       try {
           const docSummary = docs.map(d => `- ${d.title} (${d.status}, Exp: ${d.expiryDate || '-'})`).join('\n');
           const prompt = `
             You are a compliance officer for a nursing agency in Spain. Review this list of documents:
             ${docSummary}
             
             Identify:
             1. Any critical documents that seem missing (e.g. GDPR, Insurance, Medical Licenses).
             2. Risks related to expiring documents.
             3. General compliance status summary.
           `;
           const response = await this.ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });
          return response.text || "No compliance report generated.";
       } catch (e) {
           console.error("Compliance Error:", e);
           return "Compliance check failed.";
       }
  }

  // --- Feature: Staff HR Audit ---
  // Model: gemini-2.5-flash
  async analyzeStaffCompliance(staff: Staff, missingItems: string[], expiringItems: string[]): Promise<string> {
      if (!this.ai) return "AI Audit: Staff is missing " + missingItems.length + " mandatory documents and " + expiringItems.length + " documents are expiring.";

      try {
          const docSummary = staff.documents.map(d => `${d.category} (${d.date})`).join(', ');
          const prompt = `
            Role: HR Compliance Auditor.
            Subject: ${staff.firstName} ${staff.lastName} (${staff.role})
            
            Current Documents: ${docSummary || 'None'}
            Missing Mandatory Items: ${missingItems.join(', ')}
            Expiring Items: ${expiringItems.join(', ')}
            
            Task: Write a short, professional compliance summary (max 3 sentences). 
            Highlight the most critical missing item or expiry risk first.
            If fully compliant, say so.
          `;

          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
          });
          return response.text || "Audit complete.";
      } catch (e) {
          return "Unable to perform AI Audit.";
      }
  }

  // --- Feature: Generate Service Agreement (Draft) ---
  async generateServiceAgreement(client: Client): Promise<string> {
      if (!this.ai) return "Mock Agreement: This service agreement outlines care for " + client.firstName + ".";

      try {
          const prompt = `
            Act as a legal assistant for a nursing agency in Spain.
            Generate a draft Service Agreement for the following client:
            
            Client: ${client.firstName} ${client.lastName}
            Address: ${client.address}
            Care Level: ${client.careLevel}
            Payment Type: ${client.billingType}
            
            Include:
            1. Parties involved.
            2. Scope of services (based on Care Level).
            3. Fees and Billing (placeholder for rates).
            4. Data Protection Clause (GDPR).
            5. Termination Clause (30 days notice).
            
            Format as Markdown suitable for a legal document draft.
          `;

          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
          });
          return response.text || "Draft generation failed.";
      } catch (e) {
          return "Error generating agreement.";
      }
  }

  // --- Feature: Explain Hospital Letter ---
  async explainHospitalLetter(text: string): Promise<string> {
      if (!this.ai) return "Summary: Patient discharged. Medication changes noted.";

      try {
          const prompt = `
            Translate this medical discharge summary into plain English for the patient's family.
            Identify:
            1. What happened?
            2. What treatment was given?
            3. What do they need to do now? (Medication changes, follow-up).
            
            Input Text:
            "${text}"
          `;

          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
          });
          return response.text || "Explanation generation failed.";
      } catch (e) {
          return "Error explaining letter.";
      }
  }
}

export const geminiService = new GeminiService();