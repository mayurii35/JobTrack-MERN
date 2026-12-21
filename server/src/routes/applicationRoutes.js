const express = require('express');
const router = express.Router();
const { getApplications, createApplication, getApplicationById, updateApplication, deleteApplication, getStatsSummary } = require('../controllers/applicationController');

router.get('/', getApplications);
router.get('/:id', getApplicationById);
router.post('/', createApplication);
router.put('/:id', updateApplication);
router.delete('/:id', deleteApplication);
router.get('/stats/summary', getStatsSummary);

module.exports = router;