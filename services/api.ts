
import {
    User, UserRole, Staff, Client, Shift, Invoice, Expense, ApprovalLog,
    Conversation, Message, PlatformNotification,
    CentralDocument, Contract, CustomerAccount, PaymentRecord,
    Supplier, PayrollPeriod, FinancialPeriod, FinanceSettings,
    VatSummary, PnLReport, LedgerEntry,
    LeaveRequest, IncidentReport, TimesheetEntry
} from '../types';
import { mockClients, mockStaff, ALL_INVOICES, mockExpenses, mockConversations } from './mockData';

/**
 * Persists and retrieves data from LocalStorage to simulate a persistent database.
 */
const db = {
    get: <T>(key: string, defaultValue: T): T => {
        const val = localStorage.getItem(`angels_db_${key}`);
        if (!val) return defaultValue;
        try {
            return JSON.parse(val);
        } catch (e) {
            return defaultValue;
        }
    },
    set: (key: string, value: unknown) => {
        localStorage.setItem(`angels_db_${key}`, JSON.stringify(value));
    }
};

/** True in `npm run dev`, or when the build sets VITE_DEMO_MODE=true. Never true on a normal production build. */
export const isDemoMode = (): boolean => {
    const env = (import.meta as any).env || {};
    return Boolean(env.DEV) || env.VITE_DEMO_MODE === 'true';
};

const DEMO_USERS: Array<{ id: string; name: string; email: string; role: UserRole }> = [
    { id: 'demo-owner', name: 'Demo Owner', email: 'owner@angelsnursing.es', role: 'super_admin' },
    { id: 'demo-senior', name: 'Demo Care Adviser', email: 'adviser@angelsnursing.es', role: 'regional_manager' },
    { id: 'demo-lead', name: 'Demo Lead Nurse', email: 'leadnurse@angelsnursing.es', role: 'lead_nurse' },
    { id: 'demo-admin', name: 'Demo Office Admin', email: 'admin@angelsnursing.es', role: 'admin' },
    { id: 'demo-hr', name: 'Demo HR Manager', email: 'hr@angelsnursing.es', role: 'hr_finance' },
    { id: 'demo-clinical', name: 'Demo Clinical Staff', email: 'elena.r@angels.es', role: 'nurse' },
    { id: 'demo-accountant', name: 'Demo Accountant', email: 'billing@external.es', role: 'accountant' },
];

// Simulation Latency
const delay = (ms: number = 200) => new Promise(resolve => setTimeout(resolve, ms));


/**
 * File storage for the mock. A CV can be several megabytes, far past what localStorage holds, so files
 * live in IndexedDB under a key and the application record keeps only that key and the file's details.
 * Phase 2 replaces this with Supabase Storage behind the same api.cv calls (docs/BUILD-PLAN.md).
 */
const FILE_DB = 'angels_files';
const openFileDb = (): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
        const req = indexedDB.open(FILE_DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore('files');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
const fileTx = async <T,>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    const dbh = await openFileDb();
    return new Promise<T>((resolve, reject) => {
        const req = run(dbh.transaction('files', mode).objectStore('files'));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
};

export const api = {
    auth: {
        login: async (email: string, password: string) => {
            await delay();
            const users = db.get('users', [{ id: 'u1', name: 'Nicola Wakeman', email: 'wakemanlee20@gmail.com', role: 'super_admin' }]);
            const user = users.find(u => u.email === email);
            if (!user) throw new Error('User not found');
            return { token: 'mock_session_token', user };
        },
        /**
         * Demo-only sign-in used by the "Quick access" buttons. It exists only in dev builds
         * (or when VITE_DEMO_MODE=true) so a public production login can never skip the password.
         * Real login arrives with Supabase in phase 0.
         */
        demoLogin: async (email: string) => {
            await delay();
            if (!isDemoMode()) throw new Error('Demo sign-in is switched off');
            const demo = DEMO_USERS.find(u => u.email === email);
            if (!demo) throw new Error('User not found');
            return { token: 'demo_session_token', user: demo };
        },
        setup: async (data: { name: string; email: string; password: string }) => {
            await delay();
            const users = db.get('users', []);
            const newUser = { ...data, id: `u${Date.now()}`, role: 'super_admin' as const };
            db.set('users', [...users, newUser]);
            return { success: true, user: newUser };
        },
    },

    clients: {
        list: async (): Promise<Client[]> => {
            await delay();
            return db.get('clients', mockClients);
        },
        create: async (data: Partial<Client>): Promise<Client> => {
            await delay();
            const current = db.get('clients', mockClients);
            const newItem = { ...data, id: `c${Date.now()}`, recentNotes: [], invoices: [], medications: [], medicalConditions: [] };
            db.set('clients', [newItem, ...current]);
            return newItem as Client;
        },
        update: async (id: string, data: Partial<Client>): Promise<Client> => {
            await delay();
            const current = db.get('clients', mockClients);
            const updated = current.map(c => c.id === id ? { ...c, ...data } : c);
            db.set('clients', updated);
            const result = updated.find(c => c.id === id);
            if (!result) throw new Error('Not found');
            return result;
        },
    },

    staff: {
        list: async (): Promise<Staff[]> => {
            await delay();
            return db.get('staff', mockStaff);
        },
        create: async (data: Partial<Staff>): Promise<Staff> => {
            await delay();
            const current = db.get('staff', mockStaff);
            const newItem = { ...data, id: `s${Date.now()}`, documents: [], contracts: [], training: [], auditTrail: [] };
            db.set('staff', [newItem, ...current]);
            return newItem as Staff;
        },
        update: async (id: string, data: Partial<Staff>): Promise<Staff> => {
            await delay();
            const current = db.get('staff', mockStaff);
            const updated = current.map(s => s.id === id ? { ...s, ...data } : s);
            db.set('staff', updated);
            const result = updated.find(s => s.id === id);
            if (!result) throw new Error('Not found');
            return result;
        },
    },

    shifts: {
        list: async (): Promise<Shift[]> => {
            await delay();
            return db.get('shifts', []);
        },
        create: async (data: Partial<Shift>): Promise<Shift> => {
            await delay();
            const current = db.get('shifts', []);
            const newItem = { ...data, id: `sh${Date.now()}`, auditLog: [] } as Shift;
            db.set('shifts', [newItem, ...current]);
            return newItem;
        },
    },

    expenses: {
        list: async (): Promise<Expense[]> => {
            await delay();
            return db.get('expenses', mockExpenses);
        },
        create: async (data: Partial<Expense>): Promise<Expense> => {
            await delay();
            const current = db.get('expenses', mockExpenses);
            const newItem = { ...data, id: `ex${Date.now()}`, approvalLog: [] };
            db.set('expenses', [newItem, ...current]);
            return newItem as Expense;
        },
        updateStatus: async (id: string, status: Expense['status'], notes?: string): Promise<Expense> => {
            await delay();
            const current = db.get('expenses', mockExpenses);
            const updated = current.map(e => e.id === id ? { ...e, status, approvalLog: [...e.approvalLog, { id: `log${Date.now()}`, timestamp: new Date().toISOString(), userId: 'u1', userName: 'Admin', action: status as ApprovalLog['action'], notes }] } : e);
            db.set('expenses', updated);
            return updated.find(e => e.id === id)!;
        },
    },

    suppliers: {
        list: async (): Promise<Supplier[]> => {
            await delay();
            return db.get('suppliers', [
                { id: 'sup1', name: 'Clinical Supplies S.L.', vatNumber: 'B12345678', email: 'orders@clinsupplies.es', phone: '+34 952 000 001', address: 'Poligono Industrial, Málaga', paymentTermsDays: 30, defaultCategory: 'Direct Cost: Clinical Supplies', region: 'Costa del Sol' },
                { id: 'sup2', name: 'Digital Solutions Spain', vatNumber: 'B87654321', email: 'billing@digitalsolutions.es', phone: '+34 912 000 002', address: 'Madrid', paymentTermsDays: 14, defaultCategory: 'OpEx: Admin & Software', region: 'All' }
            ]);
        },
        create: async (data: Partial<Supplier>): Promise<Supplier> => {
            await delay();
            const current = db.get('suppliers', []);
            const newItem = { ...data, id: `sup${Date.now()}` };
            db.set('suppliers', [newItem, ...current]);
            return newItem as Supplier;
        },
    },

    payroll: {
        getReady: async (month: string, year: number) => {
            await delay();
            return db.get(`payroll_ready_${month}_${year}`, []);
        },
        finalize: async (data: Partial<PayrollPeriod>) => {
            await delay();
            return { success: true };
        },
    },

    invoices: {
        list: async (): Promise<Invoice[]> => {
            await delay();
            return db.get('invoices', ALL_INVOICES);
        },
    },

    settings: {
        get: async () => {
            await delay();
            return db.get('settings', {
                dashboard_brand_color: '#C93B2C',
                settings_theme_mode: 'light',
                site_hero_bg: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200",
                site_hero_bg_opacity: 70
            });
        },
        save: async (data: Record<string, string | number>) => {
            await delay();
            db.set('settings', data);
            return data;
        },
        reset: async () => {
            await delay();
            db.set('settings', null);
            return {};
        },
    },

    messages: {
        listConversations: async (filter?: string): Promise<Conversation[]> => {
            await delay();
            const convs = db.get('conversations', mockConversations);
            if (!filter || filter === 'all') return convs;
            return convs.filter(c => c.type.toLowerCase() === filter.toLowerCase());
        },
        getConversation: async (id: string) => {
            await delay();
            const convs = db.get('conversations', mockConversations);
            const conv = convs.find(c => c.id === id);
            const messages = db.get(`messages_${id}`, []);
            return { ...conv, messages };
        },
        sendMessage: async (id: string, text: string, isUrgent: boolean): Promise<Message> => {
            await delay();
            const messages = db.get(`messages_${id}`, []);
            const newMsg: Message = {
                id: `m${Date.now()}`,
                body: text,
                createdAt: new Date().toISOString(),
                type: 'USER',
                senderUserId: 'u1',
                senderName: 'Nicola Wakeman',
                isUrgent
            };
            db.set(`messages_${id}`, [...messages, newMsg]);
            return newMsg;
        },
        markRead: async (id: string) => {
            await delay();
            const convs = db.get('conversations', mockConversations);
            db.set('conversations', convs.map(c => c.id === id ? { ...c, unreadCount: 0 } : c));
            return { success: true };
        },
        createConversation: async (data: Partial<Conversation>): Promise<Conversation> => {
            await delay();
            const convs = db.get('conversations', mockConversations);
            const newConv = { ...data, id: `conv${Date.now()}`, unreadCount: 0 } as Conversation;
            db.set('conversations', [newConv, ...convs]);
            return newConv;
        },
    },

    visits: {
        list: async () => {
            await delay();
            return db.get('visits', []);
        },
        save: async (visit: Record<string, unknown>) => {
            await delay();
            const current = db.get('visits', []);
            const existing = current.findIndex((v: any) => v.id === visit.id);
            if (existing >= 0) {
                current[existing] = visit;
            } else {
                current.push(visit);
            }
            db.set('visits', current);
            return visit;
        },
    },

    notifications: {
        list: async (): Promise<PlatformNotification[]> => {
            await delay();
            return db.get('notifications', []);
        },
        create: async (notification: Partial<PlatformNotification>) => {
            await delay();
            const current = db.get('notifications', []);
            const item = { ...notification, id: `notif_${Date.now()}`, createdAt: new Date().toISOString(), isRead: false };
            db.set('notifications', [item, ...current]);
            return item;
        },
        markRead: async (id: string) => {
            await delay();
            const current = db.get('notifications', []);
            db.set('notifications', current.map((n: any) => n.id === id ? { ...n, isRead: true } : n));
            return { success: true };
        },
    },

    documents: {
        list: async (category: string): Promise<CentralDocument[]> => {
            await delay();
            return db.get('documents', []);
        },
        create: async (doc: CentralDocument) => {
            await delay();
            const current = db.get('documents', []);
            db.set('documents', [doc, ...current]);
            return doc;
        },
        download: async (id: string) => {
            await delay();
            return "mock_file_content";
        },
    },

    leaveRequests: {
        list: async (staffId?: string): Promise<LeaveRequest[]> => {
            await delay();
            const all = db.get('leave_requests', []);
            return staffId ? all.filter((r: LeaveRequest) => r.staffId === staffId) : all;
        },
        create: async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
            await delay();
            const current = db.get('leave_requests', []);
            const item = { ...data, id: `lr_${Date.now()}`, status: 'Pending', createdAt: new Date().toISOString() } as LeaveRequest;
            db.set('leave_requests', [item, ...current]);
            return item;
        },
        /** A carer withdraws a request that nobody has answered yet. */
        cancel: async (id: string) => {
            await delay();
            const current = db.get('leave_requests', []);
            db.set('leave_requests', current.filter((r: LeaveRequest) => !(r.id === id && String(r.status) === 'Pending')));
        },
        updateStatus: async (id: string, status: LeaveRequest['status'], reviewedBy: string) => {
            await delay();
            const current = db.get('leave_requests', []);
            const updated = current.map((r: LeaveRequest) => r.id === id ? { ...r, status, reviewedBy, reviewedAt: new Date().toISOString() } : r);
            db.set('leave_requests', updated);
            return updated.find((r: LeaveRequest) => r.id === id);
        },
    },

    incidents: {
        list: async (): Promise<IncidentReport[]> => {
            await delay();
            return db.get('incidents', []);
        },
        create: async (data: Partial<IncidentReport>): Promise<IncidentReport> => {
            await delay();
            const current = db.get('incidents', []);
            const item = { ...data, id: `inc_${Date.now()}`, reportedAt: new Date().toISOString() } as IncidentReport;
            db.set('incidents', [item, ...current]);
            return item;
        },
    },

    /**
     * Added 24 Nov 2026 with the app screens. Same single data door as everything above, so
     * phase 0 replaces these with database tables in one place (see docs/BUILD-PLAN.md).
     */
    incidentLog: {
        /** Status and outcome for an incident or complaint: a person opens, reviews and closes it. */
        states: async (): Promise<Record<string, { status: string; outcome?: string; by?: string; at?: string }>> => {
            await delay();
            return db.get('incident_states', {});
        },
        setState: async (id: string, status: string, outcome: string, by: string) => {
            await delay();
            const all = db.get<Record<string, unknown>>('incident_states', {});
            db.set('incident_states', { ...all, [id]: { status, outcome, by, at: new Date().toISOString() } });
            return { success: true };
        },
    },

    enquiry: {
        /** Where each website or phone enquiry has reached. Only a person moves it. */
        states: async (): Promise<Record<string, string>> => {
            await delay();
            return db.get('enquiry_states', {});
        },
        setState: async (id: string, status: string) => {
            await delay();
            const all = db.get<Record<string, string>>('enquiry_states', {});
            db.set('enquiry_states', { ...all, [id]: status });
            return { success: true };
        },
    },

    /** Small requests from carers, families and members that a person at Angels answers. */
    requests: {
        list: async (): Promise<any[]> => {
            await delay();
            return db.get('requests', []);
        },
        create: async (data: { kind: string; from: string; fromRole: string; text: string; about?: string }) => {
            await delay();
            const current = db.get<any[]>('requests', []);
            const item = { ...data, id: `rq${Date.now()}`, status: 'open', createdAt: new Date().toISOString() };
            db.set('requests', [item, ...current]);
            return item;
        },
        close: async (id: string, by: string) => {
            await delay();
            const current = db.get<any[]>('requests', []);
            db.set('requests', current.map((r) => (r.id === id ? { ...r, status: 'done', doneBy: by, doneAt: new Date().toISOString() } : r)));
            return { success: true };
        },
    },

    /** One conversation per carer and per family with the team. */
    threads: {
        all: async (): Promise<Record<string, any[]>> => {
            await delay();
            return db.get('threads', {});
        },
        get: async (threadId: string): Promise<any[]> => {
            await delay();
            return db.get<Record<string, any[]>>('threads', {})[threadId] || [];
        },
        send: async (threadId: string, from: string, side: 'them' | 'team', text: string, title?: string) => {
            await delay();
            const all = db.get<Record<string, any[]>>('threads', {});
            const msg = { id: `tm${Date.now()}`, from, side, text, title, at: new Date().toISOString() };
            db.set('threads', { ...all, [threadId]: [...(all[threadId] || []), msg] });
            return msg;
        },
    },

    prefs: {
        get: async (key: string): Promise<any> => {
            await delay();
            return db.get<Record<string, unknown>>('prefs', {})[key];
        },
        set: async (key: string, value: unknown) => {
            await delay();
            const all = db.get<Record<string, unknown>>('prefs', {});
            db.set('prefs', { ...all, [key]: value });
            return { success: true };
        },
    },

    timesheets: {
        list: async (staffId: string): Promise<TimesheetEntry[]> => {
            await delay();
            return db.get(`timesheet_${staffId}`, []);
        },
        save: async (staffId: string, entries: TimesheetEntry[]) => {
            await delay();
            db.set(`timesheet_${staffId}`, entries);
            return entries;
        },
    },

    contracts: {
        upload: async (staffId: string, file: File) => {
            await delay();
            return { id: `con${Date.now()}`, createdAt: new Date().toISOString(), status: 'UPLOADED_PARSED', meta: { contractType: 'Indefinido' } };
        },
        sendOtp: async (id: string) => { await delay(); return { success: true }; },
        verifyOtp: async (id: string, otp: string) => { await delay(); return { success: true }; },
        completeSign: async (id: string, signatureImage: string, signerName: string) => { await delay(); return { success: true }; },
        confirm: async (id: string, meta: Contract['meta']) => { await delay(); return { success: true }; },
        approve: async (id: string) => { await delay(); return { success: true }; },
        finalize: async (id: string) => { await delay(); return { success: true }; },
    },

    recruitment: {
        list: async () => { await delay(); return db.get('applications', []); },
        apply: async (data: Record<string, unknown>) => {
            await delay();
            const current = db.get('applications', []);
            db.set('applications', [...current, { ...data, id: `app${Date.now()}` }]);
            return { success: true };
        },
    },

    appointment: {
        list: async (): Promise<any[]> => {
            await delay();
            return db.get('leads', []);
        },
        create: async (data: Record<string, unknown>) => {
            await delay();
            const leads = db.get('leads', []);
            db.set('leads', [...leads, { ...data, id: `lead${Date.now()}` }]);
            return { success: true };
        },
    },

    cv: {
        /** Largest CV accepted, in bytes. Checked here as well as on the form. */
        maxBytes: 5 * 1024 * 1024,
        /** Kinds of file accepted: PDF and Word. */
        accept: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        save: async (file: File) => {
            await delay();
            const key = `cv${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
            await fileTx('readwrite', (st) => st.put(file, key));
            return { key, name: file.name, size: file.size, type: file.type };
        },
        get: async (key: string): Promise<Blob | undefined> => {
            await delay();
            return fileTx('readonly', (st) => st.get(key));
        },
        remove: async (key: string) => {
            await delay();
            await fileTx('readwrite', (st) => st.delete(key));
            return { success: true };
        },
    },

    application: {
        /**
         * A careers application from /careers/apply. Routing (lead nurse vs office) and
         * status are decided by config/recruitment.ts, never guessed here.
         */
        create: async (data: Record<string, unknown>) => {
            await delay();
            const current = db.get('job_applications', []);
            const item = { ...data, id: `app${Date.now()}`, status: 'received', createdAt: new Date().toISOString() };
            db.set('job_applications', [...current, item]);
            return { success: true, id: item.id };
        },
        list: async (): Promise<any[]> => {
            await delay();
            return db.get('job_applications', []);
        },
        /**
         * A person moves an application on (including closing it). Nothing in the code calls this
         * by itself: no automatic closing, ranking or rejecting (see docs/briefs/WS3).
         */
        /** Forget a deleted CV on its application record (the file itself is removed by api.cv.remove). */
        clearCv: async (id: string) => {
            await delay();
            const current = db.get('job_applications', []);
            db.set('job_applications', current.map((a: any) => a.id === id ? { ...a, cv: undefined } : a));
            return { success: true };
        },
        updateStatus: async (id: string, status: string, changedBy: string) => {
            await delay();
            const current = db.get('job_applications', []);
            const updated = current.map((a: any) => a.id === id ? { ...a, status, statusChangedBy: changedBy, statusChangedAt: new Date().toISOString() } : a);
            db.set('job_applications', updated);
            return { success: true };
        },
    },

    priceRequest: {
        list: async (): Promise<any[]> => {
            await delay();
            return db.get('price_requests', []);
        },
        /**
         * The "Get your prices" form. Saved BEFORE the prices page is shown —
         * see docs/briefs/WS2-prices-flow.md rule 4.
         */
        create: async (data: Record<string, unknown>) => {
            await delay();
            const current = db.get('price_requests', []);
            const item = { ...data, id: `pr${Date.now()}`, createdAt: new Date().toISOString() };
            db.set('price_requests', [...current, item]);
            return { success: true, id: item.id };
        },
    },

    public: {
        contact: async (data: Record<string, unknown>) => { await delay(); return { success: true }; },
    },

    finance: {
        getSettings: async () => {
            await delay();
            return db.get('finance_settings', {
                companyLegalName: 'Andalucia Nursing Care, S.L.U.',
                cif: 'B09987256',
                currency: 'EUR',
                invoicePrefix: 'ANC-2025-',
                nextInvoiceNumber: 1002,
                defaultPaymentTermsDays: 14,
                standardIvaRate: 21
            });
        },
        saveSettings: async (data: Partial<FinanceSettings>) => { await delay(); db.set('finance_settings', data); return data; },
        getAccounts: async () => { 
            await delay(); 
            return db.get('customer_accounts', [
                { id: 'acc1', type: 'B2B', legalName: 'DKV Seguros', vatNumber: 'A11223344', email: 'claims@dkv.es', phone: '+34 902 000 000', address: 'Zaragoza', billingRegion: 'All' },
                { id: 'acc2', type: 'Individual', legalName: 'Arthur Thompson', vatNumber: 'X1234567A', email: 'arthur.t@example.com', phone: '+34 600 000 001', address: 'Villa Rosa, Marbella', billingRegion: 'Costa del Sol', associatedClientId: 'c1' }
            ]); 
        },
        createAccount: async (data: Partial<CustomerAccount>) => {
            await delay();
            const current = db.get('customer_accounts', []);
            const newItem = { ...data, id: `acc${Date.now()}` };
            db.set('customer_accounts', [...current, newItem]);
            return newItem;
        },
        recordPayment: async (invoiceId: string, payment: Partial<PaymentRecord>) => {
            await delay();
            return { success: true };
        },
        getLedger: async (filter?: Record<string, string>) => { await delay(); return db.get('ledger_entries', []); },
        postToLedger: async (entry: Partial<LedgerEntry>) => {
            await delay();
            const current = db.get('ledger_entries', []);
            db.set('ledger_entries', [...current, entry]);
            return entry;
        },
        getPeriods: async (): Promise<FinancialPeriod[]> => {
            await delay();
            return db.get('financial_periods', [
                {
                    id: '2025-01', month: 'January 2025', isLocked: true, lockedAt: '2025-02-01T10:00:00Z', lockedBy: 'Nicola Wakeman', overrides: [],
                    checklist: { invoicesValidated: true, paymentsRecorded: true, expensesSettled: true, payrollFinalized: true, vatGenerated: true, accountantPackSent: true }
                },
                {
                    id: '2025-02', month: 'February 2025', isLocked: false, overrides: [],
                    checklist: { invoicesValidated: true, paymentsRecorded: true, expensesSettled: true, payrollFinalized: false, vatGenerated: false, accountantPackSent: false }
                }
            ]);
        },
        lockPeriod: async (periodId: string) => {
            await delay();
            const periods = db.get('financial_periods', []);
            db.set('financial_periods', periods.map(p => p.id === periodId ? { ...p, isLocked: true, lockedAt: new Date().toISOString() } : p));
            return { success: true };
        },
        /**
         * ROI Report calculation from db
         */
        getROIReport: async (period: string) => { 
            await delay(); 
            const invoices = db.get('invoices', ALL_INVOICES);
            const expenses = db.get('expenses', mockExpenses);
            const rev = invoices.filter(i => i.status === 'Paid').reduce((s,i)=>s+i.total, 0);
            const exp = expenses.filter(e => e.status === 'Paid').reduce((s,e)=>s+e.totalAmount, 0);
            return { period, totalRevenue: rev, directCosts: exp, grossProfit: rev - exp, ebitda: rev - exp }; 
        },
        /**
         * VAT Report calculation from db
         */
        getVatReport: async (period: string) => { 
            await delay(); 
            const invoices = db.get('invoices', ALL_INVOICES);
            const expenses = db.get('expenses', mockExpenses);
            const vatCollected = invoices.filter(i => i.status === 'Paid').reduce((s,i)=>s+(i.taxAmount||0), 0);
            const vatPaid = expenses.filter(e => e.status === 'Paid').reduce((s,e)=>s+(e.taxAmount||0), 0);
            return { period, vatCollected, vatPaid, netVatPosition: vatCollected - vatPaid }; 
        },
    },
};
