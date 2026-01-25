import { User, Contract, Staff, CentralDocument, Conversation, Message, Client, Shift, Expense, Invoice, Region } from '../types';

/**
 * ANGELS PLATFORM LOCAL PERSISTENCE ENGINE
 */
class LiveStore {
  private get<T>(key: string, defaultValue: T): T {
    const data = localStorage.getItem(`angels_v2_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  }

  private set(key: string, data: any) {
    localStorage.setItem(`angels_v2_${key}`, JSON.stringify(data));
  }

  // --- PERSISTENT DATA SETS ---
  get users(): User[] { 
    return this.get('users', [
      { id: 'u1', name: 'Nicola Wakeman', email: 'wakemanlee20@gmail.com', password: 'password', role: 'super_admin' },
      { id: 'u2', name: 'HR Manager', email: 'hr@angelsnursing.es', password: 'password', role: 'hr_finance' },
      { id: 'u3', name: 'Official Accountant', email: 'finance@angelsnursing.es', password: 'password', role: 'accountant' },
      { id: 'u4', name: 'Elena Rodriguez', email: 'elena.r@angels.es', password: 'password', role: 'nurse' }
    ] as any); 
  }
  set users(val: User[]) { this.set('users', val); }

  get clients(): Client[] { return this.get('clients', []); }
  set clients(val: Client[]) { this.set('clients', val); }

  get staff(): Staff[] { return this.get('staff', []); }
  set staff(val: Staff[]) { this.set('staff', val); }

  get shifts(): Shift[] { return this.get('shifts', []); }
  set shifts(val: Shift[]) { this.set('shifts', val); }

  get expenses(): Expense[] { return this.get('expenses', []); }
  set expenses(val: Expense[]) { this.set('expenses', val); }

  get conversations(): Conversation[] { return this.get('conversations', []); }
  set conversations(val: Conversation[]) { this.set('conversations', val); }

  get messages(): Record<string, Message[]> { return this.get('messages', {}); }
  set messages(val: Record<string, Message[]>) { this.set('messages', val); }
}

const store = new LiveStore();
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

// Default system visual settings
const DEFAULT_SETTINGS = {
    // Global
    site_hero_bg: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200",
    site_hero_bg_opacity: 70,
    site_hero_secondary: "https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=1000",
    
    // Costa del Sol
    region_sol_bg: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200",
    region_sol_bg_opacity: 50,
    region_sol_card: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&q=80&w=1000",
    region_sol_portrait: "https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=1000",
    
    // Costa Blanca
    region_blanca_bg: "https://images.unsplash.com/photo-1544910403-1a48c48a7b68?auto=format&fit=crop&q=80&w=1200",
    region_blanca_bg_opacity: 50,
    region_blanca_card: "https://images.unsplash.com/photo-1548263514-07d0f98e6b9c?auto=format&fit=crop&q=80&w=1000",
    region_blanca_portrait: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=1000",
    
    // Costa Almeria
    region_almeria_bg: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=1200",
    region_almeria_bg_opacity: 50,
    region_almeria_card: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1000",
    region_almeria_portrait: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=1000",
    
    // Costa Calida
    region_calida_bg: "https://images.unsplash.com/photo-1544435201-945761a29959?auto=format&fit=crop&q=80&w=1200",
    region_calida_bg_opacity: 50,
    region_calida_card: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1000",
    region_calida_portrait: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=1000",

    agency_name: "Angels Nursing Care S.L.",
    agency_nif: "B-12345678",
    agency_address: "Nueva Andalucia, Marbella",
    agency_email: "office@angelsnursing.es",
    default_iva: 21,
    invoice_prefix: "ANC-2025-",
    fiscal_year_start: "2025-01-01"
};

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      await delay();
      const user = store.users.find(u => u.email === email && (u as any).password === password);
      if (!user) throw new Error('Invalid email or password');
      return { user, token: 'session-' + Date.now() };
    },
    setup: async (data: any) => {
      await delay(800);
      const exists = store.users.find(u => u.email === data.email);
      if (exists) {
          store.users = store.users.map(u => u.email === data.email ? { ...u, ...data, role: 'super_admin' } : u);
          return { success: true, user: store.users.find(u => u.email === data.email)! };
      }
      const newUser = { id: 'u' + Date.now(), ...data, role: 'super_admin' };
      store.users = [...store.users, newUser];
      return { success: true, user: newUser };
    },
    me: async () => {
      const saved = localStorage.getItem('angels_platform_user');
      if (!saved) throw new Error('No active session');
      return JSON.parse(saved);
    }
  },
  
  clients: {
    list: async () => { await delay(200); return store.clients; },
    create: async (data: any) => {
      await delay(600);
      const newClient = { 
          ...data, id: 'c' + Date.now(), invoices: [], recentNotes: [], documents: [], 
          medications: [], medicalConditions: [], careTasks: [], allergies: [], dnrStatus: false 
      };
      store.clients = [newClient, ...store.clients];
      return newClient;
    },
    update: async (id: string, data: any) => {
      store.clients = store.clients.map(c => c.id === id ? { ...c, ...data } : c);
      return store.clients.find(c => c.id === id)!;
    },
    get: async (id: string) => store.clients.find(c => c.id === id)!,
  },

  staff: {
    list: async () => { await delay(200); return store.staff; },
    create: async (data: any) => {
      await delay(600);
      const newStaff = { 
          ...data, id: 's' + Date.now(), documents: [], availability: [], 
          qualifications: [], leaveRequests: [], assignedClientIds: [] 
      };
      store.staff = [newStaff, ...store.staff];
      return newStaff;
    },
    update: async (id: string, data: any) => {
      store.staff = store.staff.map(s => s.id === id ? { ...s, ...data } : s);
      return store.staff.find(s => s.id === id)!;
    },
  },

  shifts: {
    list: async () => store.shifts,
    create: async (data: any) => {
      const newShift = { ...data, id: 'sh' + Date.now() };
      store.shifts = [...store.shifts, newShift];
      return newShift;
    },
    update: async (id: string, data: any) => {
      store.shifts = store.shifts.map(s => s.id === id ? { ...s, ...data } : s);
      return store.shifts.find(s => s.id === id)!;
    },
  },

  expenses: {
    list: async () => store.expenses,
    create: async (data: any) => {
      const newExpense = { ...data, id: 'ex' + Date.now() };
      store.expenses = [newExpense, ...store.expenses];
      return newExpense;
    },
  },

  invoices: {
    list: async () => {
      return store.clients.flatMap(c => (c.invoices || []).map(i => ({
        ...i, clientName: `${c.firstName} ${c.lastName}`, clientRegion: c.region
      })));
    },
    create: async (data: any) => {
      const client = store.clients.find(c => c.id === data.clientId);
      if (client) {
        const newInv = { ...data, id: 'inv' + Date.now() };
        client.invoices = [newInv, ...(client.invoices || [])];
        store.clients = [...store.clients];
        return newInv;
      }
      throw new Error("Client not found");
    },
  },

  messages: {
    listConversations: async (filter?: string) => {
      let list = store.conversations;
      if (filter === 'client') list = list.filter(c => c.type === 'CLIENT');
      if (filter === 'direct') list = list.filter(c => c.type === 'DM');
      return list;
    },
    getConversation: async (id: string) => {
      const conv = store.conversations.find(c => c.id === id);
      const msgs = store.messages[id] || [];
      return { ...conv, messages: msgs } as any;
    },
    sendMessage: async (id: string, text: string, isUrgent: boolean) => {
      const newMsg: Message = {
        id: 'm' + Date.now(), conversationId: id, body: text, isUrgent,
        createdAt: new Date().toISOString(), type: 'USER', senderName: 'Me',
        senderUserId: 'u1', attachments: []
      };
      const allMsgs = store.messages;
      allMsgs[id] = [...(allMsgs[id] || []), newMsg];
      store.messages = allMsgs;
      store.conversations = store.conversations.map(c => c.id === id ? {
        ...c, lastMessage: { body: text, createdAt: newMsg.createdAt, isUrgent, senderName: 'Me', type: 'USER' }
      } : c);
      return newMsg;
    },
    markRead: async (id: string) => {
      store.conversations = store.conversations.map(c => c.id === id ? { ...c, unreadCount: 0, hasUrgentUnread: false } : c);
      return { success: true };
    },
    createConversation: async (data: any) => {
      const newConv: Conversation = { id: 'conv' + Date.now(), unreadCount: 0, hasUrgentUnread: false, sensitivity: 'GENERAL', ...data };
      store.conversations = [newConv, ...store.conversations];
      return newConv;
    },
  },

  documents: {
    list: async (folder: string) => [],
    download: async (id: string, name: string) => { alert("Document Download Simulated."); },
  },

  contracts: {
    sendOtp: async (id: string) => ({ success: true }),
    verifyOtp: async (id: string, otp: string) => ({ success: true }),
    completeSign: async (id: string, signatureImage: string, signerName: string) => ({ success: true }),
    upload: async (staffId: string, formData: FormData) => ({ id: 'con' + Date.now(), staffId, status: 'UPLOADED_PARSED', createdAt: new Date().toISOString() } as any),
    confirm: async (id: string, meta: any) => ({ success: true }),
    approve: async (id: string) => ({ success: true }),
    finalize: async (id: string) => ({ success: true }),
  },

  exports: {
    inspection: async (startDate: string, endDate: string) => ({ success: true }),
  },

  appointment: {
    create: async (data: any) => {
      await delay(1200);
      const newLead = { 
        ...data, id: 'c_lead_' + Date.now(), status: 'Assessment', invoices: [], 
        recentNotes: [], documents: [], medications: [], medicalConditions: [], careTasks: [] 
      };
      store.clients = [newLead, ...store.clients];
      return { success: true, clientId: newLead.id };
    }
  },

  settings: {
    get: async () => {
      const stored = localStorage.getItem('angels_site_config');
      if (stored) {
          try {
              return JSON.parse(stored);
          } catch (e) {
              return DEFAULT_SETTINGS;
          }
      }
      return DEFAULT_SETTINGS;
    },
    save: async (data: any) => {
      try {
        const jsonStr = JSON.stringify(data);
        localStorage.setItem('angels_site_config', jsonStr);
        window.dispatchEvent(new Event('site-settings-changed'));
        return { success: true };
      } catch (error: any) {
        if (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
            console.error("Storage quota exceeded. Image optimization required.");
            throw new Error("QUOTA_EXCEEDED");
        }
        throw error;
      }
    },
    reset: async () => {
        localStorage.removeItem('angels_site_config');
        window.dispatchEvent(new Event('site-settings-changed'));
        return { success: true };
    }
  },

  ai: {
    query: async (data: { query: string; history?: any[]; filters?: any; language?: string }) => {
      await delay(1500);
      return { 
        answer: "I am your Angels AI Assistant. I have analyzed the live data in our local secure store. Everything is synchronized. How else can I help?", 
        sources: [], recommendedActions: [], auditId: "audit_" + Date.now() 
      };
    },
  }
};