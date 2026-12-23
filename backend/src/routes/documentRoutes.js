import { Router } from 'express';
import {
  uploadEncryptedDocument,
  listMyDocuments,
  shareDocumentWithEmployer,
  downloadEncryptedDocument,
  deleteMyDocument,
} from '../controllers/documentController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { uploadDocumentMiddleware } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { shareDocSchema } from '../utils/validators.js';

const router = Router();

router.use(protect);

router.post('/', requireRole('veteran'), uploadDocumentMiddleware.single('file'), uploadEncryptedDocument);
router.get('/', requireRole('veteran'), listMyDocuments);
router.patch('/:id/share', requireRole('veteran'), validateBody(shareDocSchema), shareDocumentWithEmployer);
router.get('/:id/download', requireRole('veteran', 'employer', 'admin'), downloadEncryptedDocument);
router.delete('/:id', requireRole('veteran', 'admin'), deleteMyDocument);

export default router;
