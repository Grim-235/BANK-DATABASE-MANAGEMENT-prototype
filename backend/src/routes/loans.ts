import { Router } from 'express';
import * as loanController from '../controllers/loanController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', loanController.createLoan);
router.get('/', loanController.getLoans);
router.get('/stats', loanController.getLoanStats);
router.get('/customer/:customerId', loanController.getCustomerLoans);
router.get('/:id', loanController.getLoanById);
router.get('/:id/emi-schedule', loanController.getEMISchedule);
router.put('/:id/status', loanController.updateLoanStatus);
router.post('/calculate-emi', loanController.calculateLoanEMI);

export default router;