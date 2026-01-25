
import { mockStaff, mockClients, mockShifts, mockExpenses, ALL_INVOICES, mockConversations, mockMessages, mockCompanyDocs } from './mockData';
import { PlatformNotification } from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3001/api";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

// --- LOCAL STORAGE PERSISTENCE HELPERS FOR DEV MODE ---
const getLocalData = <T>(key: string, defaultValue: T): T => {
    const stored = localStorage.getItem(`angels_db_${key}`);
    return stored ? JSON.parse(stored) : defaultValue;
};

const saveLocalData = (key: string, data: any) => {
    localStorage.setItem(`angels_db_${key}`, JSON.stringify(data));
};

// Initialize Local "Bypass" DB if not present
if (!localStorage.getItem('angels_db_clients')) saveLocalData('clients', mockClients);
if (!localStorage.getItem('angels_db_staff')) saveLocalData('staff', mockStaff);
if (!localStorage.getItem('angels_db_invoices')) saveLocalData('invoices', ALL_INVOICES);
if (!localStorage.getItem('angels_db_expenses')) saveLocalData('expenses', mockExpenses);
if (!localStorage.getItem('angels_db_applications')) saveLocalData('applications', []);

/**
 * request
 * Core networking function with intelligent fallback for Dev Mode.
 */
async function request<T = any>(path: string, method: HttpMethod = "GET", body?: any): Promise<T> {
  const token = localStorage.getItem("token");
  const isBypass = token === "dev-session-bypass";

  if (isBypass) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // --- ROUTE MAPPING FOR PERSISTENT BYPASS MODE ---
    if (path.startsWith('/staff')) {
        const localStaff = getLocalData('staff', mockStaff);
        if (method === 'GET') return localStaff as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 's' + Date.now(), documents: [], contracts: [] };
            saveLocalData('staff', [newItem, ...localStaff]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = localStaff.map((s: any) => s.id === id ? { ...s, ...body } : s);
            saveLocalData('staff', updated);
            return body as any;
        }
    }
    
    if (path.startsWith('/clients')) {
        const localClients = getLocalData('clients', mockClients);
        if (method === 'GET') return localClients as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'c' + Date.now(), invoices: [], recentNotes: [], medicalConditions: [], medications: [], careTasks: [], familyAccess: [] };
            saveLocalData('clients', [newItem, ...localClients]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = localClients.map((c: any) => c.id === id ? { ...c, ...body } : c);
            saveLocalData('clients', updated);
            return body as any;
        }
    }

    if (path === '/invoices') {
        const localInvoices = getLocalData('invoices', ALL_INVOICES);
        if (method === 'GET') return localInvoices as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'inv' + Date.now() };
            saveLocalData('invoices', [newItem, ...localInvoices]);
            return newItem as any;
        }
    }

    // --- RECRUITMENT BYPASS ---
    if (path.startsWith('/recruitment')) {
        const localApps = getLocalData('applications', []);
        if (method === 'GET') return localApps as any;
        if (method === 'POST' && path.includes('apply')) {
            const newApp = { ...body, id: 'app_' + Date.now(), date: new Date().toISOString().split('T')[0], status: 'New' };
            saveLocalData('applications', [newApp, ...localApps]);
            return newApp as any;
        }
        if (method === 'POST' && path.includes('onboard')) {
            const appId = path.split('/')[2];
            const app = localApps.find((a: any) => a.id === appId);
            if (app) {
                // Remove from apps
                saveLocalData('applications', localApps.filter((a: any) => a.id !== appId));
                // Add to staff
                const localStaff = getLocalData('staff', mockStaff);
                const newStaff = { 
                    id: 's' + Date.now(), 
                    firstName: app.firstName, 
                    lastName: app.lastName, 
                    email: app.email, 
                    phone: app.phone, 
                    role: app.role, 
                    region: app.region, 
                    status: 'Active',
                    complianceStatus: 'Non-Compliant',
                    documents: [], 
                    contracts: [],
                    availability: []
                };
                saveLocalData('staff', [newStaff, ...localStaff]);
                return newStaff as any;
            }
        }
    }

    // --- NOTIFICATIONS AGGREGATOR ---
    if (path === '/notifications') {
        const apps = getLocalData('applications', []);
        const clients = getLocalData('clients', mockClients);
        const leads = clients.filter((c: any) => c.status === 'Assessment');
        
        const notifications: PlatformNotification[] = [
            ...apps.map((app: any) => ({
                id: app.id,
                type: 'RECRUITMENT' as const,
                title: 'New Clinical Applicant',
                description: `${app.firstName} ${app.lastName} applied for ${app.role} in ${app.region}.`,
                date: app.date || new Date().toISOString(),
                isRead: false,
                priority: 'Medium' as const,
                meta: app
            })),
            ...leads.map((lead: any) => ({
                id: `lead_${lead.id}`,
                type: 'LEAD' as const,
                title: 'New Patient Assessment',
                description: `Inquiry received for ${lead.firstName} ${lead.lastName} in ${lead.region}.`,
                date: new Date().toISOString(), // Mock date
                isRead: false,
                priority: 'High' as const,
                meta: lead
            }))
        ];

        return notifications.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) as any;
    }

    if (path === '/shifts') return mockShifts as any;
    if (path === '/expenses') return getLocalData('expenses', mockExpenses) as any;
    
    if (path.startsWith('/messages')) {
        if (path === '/messages' || path.startsWith('/messages?')) return mockConversations as any;
        const parts = path.split('/');
        const id = parts[2];
        if (id && mockMessages[id]) return { messages: mockMessages[id] } as any;
        return { messages: [] } as any;
    }

    if (path === '/settings') {
        if (method === 'GET') return (JSON.parse(localStorage.getItem('angels_site_settings') || '{}')) as any;
        if (method === 'POST') {
            localStorage.setItem('angels_site_settings', JSON.stringify(body));
            window.dispatchEvent(new Event('site-settings-changed'));
            return body as any;
        }
    }

    if (path.startsWith('/documents')) return mockCompanyDocs as any;
    if (path === '/ai/query') return { answer: "Dev Mode Active: I am using internal RAG weights from localStorage to simulate platform intelligence.", sources: [] } as any;

    if (path.startsWith('/contracts')) {
        if (path.includes('/upload')) {
            return { 
                id: 'con' + Date.now(), 
                createdAt: new Date().toISOString(), 
                status: 'UPLOADED_PARSED', 
                meta: { contractType: 'Indefinido', startDate: '2025-01-01', grossSalaryYearly: 24000, category: 'Nurse', hoursPerWeek: 40 } 
            } as any;
        }
        return { success: true } as any;
    }
    if (path.startsWith('/exports')) return { success: true } as any;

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
    if (path.startsWith('/clients')) return getLocalData('clients', mockClients) as any;
    if (path.startsWith('/staff')) return getLocalData('staff', mockStaff) as any;
    if (path === '/recruitment' && method === 'GET') return getLocalData('applications', []) as any;
    if (path === '/settings') return (JSON.parse(localStorage.getItem('angels_site_settings') || '{}')) as any;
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
  },
  recruitment: {
    apply: (data: any) => request("/recruitment/apply", "POST", data),
    list: () => request("/recruitment", "GET"),
    onboard: (id: string) => request(`/recruitment/${id}/onboard`, "POST"),
  },
  notifications: {
      list: () => request("/notifications", "GET"),
      markRead: (id: string) => request(`/notifications/${id}/read`, "POST")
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
    contact: (data: any) => request("/public/contact", "POST", data),
  },
  documents: {
    list: (filter?: string) => request(`/documents${filter ? `?filter=${filter}` : ''}`, "GET"),
    download: (id: string, filename: string) => request(`/documents/${id}/download`, "GET"),
  },
  contracts: {
    upload: (staffId: string, file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return request(`/contracts/upload/${staffId}`, "POST", formData);
    },
    confirm: (id: string, meta: any) => request(`/contracts/${id}/confirm`, "POST", { meta }),
    approve: (id: string) => request(`/contracts/${id}/approve`, "POST"),
    finalize: (id: string) => request(`/contracts/${id}/finalize`, "POST"),
    sendOtp: (id: string) => request(`/contracts/${id}/otp`, "POST"),
    verifyOtp: (id: string, otp: string) => request(`/contracts/${id}/verify`, "POST", { otp }),
    completeSign: (id: string, signatureImage: string, signerName: string) => 
      request(`/contracts/${id}/sign`, "POST", { signatureImage, signerName }),
  },
  exports: {
    inspection: (startDate: string, endDate: string) => 
      request("/exports/inspection", "POST", { startDate, endDate }),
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
