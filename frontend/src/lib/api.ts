const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  auth: {
    login: async (username: string, password: string) => {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    signup: async (username: string, password: string, role: string) => {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role }),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    me: async () => {
      const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    logout: async () => {
      await fetch(`${API_BASE}/auth/logout`, { method: 'POST', headers: getHeaders() });
    },
  },
  dashboard: {
    stats: async () => {
      const res = await fetch(`${API_BASE}/dashboard/stats`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    monthlyTransactions: async () => {
      const res = await fetch(`${API_BASE}/dashboard/monthly-transactions`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    accountDistribution: async () => {
      const res = await fetch(`${API_BASE}/dashboard/account-distribution`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    branchDeposits: async () => {
      const res = await fetch(`${API_BASE}/dashboard/branch-deposits`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    recentTransactions: async (limit = 10) => {
      const res = await fetch(`${API_BASE}/dashboard/recent-transactions?limit=${limit}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
  },
  customers: {
    list: async (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
      const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));
      const query = new URLSearchParams(cleanParams).toString();
      const res = await fetch(`${API_BASE}/customers?${query}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    get: async (id: number) => {
      const res = await fetch(`${API_BASE}/customers/${id}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    create: async (data: any) => {
      const res = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    update: async (id: number, data: any) => {
      const res = await fetch(`${API_BASE}/customers/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`${API_BASE}/customers/${id}`, { method: 'DELETE', headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    export: async () => {
      const res = await fetch(`${API_BASE}/customers/export`, { headers: getHeaders() });
      return res.blob();
    },
  },
  accounts: {
    list: async (params?: { page?: number; limit?: number; search?: string; type?: string; status?: string }) => {
      const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));
      const query = new URLSearchParams(cleanParams).toString();
      const res = await fetch(`${API_BASE}/accounts?${query}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    get: async (id: number) => {
      const res = await fetch(`${API_BASE}/accounts/${id}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    getByNumber: async (accountNumber: string) => {
      const res = await fetch(`${API_BASE}/accounts/number/${accountNumber}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    create: async (data: any) => {
      const res = await fetch(`${API_BASE}/accounts`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    update: async (id: number, data: any) => {
      const res = await fetch(`${API_BASE}/accounts/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    close: async (id: number, data: any) => {
      const res = await fetch(`${API_BASE}/accounts/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    statement: async (id: number, days = 30) => {
      const res = await fetch(`${API_BASE}/accounts/${id}/statement?days=${days}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    miniStatement: async (id: number) => {
      const res = await fetch(`${API_BASE}/accounts/${id}/mini-statement`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    calculateFDInterest: async (data: any) => {
      const res = await fetch(`${API_BASE}/accounts/calculate-fd-interest`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
  },
  transactions: {
    deposit: async (data: any) => {
      const res = await fetch(`${API_BASE}/transactions/deposit`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    withdraw: async (data: any) => {
      const res = await fetch(`${API_BASE}/transactions/withdraw`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    transfer: async (data: any) => {
      const res = await fetch(`${API_BASE}/transactions/transfer`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    list: async (params?: { page?: number; limit?: number; account_id?: string; type?: string; start_date?: string; end_date?: string }) => {
      const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));
      const query = new URLSearchParams(cleanParams).toString();
      const res = await fetch(`${API_BASE}/transactions?${query}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    get: async (id: number) => {
      const res = await fetch(`${API_BASE}/transactions/${id}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    dailySummary: async () => {
      const res = await fetch(`${API_BASE}/transactions/daily-summary`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
  },
  loans: {
    list: async (params?: { page?: number; limit?: number; status?: string; type?: string }) => {
      const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));
      const query = new URLSearchParams(cleanParams).toString();
      const res = await fetch(`${API_BASE}/loans?${query}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    get: async (id: number) => {
      const res = await fetch(`${API_BASE}/loans/${id}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    create: async (data: any) => {
      const res = await fetch(`${API_BASE}/loans`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    updateStatus: async (id: number, status: string) => {
      const res = await fetch(`${API_BASE}/loans/${id}/status`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    getCustomerLoans: async (customerId: number) => {
      const res = await fetch(`${API_BASE}/loans/customer/${customerId}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    getEMISchedule: async (id: number) => {
      const res = await fetch(`${API_BASE}/loans/${id}/emi-schedule`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    calculateEMI: async (data: any) => {
      const res = await fetch(`${API_BASE}/loans/calculate-emi`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    stats: async () => {
      const res = await fetch(`${API_BASE}/loans/stats`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
  },
  employees: {
    list: async (params?: { page?: number; limit?: number; search?: string; role?: string; branch?: string }) => {
      const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));
      const query = new URLSearchParams(cleanParams).toString();
      const res = await fetch(`${API_BASE}/employees?${query}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    get: async (id: number) => {
      const res = await fetch(`${API_BASE}/employees/${id}`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    create: async (data: any) => {
      const res = await fetch(`${API_BASE}/employees`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    update: async (id: number, data: any) => {
      const res = await fetch(`${API_BASE}/employees/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    delete: async (id: number) => {
      const res = await fetch(`${API_BASE}/employees/${id}`, { method: 'DELETE', headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    stats: async () => {
      const res = await fetch(`${API_BASE}/employees/stats`, { headers: getHeaders() });
      if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
    },
    branches: {
      list: async (params?: { page?: number; limit?: number; search?: string }) => {
        const cleanParams = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== ''));
      const query = new URLSearchParams(cleanParams).toString();
        const res = await fetch(`${API_BASE}/employees/branches?${query}`, { headers: getHeaders() });
        if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
      },
      get: async (id: number) => {
        const res = await fetch(`${API_BASE}/employees/branches/${id}`, { headers: getHeaders() });
        if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
      },
      create: async (data: any) => {
        const res = await fetch(`${API_BASE}/employees/branches`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(data),
        });
        if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
      },
      update: async (id: number, data: any) => {
        const res = await fetch(`${API_BASE}/employees/branches/${id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(data),
        });
        if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
      },
      delete: async (id: number) => {
        const res = await fetch(`${API_BASE}/employees/branches/${id}`, { method: 'DELETE', headers: getHeaders() });
        if (!res.ok) { let err = { message: 'API Error' }; try { err = await res.clone().json(); } catch(e) {} throw new Error(err.message || HTTP ); } return res.json();
      },
    },
  },
};