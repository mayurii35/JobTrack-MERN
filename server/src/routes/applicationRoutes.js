const express = require('express');
const router = express.Router();
const {
  getApplications,
  createApplication,
  getApplicationById,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
  getStatsSummary
} = require('../controllers/applicationController');
const {
  validateCreate,
  validateUpdate,
  validateStatus,
  validateObjectId
} = require('../middleware/validation');

// Static routes must precede parameterized routes
router.get('/stats/summary', getStatsSummary);

router.get('/', getApplications);
router.post('/', validateCreate, createApplication);
router.get('/:id', validateObjectId, getApplicationById);
router.put('/:id', validateObjectId, validateUpdate, updateApplication);
router.patch('/:id/status', validateObjectId, validateStatus, updateApplicationStatus);
router.delete('/:id', validateObjectId, deleteApplication);

module.exports = router;
