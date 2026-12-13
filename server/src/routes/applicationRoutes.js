import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplicationStats,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import {
  validateCreateApplication,
  validateObjectId,
  validateUpdateApplication,
} from '../middleware/validateApplication.js';

const router = Router();

router.get('/stats', getApplicationStats);
router.route('/').get(getApplications).post(validateCreateApplication, createApplication);
router
  .route('/:id')
  .get(validateObjectId, getApplicationById)
  .put(validateObjectId, validateUpdateApplication, updateApplication)
  .patch(validateObjectId, validateUpdateApplication, updateApplication)
  .delete(validateObjectId, deleteApplication);

export default router;
