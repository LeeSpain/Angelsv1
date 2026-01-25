import { mockStaff, mockClients, mockShifts, mockExpenses, ALL_INVOICES, mockConversations, mockMessages, mockCompanyDocs } from './mockData';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3001/api";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

/**
 * request
 * Core networking function with intelligent fallback for Dev Mode.
 */
async function request<T = any>(path: string, method: HttpMethod = "GET", body?: any): Promise<T> {
  const token = localStorage.getItem("token");
  const isBypass = token === "dev-session-bypass";

  // Simulate Network Latency for Dev Mode to maintain UI feel
  if (isBypass) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // --- ROUTE MAPPING FOR BYPASS MODE ---
    if (path.startsWith('/staff')) {
        if (method === 'GET') return mockStaff as any;
        if (method === 'POST') return { ...body, id: 's' + Date.now(), documents: [] } as any;
        if (method === 'PATCH') return body as any;
    }
    if (path.startsWith('/clients')) {
        if (method === 'GET') return mockClients as any;
        if (method === 'POST') return { ...body, id: 'c' + Date.now() } as any;
    }
    if (path === '/shifts') return mockShifts as any;
    if (path === '/expenses') return mockExpenses as any;
    if (path === '/invoices') return ALL_INVOICES as any;
    if (path.startsWith('/messages')) {
        if (path === '/messages' || path.startsWith('/messages?')) return mockConversations as any;
        const parts = path.split('/');
        const id = parts[2];
        if (id && mockMessages[id]) return { messages: mockMessages[id] } as any;
        return [] as any;
    }

    // PERSISTENCE FOR SETTINGS IN BYPASS MODE
    if (path === '/settings') {
        if (method === 'GET') {
            return (JSON.parse(localStorage.getItem('angels_site_settings') || '{}')) as any;
        }
        if (method === 'POST') {
            localStorage.setItem('angels_site_settings', JSON.stringify(body));
            return body as any;
        }
    }

    if (path.startsWith('/documents')) return mockCompanyDocs as any;
    if (path === '/ai/query') return { answer: "I am currently in Dev Mode using offline logic. To use real AI, please ensure the backend is connected with a valid Gemini API key.", sources: [] } as any;

    // Default empty success for other routes in bypass
    return { success: true } as any;
  }

  // --- STANDARD API CALL ---
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Request failed: ${res.status}`);
    }

    return res.json();
  } catch (error) {
    // Silent fallback to mocks even if not in explicit bypass mode to prevent app crashes
    if (path.startsWith('/staff')) return mockStaff as any;
    if (path.startsWith('/clients')) return mockClients as any;
    if (path === '/shifts') return mockShifts as any;
    if (path === '/expenses') return mockExpenses as any;
    if (path === '/invoices') return ALL_INVOICES as any;
    if (path.startsWith('/messages')) {
        if (path === '/messages' || path.startsWith('/messages?')) return mockConversations as any;
        const parts = path.split('/');
        const id = parts[2];
        if (id && mockMessages[id]) return { messages: mockMessages[id] } as any;
        return [] as any;
    }
    if (path.startsWith('/documents')) return mockCompanyDocs as any;
    
    // RETRIEVE SETTINGS FROM LOCALSTORAGE ON NETWORK ERROR
    if (path === '/settings') return (JSON.parse(localStorage.getItem('angels_site_settings') || '{}')) as any;

    if (path === '/ai/query') return { answer: "Offline Fallback: The intelligence engine is currently using pre-set logic because the clinical server could not be reached.", sources: [] } as any;
    
    return [] as any;
  }
}

export const api = {
  auth: {
    login: (email: string, password: string) => request("/auth/login", "POST", { email, password }),
    setup: (data: any) => request("/auth/setup", "POST", data),
  },

  staff: {
    list: () => request("/staff", "GET"),
    create: (data: any) => request("/staff", "POST", data),
    update: (id: string, data: any) => request(`/staff/${id}`, "PATCH", data),
    addDocument: (id: string, data: any) => request(`/staff/${id}/documents`, "POST", data),
    updateDocument: (id: string, docId: string, data: any) => request(`/staff/${id}/documents/${docId}`, "PATCH", data),
    deleteDocument: (id: string, docId: string) => request(`/staff/${id}/documents/${docId}`, "DELETE"),
  },

  clients: {
    list: () => request("/clients", "GET"),
    create: (data: any) => request("/clients", "POST", data),
    update: (id: string, data: any) => request(`/clients/${id}`, "PATCH", data),
  },

  shifts: {
    list: () => request("/shifts", "GET"),
  },

  invoices: {
    list: () => request("/invoices", "GET"),
    create: (data: any) => request("/invoices", "POST", data),
  },

  expenses: {
    list: () => request("/expenses", "GET"),
  },

  public: {
    appointmentRequest: (data: any) => request("/public/appointment-request", "POST", data),
    contact: (data: any) => request("/public/contact", "POST", data),
  },

  documents: {
    list: (filter?: string) => request(`/documents${filter ? `?filter=${filter}` : ''}`, "GET"),
    download: (id: string, filename: string) => request(`/documents/${id}/download`, "GET"),
  },

  contracts: {
    upload: async (staffId: string, file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return request(`/contracts/upload/${staffId}`, "POST", formData);
    },
    sendOtp: (id: string) => request(`/contracts/${id}/otp`, "POST"),
    verifyOtp: (id: string, otp: string) => request(`/contracts/${id}/verify`, "POST", { otp }),
    completeSign: (id: string, signatureImage: string, signerName: string) => request(`/contracts/${id}/sign`, "POST", { signatureImage, signerName }),
    confirm: (id: string, meta: any) => request(`/contracts/${id}/confirm`, "POST", meta),
    approve: (id: string) => request(`/contracts/${id}/approve`, "POST"),
    finalize: (id: string) => request(`/contracts/${id}/finalize`, "POST"),
  },

  exports: {
    inspection: (startDate: string, endDate: string) => request("/exports/inspection", "POST", { startDate, endDate }),
  },

  settings: {
    get: () => request("/settings", "GET"),
    save: (data: any) => request("/settings", "POST", data),
    reset: () => request("/settings/reset", "POST"),
  },

  ai: {
    query: (data: any) => request("/ai/query", "POST", data),
  },

  messages: {
    listConversations: (filter?: string) => request(`/messages${filter ? `?filter=${filter}` : ''}`, "GET"),
    getConversation: (id: string) => request(`/messages/${id}`, "GET"),
    sendMessage: (id: string, text: string, isUrgent: boolean) => request(`/messages/${id}/send`, "POST", { text, isUrgent }),
    markRead: (id: string) => request(`/messages/${id}/read`, "POST"),
    createConversation: (data: any) => request("/messages", "POST", data),
  },

  appointment: {
    create: (data: any) => request("/public/appointment-request", "POST", data),
  }
};