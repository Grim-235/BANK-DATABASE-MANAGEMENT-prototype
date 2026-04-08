import { Request, Response } from 'express';
import { query } from '../config/database';
import bcrypt from 'bcryptjs';

interface AuthRequest extends Request {
  user?: { user_id: number; username: string; role: string; employee_id?: number; };
}

export const createEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { first_name, last_name, email, phone, role, branch_id, salary, joining_date, username, password } = req.body;

    const existingUser = await query('SELECT user_id FROM users WHERE username = $1', [username]);
    if (existingUser.rows.length > 0) {
      res.status(400).json({ message: 'Username already exists' });
      return;
    }

    const employeeCode = `EMP${Date.now().toString().slice(-6)}`;
    const result = await query(
      `INSERT INTO employees (employee_code, first_name, last_name, email, phone, role, branch_id, salary, joining_date, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active') RETURNING *`,
      [employeeCode, first_name, last_name, email, phone, role, branch_id || null, salary, joining_date]
    );

    const employeeId = result.rows[0].employee_id;
    const passwordHash = await bcrypt.hash(password || 'password123', 10);
    await query(
      `INSERT INTO users (employee_id, username, password_hash, role, is_active) VALUES ($1, $2, $3, $4, $5)`,
      [employeeId, username, passwordHash, role, true]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const roleFilter = req.query.role as string;

    let where = '1=1';
    const params: any[] = [];
    if (search) {
      where += ` AND (e.first_name ILIKE $${params.length + 1} OR e.last_name ILIKE $${params.length + 1} OR e.employee_code ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }
    if (roleFilter) { where += ` AND e.role = $${params.length + 1}`; params.push(roleFilter); }

    const countResult = await query(`SELECT COUNT(*) FROM employees e WHERE ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, (page - 1) * limit);
    const result = await query(`
      SELECT e.*, b.branch_name FROM employees e
      LEFT JOIN branches b ON e.branch_id = b.branch_id
      WHERE ${where} ORDER BY e.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}
    `, params);

    res.json({
      employees: result.rows.map((row: any) => ({ ...row, branch: row.branch_id ? { branch_id: row.branch_id, branch_name: row.branch_name } : null })),
      total, page, totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createBranch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { branch_name, address, city, state, contact_number, manager_name } = req.body;

    const stateCode = getStateCode(state);
    const ifscCode = `BANK${stateCode}${city.substring(0, 4).toUpperCase()}000`;

    const result = await query(
      `INSERT INTO branches (branch_name, address, city, state, ifsc_code, contact_number, manager_name) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [branch_name, address, city, state, ifscCode, contact_number, manager_name]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create branch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStateCode = (state: string): string => {
  const codes: Record<string, string> = { maharashtra: 'MAH', delhi: 'DEL', karnataka: 'KAR', tamil_nadu: 'TAM', gujarat: 'GUJ' };
  return codes[state?.toLowerCase()] || 'GEN';
};

export const getBranches = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT * FROM branches ORDER BY branch_name');
    res.json({ branches: result.rows, total: result.rows.length });
  } catch (error) {
    console.error('Get branches error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getBranchById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM branches WHERE branch_id = $1', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Branch not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get branch by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateBranch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { branch_name, address, city, state, contact_number, manager_name } = req.body;
    const result = await query(
      `UPDATE branches SET branch_name = COALESCE($1, branch_name), address = COALESCE($2, address), 
       city = COALESCE($3, city), state = COALESCE($4, state), contact_number = COALESCE($5, contact_number),
       manager_name = COALESCE($6, manager_name), updated_at = NOW() WHERE branch_id = $7 RETURNING *`,
      [branch_name, address, city, state, contact_number, manager_name, id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Branch not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update branch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteBranch = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM branches WHERE branch_id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Branch not found' });
      return;
    }
    res.json({ message: 'Branch deleted successfully' });
  } catch (error) {
    console.error('Delete branch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEmployeeStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const total = await query("SELECT COUNT(*) as count FROM employees WHERE status = 'active'");
    const byRole = await query("SELECT role, COUNT(*) as count FROM employees WHERE status = 'active' GROUP BY role");
    res.json({ total: parseInt(total.rows[0].count), by_role: byRole.rows });
  } catch (error) {
    console.error('Get employee stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEmployeeById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query('SELECT e.*, b.branch_name FROM employees e LEFT JOIN branches b ON e.branch_id = b.branch_id WHERE e.employee_id = $1', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }
    const user = await query('SELECT username FROM users WHERE employee_id = $1', [id]);
    res.json({ employee: result.rows[0], username: user.rows[0]?.username });
  } catch (error) {
    console.error('Get employee by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, phone, role, branch_id, salary, status } = req.body;
    const result = await query(
      `UPDATE employees SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
       email = COALESCE($3, email), phone = COALESCE($4, phone), role = COALESCE($5, role),
       branch_id = COALESCE($6, branch_id), salary = COALESCE($7, salary), status = COALESCE($8, status), updated_at = NOW()
       WHERE employee_id = $9 RETURNING *`,
      [first_name, last_name, email, phone, role, branch_id, salary, status, id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await query("UPDATE employees SET status = 'resigned', updated_at = NOW() WHERE employee_id = $1", [id]);
    await query('UPDATE users SET is_active = false WHERE employee_id = $1', [id]);
    res.json({ message: 'Employee marked as resigned' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};