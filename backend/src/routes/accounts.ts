import { Router } from 'express';
import * as accountController from '../controllers/accountController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', accountController.createAccount);
router.get('/', accountController.getAccounts);
router.get('/:id', accountController.getAccountById);
router.put('/:id', accountController.updateAccount);
router.delete('/:id', accountController.closeAccount);
router.get('/:id/statement', accountController.getAccountStatement);
router.get('/:id/mini-statement', accountController.getMiniStatement);
router.post('/calculate-fd-interest', accountController.calculateFDInterest);

export default router;