
import { mockStaff, mockClients, mockShifts, mockExpenses } from './mockData';
import { User } from '../types';

const API_URL = 'http://localhost:3001/api';

// Helper to determine if we are in "Demo Mode" (Backend offline)
// In a real app, you might check health endpoint first. 
// For this environment, we default to try/catch fallback.

async function request<T>(endpoint: string, method: string = 'GET', body?: any, fallback?: T): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
        throw new Error(`API Error: ${res.statusText}`);
    }
    return await res.json();
  } catch (error) {
    console.warn(`Backend unreachable for ${endpoint}. Using mock data.`);
    if (fallback !== undefined) return fallback;
    throw error;
  }
}

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      
      // MOCK LOGIN LOGIC FOR DEMO
      let user: User;
      
      if (email === 'hr@angelsnursing.es' && password === 'hr123') {
           user = {
              id: 'u2',
              name: 'Emily HR',
              email: email,
              role: 'hr_finance',
              avatarUrl: ''
           };
      } else if (email === 'admin@angelsnursing.es' && password === 'password') {
           user = {
              id: 'u1',
              name: 'Dr. Sarah Connor',
              email: email,
              role: 'super_admin',
              avatarUrl: ''
            };
      } else {
          // Default fallback for development if not matching specific
           user = {
              id: 'u1',
              name: 'Dr. Sarah Connor',
              email: email,
              role: 'super_admin',
              avatarUrl: ''
            };
      }

      return request<{ user: User; token: string }>('/auth/login', 'POST', { email, password }, {
        user,
        token: 'mock-jwt-token'
      });
    },
    me: async () => {
        // TODO: Implement /auth/me in backend
        return { id: 'u1', name: 'Dr. Sarah Connor', role: 'super_admin' };
    }
  },
  staff: {
    list: () => request('/staff', 'GET', undefined, mockStaff),
    create: (data: any) => request('/staff', 'POST', data, { ...data, id: `s${Date.now()}` }),
    update: (id: string, data: any) => request(`/staff/${id}`, 'PUT', data, { ...data, id }),
  },
  clients: {
    list: () => request('/clients', 'GET', undefined, mockClients),
  },
  shifts: {
    list: () => request('/shifts', 'GET', undefined, mockShifts),
  },
  expenses: {
    list: () => request('/expenses', 'GET', undefined, mockExpenses),
  }
};