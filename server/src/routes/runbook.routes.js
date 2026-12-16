import { Router } from 'express';
import {
  createRunbook,
  deleteRunbook,
  getRunbookById,
  listRunbooks,
  updateRunbook,
} from '../controllers/runbook.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createRunbookSchema, updateRunbookSchema } from '../validators/runbook.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', listRunbooks);
router.get('/:id', getRunbookById);
router.post('/', validateBody(createRunbookSchema), createRunbook);
router.patch('/:id', validateBody(updateRunbookSchema), updateRunbook);
router.delete('/:id', deleteRunbook);

export default router;
