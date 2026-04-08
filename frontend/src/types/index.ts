export interface User {
  user_id: number;
  username: string;
  role: 'admin' | 'manager' | 'cashier' | 'customer';
  employee?: Employee | null;
}

export interface Employee {
  employee_id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: 'admin' | 'manager' | 'cashier';
  branch_id?: number;
  branch?: Branch;
  salary: number;
  joining_date: string;
  status: 'active' | 'inactive' | 'resigned';
}

export interface Branch {
  branch_id: number;
  branch_name: string;
  address: string;
  city: string;
  state: string;
  ifsc_code: string;
  contact_number: string;
  manager_name: string;
}

export interface Customer {
  customer_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  pan_card: string;
  aadhar_number: string;
  date_of_birth: string;
  photo_url?: string;
  signature_url?: string;
  status: 'active' | 'inactive' | 'blacklisted';
  accounts?: Account[];
  created_at?: string;
}

export interface Account {
  account_id: number;
  account_number: string;
  customer_id: number;
  branch_id: number;
  account_type: 'savings' | 'current' | 'fixed_deposit' | 'recurring_deposit';
  balance: number;
  interest_rate: number;
  opening_date: string;
  maturity_date?: string;
  status: 'active' | 'dormant' | 'closed';
  nominee_name?: string;
  nominee_relationship?: string;
  customer?: Customer;
  branch?: Branch;
}

export interface Transaction {
  transaction_id: number;
  account_id: number;
  transaction_type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  balance_after: number;
  description?: string;
  related_account_id?: number;
  relatedAccount?: Account;
  transaction_date: string;
  status: 'completed' | 'pending' | 'failed';
  reference_number: string;
  account?: Account;
}

export interface Loan {
  loan_id: number;
  customer_id: number;
  account_id?: number;
  loan_type: 'personal' | 'home' | 'vehicle' | 'education' | 'gold';
  principal_amount: number;
  interest_rate: number;
  tenure_months: number;
  emi_amount: number;
  total_payable: number;
  total_paid: number;
  start_date: string;
  end_date: string;
  status: 'applied' | 'under_review' | 'approved' | 'rejected' | 'disbursed' | 'closed';
  purpose: string;
  collateral_details?: string;
  customer?: Customer;
  account?: Account;
}

export interface DashboardStats {
  totalCustomers: number;
  totalAccounts: number;
  totalBalance: number;
  todayTransactions: number;
  activeLoans: number;
  totalEmployees: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}