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

export const createCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { first_name, last_name, email, phone, address, city, state, pincode, pan_card, aadhar_number, date_of_birth, status } = req.body;

    const existing = await query(
      'SELECT customer_id FROM customers WHERE email = $1 OR pan_card = $2 OR aadhar_number = $3',
      [email, pan_card, aadhar_number]
    );
    if (existing.rows.length > 0) {
      res.status(400).json({ message: 'Customer with this email, PAN, or Aadhar already exists' });
      return;
    }

    const result = await query(
      `INSERT INTO customers (first_name, last_name, email, phone, address, city, state, pincode, pan_card, aadhar_number, date_of_birth, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [first_name, last_name, email, phone, address, city, state, pincode, pan_card, aadhar_number, date_of_birth, status || 'active']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCustomers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const statusFilter = req.query.status as string;

    let where = "1=1";
    const params: any[] = [];

    if (search) {
      where += ` AND (first_name ILIKE $${params.length + 1} OR last_name ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1} OR phone ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }
    if (statusFilter) {
      where += ` AND status = $${params.length + 1}`;
      params.push(statusFilter);
    }

    const countResult = await query(`SELECT COUNT(*) FROM customers WHERE ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, (page - 1) * limit);
    const result = await query(
      `SELECT c.*, 
        COALESCE(json_agg(json_build_object('account_id', a.account_id, 'account_number', a.account_number, 'account_type', a.account_type, 'balance', a.balance)) FILTER (WHERE a.account_id IS NOT NULL), '[]') as accounts
       FROM customers c
       LEFT JOIN accounts a ON c.customer_id = a.customer_id AND a.status = 'active'
       WHERE ${where}
       GROUP BY c.customer_id
       ORDER BY c.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      customers: result.rows,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCustomerById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await query(`
      SELECT c.*, 
        json_agg(json_build_object('account_id', a.account_id, 'account_number', a.account_number, 'account_type', a.account_type, 'balance', a.balance, 'branch_name', b.branch_name, 'ifsc_code', b.ifsc_code)) as accounts
      FROM customers c
      LEFT JOIN accounts a ON c.customer_id = a.customer_id
      LEFT JOIN branches b ON a.branch_id = b.branch_id
      WHERE c.customer_id = $1
      GROUP BY c.customer_id
    `, [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Customer not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get customer by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, phone, address, city, state, pincode, status } = req.body;

    const result = await query(
      `UPDATE customers SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name), 
       email = COALESCE($3, email), phone = COALESCE($4, phone), address = COALESCE($5, address),
       city = COALESCE($6, city), state = COALESCE($7, state), pincode = COALESCE($8, pincode),
       status = COALESCE($9, status), updated_at = NOW()
       WHERE customer_id = $10 RETURNING *`,
      [first_name, last_name, email, phone, address, city, state, pincode, status, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Customer not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await query(
      "UPDATE customers SET status = 'inactive', updated_at = NOW() WHERE customer_id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Customer not found' });
      return;
    }

    res.json({ message: 'Customer deactivated successfully' });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const exportCustomers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(
      'SELECT customer_id, first_name, last_name, email, phone, city, state, status, created_at FROM customers ORDER BY created_at DESC'
    );

    const csv = [
      ['Customer ID', 'First Name', 'Last Name', 'Email', 'Phone', 'City', 'State', 'Status', 'Created At'].join(','),
      ...result.rows.map((c: any) => [
        c.customer_id, c.first_name, c.last_name, c.email, c.phone, c.city, c.state, c.status, new Date(c.created_at).toISOString()
      ].join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=customers.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export customers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};