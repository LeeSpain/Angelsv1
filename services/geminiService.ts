import { GoogleGenAI } from "@google/genai";
import { Client } from "../types";

// This service handles AI-powered features like generating care plan summaries or report analysis.

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    } else {
      console.warn("Gemini API Key not found. AI features will use mock responses.");
    }
  }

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
      // Mock response if no API key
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

  async analyzeIncidents(incidentText: string): Promise<string> {
      if (!this.ai) return "AI Analysis unavailable without API Key.";

      try {
          const response = await this.ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: `Analyze the following incident report for severity and required actions based on Spanish healthcare standards:\n\n"${incidentText}"`
          });
          return response.text || "No analysis available.";
      } catch (e) {
          console.error(e);
          return "Failed to analyze incident.";
      }
  }
}

export const geminiService = new GeminiService();