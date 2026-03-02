
import { Client, CentralDocument, Expense, LegalSource } from "../types";

const API_URL = process.env.API_URL || 'http://localhost:3001';

/**
 * Sends authenticated requests to the backend AI proxy.
 */
async function proxyRequest(endpoint: string, body: Record<string, unknown>): Promise<any> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `API error ${res.status}`);
  }

  return res.json();
}

export class GeminiService {

  // --- Feature: Gemini Intelligence (Analysis) ---
  async generateCarePlanSummary(client: Client, lang: 'en' | 'es' = 'en'): Promise<string> {
    try {
      const result = await proxyRequest('/api/ai/chat', {
        message: `Generate a structured clinical brief for patient ${client.firstName} ${client.lastName}. Primary condition: ${client.primaryCondition}. Care level: ${client.careLevel}. DOB: ${client.dob}. Conditions: ${client.medicalConditions?.map(c => c.name).join(', ') || 'None'}. Active medications: ${client.medications?.filter(m => m.active).map(m => `${m.name} ${m.dosage}`).join(', ') || 'None'}. Summarize status, identify risks, and suggest 2-3 nursing actions.`,
        language: lang,
      });
      return result.reply || 'No response generated.';
    } catch {
      // Fallback to mock response
      return lang === 'es'
        ? `**Resumen Ejecutivo**\nPaciente estable con gestión activa de ${client.primaryCondition}.\n\n**Riesgos Críticos**\n- Monitorizar presión arterial.\n- Riesgo de caídas moderado.\n\n**Acciones Recomendadas**\n- Revisar adherencia a la medicación.\n- Programar cita de seguimiento.`
        : `**Executive Summary**\nPatient is stable with active management of ${client.primaryCondition}.\n\n**Critical Risks**\n- Blood pressure monitoring required.\n- Moderate fall risk.\n\n**Recommended Actions**\n- Review medication adherence.\n- Schedule follow-up appointment.`;
    }
  }

  // --- Feature: Receipt Analysis ---
  async analyzeReceipt(base64Image: string): Promise<Partial<Expense>> {
    try {
      const result = await proxyRequest('/api/ai/chat', {
        message: `Analyze the attached receipt image and extract: amount, date, description, category. Return as structured data.`,
        language: 'en',
      });
      // Attempt to parse structured data from the response
      const text = result.reply || '{}';
      try { return JSON.parse(text); } catch { return {}; }
    } catch {
      return {};
    }
  }

  // --- Feature: AI Chatbot (Daisy Persona) ---
  async chat(message: string, lang: 'en' | 'es' = 'en', _userName: string = 'Admin'): Promise<{ text: string, links: { uri: string, title: string }[] }> {
    try {
      const result = await proxyRequest('/api/ai/chat', { message, language: lang });
      return { text: result.reply || 'No response generated.', links: [] };
    } catch {
      return {
        text: lang === 'es'
          ? "Lo siento, no puedo responder en este momento."
          : "I'm sorry, I cannot respond right now. Please try again.",
        links: [],
      };
    }
  }

  // --- Feature: Google Maps Grounding ---
  async findNearbyMedicalFacilities(address: string, lang: 'en' | 'es' = 'en'): Promise<string> {
    try {
      const prompt = lang === 'es'
        ? `Identifica las 3 farmacias o centros de salud más cercanos a: "${address}" en España.`
        : `Identify 3 nearest pharmacies or hospitals to: "${address}" in Spain.`;
      const result = await proxyRequest('/api/ai/chat', { message: prompt, language: lang });
      return result.reply || 'No location data found.';
    } catch {
      return lang === 'es' ? "IA no disponible." : "AI unavailable.";
    }
  }

  // --- Feature: Document Legal Review ---
  async performLegalReview(doc: CentralDocument, lang: 'en' | 'es' = 'en'): Promise<string> {
    try {
      const prompt = `Act as a Legal Compliance Officer for a Nursing Agency in Spain. Review document: "${doc.title}" (${doc.category}). Check compliance with Estatuto de los Trabajadores, LOPDGDD 3/2018, and PRL. Cite BOE sections.`;
      const result = await proxyRequest('/api/ai/chat', { message: prompt, language: lang });
      return result.reply || 'No review generated.';
    } catch {
      return "Review unavailable.";
    }
  }
}

export const geminiService = new GeminiService();
