import { Router } from 'express';
import {
  getEmployerDashboard,
  updateEmployerProfile,
  createEmployerJob,
  updateEmployerJob,
  deleteEmployerJob,
  searchVerifiedVeterans,
  updateApplicationStatus,
} from '../controllers/employerController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  employerProfileSchema,
  jobCreateSchema,
  applicationStatusSchema,
} from '../utils/validators.js';

const router = Router();

router.use(protect, requireRole('employer'));

router.get('/dashboard', getEmployerDashboard);
router.put('/profile', validateBody(employerProfileSchema), updateEmployerProfile);
router.post('/jobs', validateBody(jobCreateSchema), createEmployerJob);
router.put('/jobs/:id', updateEmployerJob);
router.delete('/jobs/:id', deleteEmployerJob);
router.get('/veterans', searchVerifiedVeterans);
router.patch('/applications/:id/status', validateBody(applicationStatusSchema), updateApplicationStatus);

export default router;
