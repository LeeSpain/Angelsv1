
import { 
    User, Staff, Client, Shift, Invoice, Expense, 
    Conversation, Message, PlatformNotification, 
    CentralDocument, Contract, CustomerAccount, PaymentRecord,
    Supplier, PayrollPeriod, FinancialPeriod
} from '../types';

const BASE_URL = 'http://localhost:3001/api';

/**
 * Standard fetch request wrapper with Bearer token authentication.
 */
const request = async (path: string, method: string = 'GET', body?: any) => {
    const token = localStorage.getItem('token');
    const options: RequestInit = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
    };
    const res = await fetch(`${BASE_URL}${path}`, options);
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || 'API Request failed');
    }
    return res.json();
};

export const api = {
    auth: {
        login: (email: string, password: any) => request("/auth/login", "POST", { email, password }),
        setup: (data: any) => request("/auth/setup", "POST", data),
    },
    clients: {
        list: () => request("/clients"),
        create: (data: any) => request("/clients", "POST", data),
        update: (id: string, data: any) => request(`/clients/${id}`, "PATCH", data),
    },
    staff: {
        list: () => request("/staff"),
        create: (data: any) => request("/staff", "POST", data),
        update: (id: string, data: any) => request(`/staff/${id}`, "PATCH", data),
    },
    shifts: {
        list: () => request("/shifts"),
        create: (data: any) => request("/shifts", "POST", data),
    },
    expenses: {
        list: () => request("/expenses"),
        create: (data: any) => request("/expenses", "POST", data),
        updateStatus: (id: string, status: string, notes?: string) => request(`/expenses/${id}/status`, "PATCH", { status, notes }),
    },
    suppliers: {
        list: () => request("/suppliers"),
        create: (data: any) => request("/suppliers", "POST", data),
    },
    payroll: {
        getReady: (month: string, year: number) => request(`/finance/payroll/ready?month=${month}&year=${year}`),
        finalize: (data: any) => request("/finance/payroll/finalize", "POST", data),
    },
    invoices: {
        list: () => request("/invoices"),
    },
    settings: {
        get: () => request("/settings"),
        save: (data: any) => request("/settings", "POST", data),
        reset: () => request("/settings/reset", "POST"),
    },
    messages: {
        listConversations: (filter?: string) => request(`/messages${filter ? `?type=${filter}` : ''}`),
        getConversation: (id: string) => request(`/messages/${id}`),
        sendMessage: (id: string, text: string, isUrgent: boolean) => request(`/messages/${id}/send`, "POST", { text, isUrgent }),
        markRead: (id: string) => request(`/messages/${id}/read`, "POST"),
        createConversation: (data: any) => request("/messages", "POST", data),
    },
    notifications: {
        list: () => request("/notifications"),
    },
    documents: {
        list: (category: string) => request(`/documents?category=${category}`),
        download: (id: string) => request(`/documents/${id}/download`),
    },
    contracts: {
        upload: (staffId: string, file: File) => {
            const formData = new FormData();
            formData.append('file', file);
            return fetch(`${BASE_URL}/contracts/upload/${staffId}`, {
                method: 'POST',
                body: formData
            }).then(r => r.json());
        },
        sendOtp: (id: string) => request(`/contracts/${id}/otp`, "POST"),
        verifyOtp: (id: string, otp: string) => request(`/contracts/${id}/verify`, "POST", { otp }),
        completeSign: (id: string, signatureImage: string, signerName: string) => request(`/contracts/${id}/sign`, "POST", { signatureImage, signerName }),
        confirm: (id: string, meta: any) => request(`/contracts/${id}/confirm`, "POST", { meta }),
        approve: (id: string) => request(`/contracts/${id}/approve`, "POST"),
        finalize: (id: string) => request(`/contracts/${id}/finalize`, "POST"),
    },
    recruitment: {
        list: () => request("/recruitment"),
        apply: (data: any) => request("/public/job-application", "POST", data),
    },
    appointment: {
        create: (data: any) => request("/public/appointment-request", "POST", data),
    },
    public: {
        contact: (data: any) => request("/public/contact", "POST", data),
    },
    finance: {
        getSettings: () => request("/finance/settings", "GET"),
        saveSettings: (data: any) => request("/finance/settings", "POST", data),
        getAccounts: () => request("/finance/accounts", "GET"),
        createAccount: (data: any) => request("/finance/accounts", "POST", data),
        recordPayment: (invoiceId: string, payment: Partial<PaymentRecord>) => request(`/finance/invoices/${invoiceId}/payments`, "POST", payment),
        getLedger: (filter?: any) => request("/finance/ledger", "GET"),
        postToLedger: (entry: any) => request("/finance/ledger", "POST", entry),
        getPeriods: () => request("/finance/periods", "GET"),
        lockPeriod: (periodId: string) => request(`/finance/periods/${periodId}/lock`, "POST"),
        getROIReport: (period: string) => request(`/finance/reports/roi?period=${period}`),
        getVatReport: (period: string) => request(`/finance/reports/vat?period=${period}`),
    },
};
