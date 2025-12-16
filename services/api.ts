
import { mockStaff, mockClients, mockShifts, mockExpenses, mockPayroll, mockConversations, mockMessages } from './mockData';
import { User, Contract, Staff, CentralDocument, Conversation, Message } from '../types';

const API_URL = 'http://localhost:3001/api';

async function request<T>(endpoint: string, method: string = 'GET', body?: any, isMultipart: boolean = false, fallback?: T): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {};
  
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const config: RequestInit = {
      method,
      headers,
    };

    if (body) {
        config.body = isMultipart ? body : JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${endpoint}`, config);

    if (!res.ok) {
        // console.warn(`API Error ${res.status}: ${res.statusText}`);
        if (fallback !== undefined) return fallback; 
        throw new Error(`API Error: ${res.statusText}`);
    }
    
    const contentType = res.headers.get('content-type');
    if (contentType && (contentType.includes('text/csv') || contentType.includes('application/pdf') || contentType.includes('text/html') || contentType.includes('application/zip') || contentType.includes('image/') || contentType.includes('application/octet-stream'))) {
        return await res.blob() as unknown as T; // Return blob for binary downloads
    }

    return await res.json();
  } catch (error) {
    // console.warn(`Backend unreachable for ${endpoint}. Using mock/fallback data if available.`);
    if (fallback !== undefined) return fallback;
    throw error;
  }
}

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      let user: User = { id: 'u1', name: 'Dr. Sarah Connor', email, role: 'super_admin' };
      return request<{ user: User; token: string }>('/auth/login', 'POST', { email, password }, false, {
        user,
        token: 'mock-jwt-token'
      });
    },
    me: async () => request('/auth/me')
  },
  staff: {
    list: () => request('/staff', 'GET', undefined, false, mockStaff),
    create: (data: any) => request('/staff', 'POST', data, false, { ...data, id: `s${Date.now()}` }),
    update: (id: string, data: any) => request(`/staff/${id}`, 'PUT', data, false, { ...data, id }),
  },
  contracts: {
    upload: (staffId: string, formData: FormData) => 
        request<Contract>(`/contracts/${staffId}/upload`, 'POST', formData, true),
        
    confirm: (contractId: string, meta: any) => 
        request<Contract>(`/contracts/${contractId}/confirm`, 'PUT', { meta }),
        
    sendOtp: (contractId: string) => 
        request(`/contracts/${contractId}/send-otp`, 'POST'),
        
    verifyOtp: (contractId: string, otp: string) => 
        request(`/contracts/${contractId}/verify-otp`, 'POST', { otp }),
        
    completeSign: (contractId: string, signatureData: string, signerName: string) => 
        request(`/contracts/${contractId}/complete-sign`, 'POST', { signatureData, signerName }),
        
    approve: (contractId: string) => 
        request(`/contracts/${contractId}/hr-approve-signed`, 'PUT'),
        
    finalize: (contractId: string) => 
        request(`/contracts/${contractId}/accountant-finalise`, 'PUT'),
  },
  documents: {
      upload: (formData: FormData) => request<CentralDocument>('/documents/upload', 'POST', formData, true),
      list: (categoryKey?: string) => request<CentralDocument[]>(`/documents?categoryKey=${categoryKey || 'all'}`, 'GET', undefined, false, []),
      download: async (id: string, filename: string) => {
          const blob = await request<Blob>(`/documents/${id}/download`, 'GET');
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(url);
      }
  },
  messages: {
      listConversations: (filter: string = 'all') => {
          let filtered = [...mockConversations];
          if (filter === 'client') filtered = filtered.filter(c => c.type === 'CLIENT');
          if (filter === 'direct') filtered = filtered.filter(c => c.type === 'DM');
          if (filter === 'teams') filtered = filtered.filter(c => c.type === 'GROUP');
          return request<Conversation[]>(`/messages/conversations?filter=${filter}`, 'GET', undefined, false, filtered);
      },
          
      getConversation: (id: string) => {
          const convo = mockConversations.find(c => c.id === id);
          if (!convo) return request<Conversation>(`/messages/conversations/${id}`, 'GET');
          
          return request<Conversation>(`/messages/conversations/${id}`, 'GET', undefined, false, {
              ...convo,
              // @ts-ignore - Injecting messages into conversation response for simplicity
              messages: mockMessages[id] || []
          });
      },
          
      createConversation: (data: { type: string, title?: string, clientId?: string, participantIds?: string[] }) => {
          const newConvo: Conversation = {
              id: `conv_${Date.now()}`,
              type: data.type as any,
              title: data.title || 'New Conversation',
              sensitivity: 'GENERAL',
              clientId: data.clientId,
              unreadCount: 0,
              hasUrgentUnread: false,
              participants: []
          };
          mockConversations.unshift(newConvo);
          return request<Conversation>('/messages/conversations', 'POST', data, false, newConvo);
      },
          
      sendMessage: (conversationId: string, body: string, isUrgent: boolean = false) => {
          const newMsg: Message = {
              id: `msg_${Date.now()}`,
              conversationId,
              senderUserId: 'u1',
              senderName: 'Me',
              type: 'USER',
              body,
              isUrgent,
              createdAt: new Date().toISOString(),
              attachments: []
          };
          if (!mockMessages[conversationId]) mockMessages[conversationId] = [];
          mockMessages[conversationId].push(newMsg);
          
          // Update conversation last message
          const convo = mockConversations.find(c => c.id === conversationId);
          if (convo) {
              convo.lastMessage = newMsg;
          }
          
          return request<Message>(`/messages/conversations/${conversationId}/messages`, 'POST', { body, isUrgent }, false, newMsg);
      },
          
      markRead: (conversationId: string) => {
          const convo = mockConversations.find(c => c.id === conversationId);
          if (convo) convo.unreadCount = 0;
          return request(`/messages/conversations/${conversationId}/read`, 'POST', undefined, false, { success: true });
      },
          
      attach: (messageId: string, documentId: string) =>
          request(`/messages/messages/${messageId}/attachments`, 'POST', { documentId })
  },
  payroll: {
      listMonths: () => request('/payroll/months', 'GET', undefined, false, mockPayroll),
      createMonth: (month: number, year: number) => request('/payroll/months', 'POST', { month, year }),
      uploadCsv: (id: string, formData: FormData) => request(`/payroll/months/${id}/upload`, 'POST', formData, true),
      exportCsv: (id: string) => request<string>(`/payroll/months/${id}/export.csv`, 'GET'),
      updateStatus: (id: string, status: string) => request(`/payroll/months/${id}/status`, 'PUT', { status })
  },
  invoices: {
      list: () => request('/invoices', 'GET', undefined, false, []),
      create: (data: any) => request('/invoices', 'POST', data),
      getPdf: (id: string, lang: 'es' | 'en' = 'es') => request<string>(`/invoices/${id}/pdf?lang=${lang}`, 'GET')
  },
  exports: {
      inspection: (startDate: string, endDate: string) => request<Blob>('/exports/inspection', 'POST', { startDate, endDate })
  },
  clients: {
    list: () => request('/clients', 'GET', undefined, false, mockClients),
  },
  shifts: {
    list: () => request('/shifts', 'GET', undefined, false, mockShifts),
  },
  expenses: {
    list: () => request('/expenses', 'GET', undefined, false, mockExpenses),
  },
  appointment: {
    create: (data: any) => request('/public/appointment-request', 'POST', data)
  },
  ai: {
    query: (data: { query: string; history?: any[]; filters?: any; language?: string }) => 
        request<{ answer: string; sources: any[]; recommendedActions: any[]; auditId: string }>('/ai/query', 'POST', data),
    summarizeDocument: (documentId: string, language?: string) => 
        request<{ summary: string }>('/ai/actions/summarizeDocument', 'POST', { documentId, language })
  }
};
