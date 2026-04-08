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

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const totalCustomers = await query("SELECT COUNT(*) as count FROM customers WHERE status = 'active'");
    const totalAccounts = await query("SELECT COUNT(*) as count FROM accounts WHERE status = 'active'");
    const balanceResult = await query("SELECT COALESCE(SUM(balance), 0) as total FROM accounts WHERE status = 'active'");

    const today = new Date().toISOString().split('T')[0];
    const todayTransactions = await query(
      "SELECT COUNT(*) as count FROM transactions WHERE DATE(transaction_date) = $1",
      [today]
    );

    const activeLoans = await query("SELECT COUNT(*) as count FROM loans WHERE status IN ('approved', 'disbursed')");
    const totalEmployees = await query("SELECT COUNT(*) as count FROM employees WHERE status = 'active'");

    res.json({
      totalCustomers: parseInt(totalCustomers.rows[0].count),
      totalAccounts: parseInt(totalAccounts.rows[0].count),
      totalBalance: parseFloat(balanceResult.rows[0].total),
      todayTransactions: parseInt(todayTransactions.rows[0].count),
      activeLoans: parseInt(activeLoans.rows[0].count),
      totalEmployees: parseInt(totalEmployees.rows[0].count)
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMonthlyTransactionVolume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const startDate = new Date(now.getFullYear(), now.getMonth() - i, 1).toISOString().split('T')[0];
      const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0).toISOString().split('T')[0];

      const deposits = await query(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE transaction_type = 'deposit' AND status = 'completed' AND DATE(transaction_date) BETWEEN $1 AND $2",
        [startDate, endDate]
      );

      const withdrawals = await query(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE transaction_type = 'withdrawal' AND status = 'completed' AND DATE(transaction_date) BETWEEN $1 AND $2",
        [startDate, endDate]
      );

      const monthName = new Date(now.getFullYear(), now.getMonth() - i).toLocaleString('default', { month: 'short' });
      months.push({
        month: monthName,
        deposits: parseFloat(deposits.rows[0].total),
        withdrawals: parseFloat(withdrawals.rows[0].total)
      });
    }

    res.json(months);
  } catch (error) {
    console.error('Get monthly transaction volume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAccountTypeDistribution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(
      "SELECT account_type, COUNT(*) as count FROM accounts WHERE status = 'active' GROUP BY account_type"
    );

    const typeMap: Record<string, string> = {
      savings: 'Savings',
      current: 'Current',
      fixed_deposit: 'Fixed Deposit',
      recurring_deposit: 'Recurring Deposit'
    };

    const data = result.rows.map((item: any) => ({
      name: typeMap[item.account_type] || item.account_type,
      value: parseInt(item.count)
    }));

    res.json(data);
  } catch (error) {
    console.error('Get account type distribution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getBranchWiseDeposits = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(`
      SELECT b.branch_name, COALESCE(SUM(a.balance), 0) as total_deposits
      FROM branches b
      LEFT JOIN accounts a ON b.branch_id = a.branch_id AND a.status = 'active'
      GROUP BY b.branch_id, b.branch_name
    `);

    const data = result.rows.map((item: any) => ({
      branch: item.branch_name,
      deposits: parseFloat(item.total_deposits)
    })).filter((b: any) => b.deposits > 0);

    res.json(data);
  } catch (error) {
    console.error('Get branch wise deposits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getRecentTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await query(`
      SELECT t.transaction_id, t.reference_number, t.transaction_type as type, t.amount, t.status, t.transaction_date as date,
             c.first_name || ' ' || c.last_name as customer_name, a.account_number
      FROM transactions t
      JOIN accounts a ON t.account_id = a.account_id
      JOIN customers c ON a.customer_id = c.customer_id
      ORDER BY t.transaction_date DESC
      LIMIT $1
    `, [limit]);

    const data = result.rows.map((item: any) => ({
      transaction_id: item.transaction_id,
      reference_number: item.reference_number,
      customer_name: item.customer_name,
      account_number: item.account_number,
      type: item.type,
      amount: parseFloat(item.amount),
      status: item.status,
      date: item.date
    }));

    res.json(data);
  } catch (error) {
    console.error('Get recent transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};