import { Router } from 'express';
import authRoutes from './auth';
import dashboardRoutes from './dashboard';
import customerRoutes from './customers';
import accountRoutes from './accounts';
import transactionRoutes from './transactions';
import loanRoutes from './loans';
import employeeRoutes from './employees';

const router = Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/customers', customerRoutes);
router.use('/accounts', accountRoutes);
router.use('/transactions', transactionRoutes);
router.use('/loans', loanRoutes);
router.use('/employees', employeeRoutes);

router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Bank Management API is running' });
});

export default router;