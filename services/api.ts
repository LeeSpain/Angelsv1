
import { mockStaff, mockClients, mockShifts, mockExpenses, ALL_INVOICES, mockConversations, mockMessages, mockCompanyDocs } from './mockData';
import { PlatformNotification, Invoice, Expense, Staff, Client } from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3001/api";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

// --- PERMANENT DEFAULTS (Only used if DB is totally empty) ---
const INITIAL_SYSTEM_DEFAULTS = {
    site_hero_bg: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200",
    site_hero_bg_opacity: 70,
    site_hero_secondary: "https://images.unsplash.com/photo-1576765608596-b2042ad8be0a?auto=format&fit=crop&q=80&w=1000",
    site_careers_img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000",
    
    // Medical Tech / Pendant
    product_pendant_img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1000",
    product_pendant_bg: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1200",
    product_pendant_bg_opacity: 10,

    // Costa del Sol (Red)
    region_sol_bg: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200",
    region_sol_bg_opacity: 50,
    region_sol_card: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&q=80&w=1000",
    region_sol_portrait: "https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=1000",

    // Costa Blanca (Blue)
    region_blanca_bg: "https://images.unsplash.com/photo-1544910403-1a48c48a7b68?auto=format&fit=crop&q=80&w=1200",
    region_blanca_bg_opacity: 50,
    region_blanca_card: "https://images.unsplash.com/photo-1548263514-07d0f98e6b9c?auto=format&fit=crop&q=80&w=1000",
    region_blanca_portrait: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=1000",

    // Costa Almeria (Orange)
    region_almeria_bg: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=1200",
    region_almeria_bg_opacity: 50,
    region_almeria_card: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1000",
    region_almeria_portrait: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=1000",

    // Costa Calida (Teal)
    region_calida_bg: "https://images.unsplash.com/photo-1544435201-945761a29959?auto=format&fit=crop&q=80&w=1200",
    region_calida_bg_opacity: 50,
    region_calida_card: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1000",
    region_calida_portrait: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=1000",

    agency_name: "Angels Nursing Care S.L.",
    agency_nif: "B-12345678",
    agency_address: "Nueva Andalucia, Marbella",
    agency_email: "office@angelsnursing.es",
    default_iva: 21,
    default_irpf: 15,
    invoice_prefix: "ANC-2025-",
    fiscal_year_start: "2025-01-01"
};

// --- PERSISTENCE ENGINE ---
const getLocalData = <T>(key: string, defaultValue: T): T => {
    try {
        const stored = localStorage.getItem(`angels_db_${key}`);
        return stored ? JSON.parse(stored) : defaultValue;
    } catch (e) {
        return defaultValue;
    }
};

const saveLocalData = (key: string, data: any) => {
    localStorage.setItem(`angels_db_${key}`, JSON.stringify(data));
};

// --- INITIALIZATION ---
// Only seed if NOT present in localStorage. This prevents user changes being wiped on refresh.
if (!localStorage.getItem('angels_db_clients')) saveLocalData('clients', mockClients);
if (!localStorage.getItem('angels_db_staff')) saveLocalData('staff', mockStaff);
if (!localStorage.getItem('angels_db_invoices')) saveLocalData('invoices', ALL_INVOICES);
if (!localStorage.getItem('angels_db_expenses')) saveLocalData('expenses', mockExpenses);
if (!localStorage.getItem('angels_db_notifications')) saveLocalData('notifications', []);
if (!localStorage.getItem('angels_db_settings')) saveLocalData('settings', INITIAL_SYSTEM_DEFAULTS);

async function request<T = any>(path: string, method: HttpMethod = "GET", body?: any): Promise<T> {
  const token = localStorage.getItem("token");
  const isBypass = token === "dev-session-bypass";

  // --- DEV MODE BYPASS LOGIC (PREVENTS WHITE SCREENS & ENSURES PERSISTENCE) ---
  if (isBypass) {
    await new Promise(resolve => setTimeout(resolve, 50)); // Lower latency for snappier feel
    
    // SITE SETTINGS (VISUAL IDENTITY)
    if (path.startsWith('/settings')) {
        if (path === '/settings/reset') {
            saveLocalData('settings', INITIAL_SYSTEM_DEFAULTS);
            window.dispatchEvent(new CustomEvent('site-settings-changed', { detail: INITIAL_SYSTEM_DEFAULTS }));
            return INITIAL_SYSTEM_DEFAULTS as any;
        }
        const local = getLocalData('settings', INITIAL_SYSTEM_DEFAULTS);
        if (method === 'GET') return local as any;
        if (method === 'POST') {
            // Force save to local storage
            saveLocalData('settings', body);
            // Broadcast the new settings globally
            window.dispatchEvent(new CustomEvent('site-settings-changed', { detail: body }));
            return body as any;
        }
    }

    // STAFF & RECRUITMENT
    if (path.startsWith('/staff')) {
        const local = getLocalData('staff', mockStaff);
        if (method === 'GET') return local as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 's' + Date.now(), documents: [], contracts: [], training: [], cases: [], auditTrail: [], assignedClientIds: [] };
            saveLocalData('staff', [newItem, ...local]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = local.map((s: any) => s.id === id ? { ...s, ...body } : s);
            saveLocalData('staff', updated);
            return updated.find((s: any) => s.id === id) as any;
        }
    }
    
    // CLIENTS
    if (path.startsWith('/clients')) {
        const local = getLocalData('clients', mockClients);
        if (method === 'GET') return local as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'c' + Date.now(), invoices: [], recentNotes: [], medicalConditions: [], medications: [], careTasks: [], familyAccess: [] };
            saveLocalData('clients', [newItem, ...local]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = local.map((c: any) => c.id === id ? { ...c, ...body } : c);
            saveLocalData('clients', updated);
            return updated.find((c: any) => c.id === id) as any;
        }
    }

    // INVOICES (FISCAL)
    if (path.startsWith('/invoices')) {
        const local = getLocalData('invoices', ALL_INVOICES);
        if (method === 'GET') return local as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'inv' + Date.now() };
            saveLocalData('invoices', [newItem, ...local]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = local.map((i: any) => i.id === id ? { ...i, ...body } : i);
            saveLocalData('invoices', updated);
            return body as any;
        }
        if (method === 'DELETE') {
            const id = path.split('/')[2];
            saveLocalData('invoices', local.filter((i: any) => i.id !== id));
            return { success: true } as any;
        }
    }

    // EXPENSES (FISCAL)
    if (path.startsWith('/expenses')) {
        const local = getLocalData('expenses', mockExpenses);
        if (method === 'GET') return local as any;
        if (method === 'POST') {
            const newItem = { ...body, id: 'ex' + Date.now() };
            saveLocalData('expenses', [newItem, ...local]);
            return newItem as any;
        }
        if (method === 'PATCH') {
            const id = path.split('/')[2];
            const updated = local.map((e: any) => e.id === id ? { ...e, ...body } : e);
            saveLocalData('expenses', updated);
            return body as any;
        }
        if (method === 'DELETE') {
            const id = path.split('/')[2];
            saveLocalData('expenses', local.filter((e: any) => e.id !== id));
            return { success: true } as any;
        }
    }

    // FALLBACKS
    if (path === '/shifts') return mockShifts as any;
    if (path === '/notifications') return getLocalData('notifications', []) as any;
    if (path === '/recruitment') return [] as any;
    if (path === '/ai/query') return { answer: "Neural fiscal analyzer synchronized.", sources: [] } as any;

    return [] as unknown as T;
  }

  // --- LIVE PRODUCTION REQUEST ---
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    return res.json();
  } catch (error) {
    if (path.startsWith('/settings')) return getLocalData('settings', INITIAL_SYSTEM_DEFAULTS) as any;
    if (path.startsWith('/clients')) return getLocalData('clients', mockClients) as any;
    if (path.startsWith('/staff')) return getLocalData('staff', mockStaff) as any;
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
    update: (id: string, data: Partial<Staff>) => request(`/staff/${id}`, "PATCH", data),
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
    update: (id: string, data: Partial<Client>) => request(`/clients/${id}`, "PATCH", data),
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
  },
  documents: {
    list: (folder: string) => request(`/documents?folder=${folder}`, "GET"),
    download: (id: string, name: string) => request(`/documents/${id}/download`, "GET"),
  },
  contracts: {
    upload: (staffId: string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return request(`/contracts/upload/${staffId}`, "POST", formData);
    },
    confirm: (id: string, meta: any) => request(`/contracts/${id}/confirm`, "POST", meta),
    approve: (id: string) => request(`/contracts/${id}/approve`, "POST"),
    finalize: (id: string) => request(`/contracts/${id}/finalize`, "POST"),
    sendOtp: (id: string) => request(`/contracts/${id}/otp`, "POST"),
    verifyOtp: (id: string, otp: string) => request(`/contracts/${id}/verify`, "POST", { otp }),
    completeSign: (id: string, signature: string, name: string) => request(`/contracts/${id}/sign`, "POST", { signature, name }),
  },
  exports: {
    inspection: (start: string, end: string) => request("/exports/inspection", "POST", { start, end }),
  },
  public: {
    contact: (data: any) => request("/public/contact", "POST", data),
  }
};
