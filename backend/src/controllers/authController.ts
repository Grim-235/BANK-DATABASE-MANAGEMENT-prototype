import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from '../config/database';

interface AuthRequest extends Request {
  user?: {
    user_id: number;
    username: string;
    role: string;
    employee_id?: number;
  };
}

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, role = 'admin' } = req.body;

    if (!username || !password) {
      res.status(400).json({ message: 'Username and password are required' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const result = await query(
      'INSERT INTO users (username, password_hash, role, is_active) VALUES ($1, $2, $3, true) RETURNING user_id, username, role',
      [username, password_hash, role]
    );

    const user = result.rows[0];

    const secret = process.env.JWT_SECRET || 'default_secret';
    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, role: user.role },
      secret,
      { expiresIn: '1h' }
    );

    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'default_refresh';
    const refreshToken = jwt.sign({ user_id: user.user_id }, refreshSecret, { expiresIn: '7d' });

    res.json({
      token,
      refreshToken,
      user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role,
        employee: null
      }
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    if (error.code === '23505') {
       res.status(400).json({ message: 'Username already exists' });
       return;
    }
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ message: 'Username and password are required' });
      return;
    }

    const result = await query('SELECT * FROM users WHERE username = $1 AND is_active = true', [username]);
    const user = result.rows[0];

    if (!user) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const secret = process.env.JWT_SECRET || 'default_secret';
    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, role: user.role, employee_id: user.employee_id },
      secret,
      { expiresIn: '1h' }
    );

    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'default_refresh';
    const refreshToken = jwt.sign({ user_id: user.user_id }, refreshSecret, { expiresIn: '7d' });

    await query('UPDATE users SET last_login = NOW() WHERE user_id = $1', [user.user_id]);

    let employee = null;
    if (user.employee_id) {
      const empResult = await query(
        'SELECT employee_id, employee_code, first_name, last_name, email, role, branch_id FROM employees WHERE employee_id = $1',
        [user.employee_id]
      );
      employee = empResult.rows[0];
    }

    res.json({
      token,
      refreshToken,
      user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role,
        employee
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ message: 'Refresh token is required' });
      return;
    }

    const secret = process.env.JWT_REFRESH_SECRET || 'default_refresh';
    const decoded = jwt.verify(refreshToken, secret) as { user_id: number };

    const result = await query('SELECT * FROM users WHERE user_id = $1 AND is_active = true', [decoded.user_id]);
    const user = result.rows[0];

    if (!user) {
      res.status(401).json({ message: 'Invalid refresh token' });
      return;
    }

    const tokenSecret = process.env.JWT_SECRET || 'default_secret';
    const newToken = jwt.sign(
      { user_id: user.user_id, username: user.username, role: user.role, employee_id: user.employee_id },
      tokenSecret,
      { expiresIn: '1h' }
    );

    res.json({ token: newToken });
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};

export const getCurrentUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    const result = await query('SELECT user_id, username, role, employee_id FROM users WHERE user_id = $1', [req.user.user_id]);
    const user = result.rows[0];

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    let employee = null;
    if (user.employee_id) {
      const empResult = await query(
        'SELECT employee_id, employee_code, first_name, last_name, email, role, branch_id FROM employees WHERE employee_id = $1',
        [user.employee_id]
      );
      employee = empResult.rows[0];
    }

    res.json({ user_id: user.user_id, username: user.username, role: user.role, employee });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  res.json({ message: 'Logged out successfully' });
};