
import { mockStaff, mockClients, mockShifts, mockExpenses, ALL_INVOICES, mockConversations, mockMessages, mockCompanyDocs } from './mockData';
import { PlatformNotification, Invoice, Expense } from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3001/api";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

const getLocalData = <T>(key: string, defaultValue: T): T => {
    const stored = localStorage.getItem(`angels_db_${key}`);
    return stored ? JSON.parse(stored) : defaultValue;
};

const saveLocalData = (key: string, data: any) => {
    localStorage.setItem(`angels_db_${key}`, JSON.stringify(data));
};

if (!localStorage.getItem('angels_db_clients')) saveLocalData('clients', mockClients);
if (!localStorage.getItem('angels_db_staff')) saveLocalData('staff', mockStaff);
if (!localStorage.getItem('angels_db_invoices')) saveLocalData('invoices', ALL_INVOICES);
if (!localStorage.getItem('angels_db_expenses')) saveLocalData('expenses', mockExpenses);
if (!localStorage.getItem('angels_db_applications')) saveLocalData('applications', []);

async function request<T = any>(path: string, method: HttpMethod = "GET", body?: any): Promise<T> {
  const token = localStorage.getItem("token");
  const isBypass = token === "dev-session-bypass";

  if (isBypass) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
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

    if (path.startsWith('/invoices')) {
        const localInvoices = getLocalData('invoices', ALL_INVOICES);
        if (method === 'GET') return localInvoices as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'inv' + Date.now() };
            saveLocalData('invoices', [newItem, ...localInvoices]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = localInvoices.map((i: any) => i.id === id ? { ...i, ...body } : i);
            saveLocalData('invoices', updated);
            return body as any;
        }
        if (method === 'DELETE') {
            const id = path.split('/')[2];
            saveLocalData('invoices', localInvoices.filter((i: any) => i.id !== id));
            return { success: true } as any;
        }
    }

    if (path.startsWith('/expenses')) {
        const localExpenses = getLocalData('expenses', mockExpenses);
        if (method === 'GET') return localExpenses as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'ex' + Date.now() };
            saveLocalData('expenses', [newItem, ...localExpenses]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = localExpenses.map((e: any) => e.id === id ? { ...e, ...body } : e);
            saveLocalData('expenses', updated);
            return body as any;
        }
        if (method === 'DELETE') {
            const id = path.split('/')[2];
            saveLocalData('expenses', localExpenses.filter((e: any) => e.id !== id));
            return { success: true } as any;
        }
    }

    if (path === '/shifts') return mockShifts as any;
    if (path === '/ai/query') return { answer: "Neural fiscal analyzer synchronized.", sources: [] } as any;

    return { success: true } as any;
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.json();
  } catch (error) {
    if (path.startsWith('/invoices')) return getLocalData('invoices', ALL_INVOICES) as any;
    if (path.startsWith('/expenses')) return getLocalData('expenses', mockExpenses) as any;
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
    update: (id: string, data: Partial<Invoice>) => request(`/invoices/${id}`, "PATCH", data),
    delete: (id: string) => request(`/invoices/${id}`, "DELETE"),
  },
  expenses: {
    list: () => request("/expenses", "GET"),
    create: (data: any) => request("/expenses", "POST", data),
    update: (id: string, data: Partial<Expense>) => request(`/expenses/${id}`, "PATCH", data),
    delete: (id: string) => request(`/expenses/${id}`, "DELETE"),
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
