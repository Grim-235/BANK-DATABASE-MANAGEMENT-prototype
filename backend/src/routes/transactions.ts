import { Router } from 'express';
import * as transactionController from '../controllers/transactionController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/deposit', transactionController.deposit);
router.post('/withdraw', transactionController.withdraw);
router.post('/transfer', transactionController.transfer);
router.get('/', transactionController.getTransactions);
router.get('/daily-summary', transactionController.getDailySummary);
router.get('/:id', transactionController.getTransactionById);

export default router;