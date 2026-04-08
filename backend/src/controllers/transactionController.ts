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

const generateReferenceNumber = (): string => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `TXN${timestamp}${random}`;
};

export const deposit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { account_id, amount, description } = req.body;

    if (!account_id || !amount || amount <= 0) {
      res.status(400).json({ message: 'Valid account ID and amount are required' });
      return;
    }

    const account = await query('SELECT * FROM accounts WHERE account_id = $1', [account_id]);
    if (account.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    if (account.rows[0].status !== 'active') {
      res.status(400).json({ message: 'Account is not active' });
      return;
    }

    const newBalance = parseFloat(account.rows[0].balance) + parseFloat(amount);
    await query('UPDATE accounts SET balance = $1, updated_at = NOW() WHERE account_id = $2', [newBalance, account_id]);

    const result = await query(
      `INSERT INTO transactions (account_id, transaction_type, amount, balance_after, description, transaction_date, status, reference_number) 
       VALUES ($1, 'deposit', $2, $3, $4, NOW(), 'completed', $5) RETURNING *`,
      [account_id, amount, newBalance, description, generateReferenceNumber()]
    );

    res.status(201).json({
      transaction: result.rows[0],
      new_balance: newBalance,
      message: 'Deposit successful'
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const withdraw = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { account_id, amount, description } = req.body;

    if (!account_id || !amount || amount <= 0) {
      res.status(400).json({ message: 'Valid account ID and amount are required' });
      return;
    }

    const account = await query('SELECT * FROM accounts WHERE account_id = $1', [account_id]);
    if (account.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    if (account.rows[0].status !== 'active') {
      res.status(400).json({ message: 'Account is not active' });
      return;
    }

    const currentBalance = parseFloat(account.rows[0].balance);
    if (currentBalance < amount) {
      res.status(400).json({ message: 'Insufficient balance' });
      return;
    }

    const newBalance = currentBalance - parseFloat(amount);
    await query('UPDATE accounts SET balance = $1, updated_at = NOW() WHERE account_id = $2', [newBalance, account_id]);

    const result = await query(
      `INSERT INTO transactions (account_id, transaction_type, amount, balance_after, description, transaction_date, status, reference_number) 
       VALUES ($1, 'withdrawal', $2, $3, $4, NOW(), 'completed', $5) RETURNING *`,
      [account_id, amount, newBalance, description, generateReferenceNumber()]
    );

    res.status(201).json({
      transaction: result.rows[0],
      new_balance: newBalance,
      message: 'Withdrawal successful'
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const transfer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { from_account_id, to_account_id, amount, description } = req.body;

    if (!from_account_id || !to_account_id || !amount || amount <= 0) {
      res.status(400).json({ message: 'Valid account IDs and amount are required' });
      return;
    }
    if (from_account_id === to_account_id) {
      res.status(400).json({ message: 'Cannot transfer to the same account' });
      return;
    }

    const fromAccount = await query('SELECT * FROM accounts WHERE account_id = $1', [from_account_id]);
    const toAccount = await query('SELECT * FROM accounts WHERE account_id = $1', [to_account_id]);

    if (fromAccount.rows.length === 0 || toAccount.rows.length === 0) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    if (fromAccount.rows[0].status !== 'active' || toAccount.rows[0].status !== 'active') {
      res.status(400).json({ message: 'Accounts are not active' });
      return;
    }

    const currentBalance = parseFloat(fromAccount.rows[0].balance);
    if (currentBalance < amount) {
      res.status(400).json({ message: 'Insufficient balance' });
      return;
    }

    const fromNewBalance = currentBalance - parseFloat(amount);
    const toNewBalance = parseFloat(toAccount.rows[0].balance) + parseFloat(amount);

    await query('UPDATE accounts SET balance = $1, updated_at = NOW() WHERE account_id = $2', [fromNewBalance, from_account_id]);
    await query('UPDATE accounts SET balance = $1, updated_at = NOW() WHERE account_id = $2', [toNewBalance, to_account_id]);

    const referenceNumber = generateReferenceNumber();

    await query(
      `INSERT INTO transactions (account_id, transaction_type, amount, balance_after, description, related_account_id, transaction_date, status, reference_number) 
       VALUES ($1, 'transfer', $2, $3, $4, $5, NOW(), 'completed', $6)`,
      [from_account_id, amount, fromNewBalance, description, to_account_id, referenceNumber]
    );

    await query(
      `INSERT INTO transactions (account_id, transaction_type, amount, balance_after, description, related_account_id, transaction_date, status, reference_number) 
       VALUES ($1, 'transfer', $2, $3, $4, $5, NOW(), 'completed', $6)`,
      [to_account_id, amount, toNewBalance, description, from_account_id, generateReferenceNumber()]
    );

    res.json({
      message: 'Transfer successful',
      reference_number: referenceNumber,
      from_new_balance: fromNewBalance,
      to_new_balance: toNewBalance
    });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const accountId = req.query.account_id as string;
    const typeFilter = req.query.type as string;

    let where = '1=1';
    const params: any[] = [];

    if (accountId) {
      where += ` AND (t.account_id = $${params.length + 1} OR t.related_account_id = $${params.length + 1})`;
      params.push(accountId);
    }
    if (typeFilter) {
      where += ` AND t.transaction_type = $${params.length + 1}`;
      params.push(typeFilter);
    }

    const countResult = await query(`SELECT COUNT(*) FROM transactions t WHERE ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, (page - 1) * limit);
    const result = await query(`
      SELECT t.*, a.account_number, ra.account_number as related_account_number,
             c.first_name || ' ' || c.last_name as customer_name
      FROM transactions t
      JOIN accounts a ON t.account_id = a.account_id
      LEFT JOIN accounts ra ON t.related_account_id = ra.account_id
      LEFT JOIN customers c ON a.customer_id = c.customer_id
      WHERE ${where}
      ORDER BY t.transaction_date DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `, params);

    res.json({
      transactions: result.rows.map((row: any) => ({
        ...row,
        account: { account_id: row.account_id, account_number: row.account_number },
        relatedAccount: row.related_account_id ? { account_number: row.related_account_number } : null
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getDailySummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const deposits = await query(
      "SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM transactions WHERE transaction_type = 'deposit' AND DATE(transaction_date) = $1 AND status = 'completed'",
      [today]
    );

    const withdrawals = await query(
      "SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM transactions WHERE transaction_type = 'withdrawal' AND DATE(transaction_date) = $1 AND status = 'completed'",
      [today]
    );

    res.json({
      date: today,
      total_deposits: parseFloat(deposits.rows[0].total),
      total_withdrawals: parseFloat(withdrawals.rows[0].total),
      net_flow: parseFloat(deposits.rows[0].total) - parseFloat(withdrawals.rows[0].total),
      deposit_count: parseInt(deposits.rows[0].count),
      withdrawal_count: parseInt(withdrawals.rows[0].count)
    });
  } catch (error) {
    console.error('Get daily summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTransactionById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM transactions WHERE transaction_id = $1', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Transaction not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get transaction by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};