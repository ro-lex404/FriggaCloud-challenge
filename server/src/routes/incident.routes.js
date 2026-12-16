import { Router } from 'express';
import {
  addTimelineEntry,
  createIncident,
  deleteIncident,
  getIncidentById,
  listIncidents,
  updateIncident,
} from '../controllers/incident.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  addTimelineEntrySchema,
  createIncidentSchema,
  updateIncidentSchema,
} from '../validators/incident.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', listIncidents);
router.get('/:id', getIncidentById);
router.post('/', validateBody(createIncidentSchema), createIncident);
router.patch('/:id', validateBody(updateIncidentSchema), updateIncident);
router.post('/:id/timeline', validateBody(addTimelineEntrySchema), addTimelineEntry);
router.delete('/:id', deleteIncident);

export default router;
