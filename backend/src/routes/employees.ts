import { Router } from 'express';
import * as employeeController from '../controllers/employeeController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/branches', employeeController.getBranches);
router.post('/branches', employeeController.createBranch);
router.get('/branches/:id', employeeController.getBranchById);
router.put('/branches/:id', employeeController.updateBranch);
router.delete('/branches/:id', employeeController.deleteBranch);

router.post('/', employeeController.createEmployee);
router.get('/', employeeController.getEmployees);
router.get('/stats', employeeController.getEmployeeStats);
router.get('/:id', employeeController.getEmployeeById);
router.put('/:id', employeeController.updateEmployee);
router.delete('/:id', employeeController.deleteEmployee);

export default router;