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

const generateAccountNumber = (): string => {
  const prefix = '22';
  const random = Math.floor(Math.random() * 1000000000).toString().padStart(8, '0');
  return prefix + random;
};

export const createAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customer_id, branch_id, account_type, initial_deposit, nominee_name, nominee_relationship, tenure_months } = req.body;

    const customer = await query('SELECT customer_id FROM customers WHERE customer_id = $1', [customer_id]);
    if (customer.rows.length === 0) {
      res.status(404).json({ message: 'Customer not found' });
      return;
    }

    const accountNumber = generateAccountNumber();
    let maturityDate = null;
    let interestRate = 4.0;

    if (account_type === 'fixed_deposit' || account_type === 'recurring_deposit') {
      if (tenure_months) {
        const md = new Date();
        md.setMonth(md.getMonth() + parseInt(tenure_months));
        maturityDate = md.toISOString().split('T')[0];
        interestRate = parseInt(tenure_months) >= 12 ? 6.5 : parseInt(tenure_months) >= 6 ? 5.5 : 4.5;
      }
    }

    const result = await query(
      `INSERT INTO accounts (account_number, customer_id, branch_id, account_type, balance, interest_rate, opening_date, maturity_date, status, nominee_name, nominee_relationship) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [accountNumber, customer_id, branch_id, account_type, initial_deposit || 0, interestRate, new Date().toISOString().split('T')[0], maturityDate, 'active', nominee_name, nominee_relationship]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create account error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAccounts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const typeFilter = req.query.type as string;
    const statusFilter = req.query.status as string;

    let where = '1=1';
    const params: any[] = [];

    if (search) {
      where += ` AND a.account_number ILIKE $${params.length + 1}`;
      params.push(`%${search}%`);
    }
    if (typeFilter) {
      where += ` AND a.account_type = $${params.length + 1}`;
      params.push(typeFilter);
    }
    if (statusFilter) {
      where += ` AND a.status = $${params.length + 1}`;
      params.push(statusFilter);
    }

    const countResult = await query(`SELECT COUNT(*) FROM accounts a WHERE ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, (page - 1) * limit);
    const result = await query(`
      SELECT a.*, c.first_name, c.last_name, c.email, c.phone, b.branch_name, b.ifsc_code
      FROM accounts a
      JOIN customers c ON a.customer_id = c.customer_id
      JOIN branches b ON a.branch_id = b.branch_id
      WHERE ${where}
      ORDER BY a.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `, params);

    res.json({
      accounts: result.rows.map((row: any) => ({
        ...row,
        customer: { customer_id: row.customer_id, first_name: row.first_name, last_name: row.last_name, email: row.email, phone: row.phone },
        branch: { branch_id: row.branch_id, branch_name: row.branch_name, ifsc_code: row.ifsc_code }
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAccountById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query(`
      SELECT a.*, c.*, b.branch_name, b.ifsc_code
      FROM accounts a
      JOIN customers c ON a.customer_id = c.customer_id
      JOIN branches b ON a.branch_id = b.branch_id
      WHERE a.account_id = $1
    `, [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get account by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAccountStatement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const days = parseInt(req.query.days as string) || 30;

    const accountResult = await query('SELECT * FROM accounts WHERE account_id = $1', [id]);
    if (accountResult.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const transactionsResult = await query(`
      SELECT * FROM transactions 
      WHERE (account_id = $1 OR related_account_id = $1) AND transaction_date >= $2
      ORDER BY transaction_date DESC
    `, [id, startDate.toISOString()]);

    res.json({
      account: accountResult.rows[0],
      transactions: transactionsResult.rows,
      period: { start: startDate, end: new Date() }
    });
  } catch (error) {
    console.error('Get account statement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const calculateFDInterest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, tenure_months, rate } = req.body;

    if (!amount || !tenure_months) {
      res.status(400).json({ message: 'Amount and tenure are required' });
      return;
    }

    const r = rate || 6.5;
    const interest = (amount * r * tenure_months) / 1200;
    const totalAmount = amount + interest;

    res.json({
      principal: amount,
      interest_rate: r,
      tenure_months,
      interest_earned: interest,
      total_amount: totalAmount
    });
  } catch (error) {
    console.error('Calculate FD interest error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, nominee_name, nominee_relationship } = req.body;

    const result = await query(
      `UPDATE accounts SET status = COALESCE($1, status), nominee_name = COALESCE($2, nominee_name), 
       nominee_relationship = COALESCE($3, nominee_relationship), updated_at = NOW() WHERE account_id = $4 RETURNING *`,
      [status, nominee_name, nominee_relationship, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update account error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const closeAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await query(
      "UPDATE accounts SET status = 'closed', balance = 0, updated_at = NOW() WHERE account_id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }

    res.json({ message: 'Account closed successfully' });
  } catch (error) {
    console.error('Close account error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMiniStatement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const accountResult = await query('SELECT * FROM accounts WHERE account_id = $1', [id]);
    if (accountResult.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }

    const transactionsResult = await query(
      `SELECT * FROM transactions WHERE account_id = $1 OR related_account_id = $1 ORDER BY transaction_date DESC LIMIT 10`,
      [id]
    );

    res.json({
      account: accountResult.rows[0],
      transactions: transactionsResult.rows
    });
  } catch (error) {
    console.error('Get mini statement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};