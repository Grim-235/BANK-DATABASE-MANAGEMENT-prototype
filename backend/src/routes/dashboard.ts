import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/stats', dashboardController.getDashboardStats);
router.get('/monthly-transactions', dashboardController.getMonthlyTransactionVolume);
router.get('/account-distribution', dashboardController.getAccountTypeDistribution);
router.get('/branch-deposits', dashboardController.getBranchWiseDeposits);
router.get('/recent-transactions', dashboardController.getRecentTransactions);

export default router;