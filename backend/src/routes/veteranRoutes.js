import { Router } from 'express';
import {
  getVeteranDashboard,
  updateVeteranProfile,
  addSkillMappingToProfile,
  enrolTrainingProgram,
  applyToPlatformJob,
  markNotificationsRead,
} from '../controllers/veteranController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  veteranProfileUpdateSchema,
  addMappingToProfileSchema,
  enrolmentSchema,
  applicationCreateSchema,
} from '../utils/validators.js';

const router = Router();

router.use(protect, requireRole('veteran'));

router.get('/dashboard', getVeteranDashboard);
router.put('/profile', validateBody(veteranProfileUpdateSchema), updateVeteranProfile);
router.post('/skills/add', validateBody(addMappingToProfileSchema), addSkillMappingToProfile);
router.post('/trainings/:id/enrol', validateBody(enrolmentSchema), enrolTrainingProgram);
router.post('/jobs/:id/apply', validateBody(applicationCreateSchema), applyToPlatformJob);
router.patch('/notifications/read', markNotificationsRead);

export default router;
