import { Router } from 'express';
import {
  getPublicOverview,
  searchSkillMappings,
  listTrainingPrograms,
  listJobs,
  getJobById,
  listReferences,
} from '../controllers/publicController.js';

const router = Router();

router.get('/overview', getPublicOverview);
router.get('/skills', searchSkillMappings);
router.get('/trainings', listTrainingPrograms);
router.get('/jobs', listJobs);
router.get('/jobs/:id', getJobById);
router.get('/references', listReferences);

export default router;
