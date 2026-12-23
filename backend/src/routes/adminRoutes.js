import { Router } from 'express';
import {
  getAdminAnalytics,
  listAdminVeterans,
  verifyVeteranProfile,
  verifyDocumentByAdmin,
  listAdminEmployers,
  approveEmployer,
  createAdminTraining,
  deleteAdminTraining,
  listAdminJobs,
  createAdminJob,
  deleteAdminJob,
  listAdminUsers,
  updateUserStatus,
  listAdminLogs,
} from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  verifyVeteranSchema,
  approveEmployerSchema,
  adminTrainingSchema,
  adminExternalJobSchema,
} from '../utils/validators.js';

const router = Router();

router.use(protect, requireRole('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/veterans', listAdminVeterans);
router.patch('/veterans/:id/verify', validateBody(verifyVeteranSchema), verifyVeteranProfile);
router.patch('/documents/:id/verify', validateBody(verifyVeteranSchema), verifyDocumentByAdmin);
router.get('/employers', listAdminEmployers);
router.patch('/employers/:id/approve', validateBody(approveEmployerSchema), approveEmployer);
router.post('/trainings', validateBody(adminTrainingSchema), createAdminTraining);
router.delete('/trainings/:id', deleteAdminTraining);
router.get('/jobs', listAdminJobs);
router.post('/jobs', validateBody(adminExternalJobSchema), createAdminJob);
router.delete('/jobs/:id', deleteAdminJob);
router.get('/users', listAdminUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/logs', listAdminLogs);

export default router;
