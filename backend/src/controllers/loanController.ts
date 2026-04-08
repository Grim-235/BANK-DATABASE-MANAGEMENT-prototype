import { Request, Response } from 'express';
import { query } from '../config/database';

interface AuthRequest extends Request {
  user?: {
    user_id: number;
    username: string;
    role: string;
    employee_id?: number;
  };
}

const calculateEMI = (principal: number, annualRate: number, tenureMonths: number): number => {
  const monthlyRate = annualRate / 12 / 100;
  const emi = principal * monthlyRate * (Math.pow(1 + monthlyRate, tenureMonths)) / (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi * 100) / 100;
};

const getDefaultInterestRate = (loanType: string): number => {
  const rates: Record<string, number> = { personal: 12, home: 8.5, vehicle: 10, education: 9, gold: 10.5 };
  return rates[loanType] || 12;
};

export const createLoan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customer_id, account_id, loan_type, principal_amount, interest_rate, tenure_months, purpose, collateral_details } = req.body;

    const customer = await query('SELECT customer_id FROM customers WHERE customer_id = $1', [customer_id]);
    if (customer.rows.length === 0) {
      res.status(404).json({ message: 'Customer not found' });
      return;
    }

    const rate = interest_rate || getDefaultInterestRate(loan_type);
    const emiAmount = calculateEMI(principal_amount, rate, tenure_months);
    const totalPayable = emiAmount * tenure_months;

    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + tenure_months);

    const result = await query(
      `INSERT INTO loans (customer_id, account_id, loan_type, principal_amount, interest_rate, tenure_months, emi_amount, total_payable, total_paid, start_date, end_date, status, purpose, collateral_details) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'applied', $12, $13) RETURNING *`,
      [customer_id, account_id || null, loan_type, principal_amount, rate, tenure_months, emiAmount, totalPayable, 0, startDate, endDate.toISOString().split('T')[0], purpose, collateral_details]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create loan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLoans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const statusFilter = req.query.status as string;
    const typeFilter = req.query.type as string;

    let where = '1=1';
    const params: any[] = [];

    if (statusFilter) { where += ` AND l.status = $${params.length + 1}`; params.push(statusFilter); }
    if (typeFilter) { where += ` AND l.loan_type = $${params.length + 1}`; params.push(typeFilter); }

    const countResult = await query(`SELECT COUNT(*) FROM loans l WHERE ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, (page - 1) * limit);
    const result = await query(`
      SELECT l.*, c.first_name, c.last_name, c.email, c.phone, a.account_number
      FROM loans l
      JOIN customers c ON l.customer_id = c.customer_id
      LEFT JOIN accounts a ON l.account_id = a.account_id
      WHERE ${where}
      ORDER BY l.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `, params);

    res.json({
      loans: result.rows.map((row: any) => ({
        ...row,
        customer: { customer_id: row.customer_id, first_name: row.first_name, last_name: row.last_name, email: row.email, phone: row.phone },
        account: row.account_id ? { account_id: row.account_id, account_number: row.account_number } : null
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateLoanStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await query('UPDATE loans SET status = $1, updated_at = NOW() WHERE loan_id = $2 RETURNING *', [status, id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    res.json({ message: `Loan status updated to ${status}`, loan: result.rows[0] });
  } catch (error) {
    console.error('Update loan status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const calculateLoanEMI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { principal_amount, interest_rate, tenure_months, loan_type } = req.body;

    if (!principal_amount || !tenure_months) {
      res.status(400).json({ message: 'Principal amount and tenure are required' });
      return;
    }

    const rate = interest_rate || getDefaultInterestRate(loan_type);
    const emi = calculateEMI(principal_amount, rate, tenure_months);
    const totalPayable = emi * tenure_months;

    res.json({
      principal_amount, interest_rate: rate, tenure_months,
      emi_amount: emi, total_payable: totalPayable, total_interest: totalPayable - principal_amount
    });
  } catch (error) {
    console.error('Calculate EMI error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEMISchedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const loanResult = await query('SELECT * FROM loans WHERE loan_id = $1', [id]);

    if (loanResult.rows.length === 0) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    const loan = loanResult.rows[0];
    const schedule = [];
    let remainingPrincipal = parseFloat(loan.principal_amount);
    const monthlyRate = loan.interest_rate / 12 / 100;
    let currentDate = new Date(loan.start_date);

    for (let i = 1; i <= loan.tenure_months; i++) {
      const interest = remainingPrincipal * monthlyRate;
      const principal = loan.emi_amount - interest;
      remainingPrincipal -= principal;

      schedule.push({
        emi_number: i, due_date: new Date(currentDate), emi_amount: loan.emi_amount,
        principal_component: Math.round(principal * 100) / 100,
        interest_component: Math.round(interest * 100) / 100,
        outstanding_balance: Math.round(Math.max(0, remainingPrincipal) * 100) / 100
      });
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    res.json({ loan, schedule });
  } catch (error) {
    console.error('Get EMI schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLoanStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const totalLoans = await query('SELECT COUNT(*) as count FROM loans');
    const activeLoans = await query("SELECT COUNT(*) as count FROM loans WHERE status IN ('approved', 'disbursed')");
    const totalDisbursed = await query("SELECT COALESCE(SUM(principal_amount), 0) as total FROM loans WHERE status = 'disbursed'");
    const totalOutstanding = await query("SELECT COALESCE(SUM(total_payable - total_paid), 0) as total FROM loans WHERE status IN ('approved', 'disbursed')");

    res.json({
      total_loans: parseInt(totalLoans.rows[0].count),
      active_loans: parseInt(activeLoans.rows[0].count),
      total_disbursed: parseFloat(totalDisbursed.rows[0].total),
      total_outstanding: parseFloat(totalOutstanding.rows[0].total)
    });
  } catch (error) {
    console.error('Get loan stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLoanById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query(`
      SELECT l.*, c.first_name, c.last_name, c.email, c.phone, a.account_number
      FROM loans l
      JOIN customers c ON l.customer_id = c.customer_id
      LEFT JOIN accounts a ON l.account_id = a.account_id
      WHERE l.loan_id = $1
    `, [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get loan by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCustomerLoans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId } = req.params;
    const result = await query(`
      SELECT l.*, a.account_number
      FROM loans l
      LEFT JOIN accounts a ON l.account_id = a.account_id
      WHERE l.customer_id = $1
      ORDER BY l.created_at DESC
    `, [customerId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get customer loans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};