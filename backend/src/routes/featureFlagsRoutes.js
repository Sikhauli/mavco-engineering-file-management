const express = require('express');
const router = express.Router();
const featureFlagsController = require('../controllers/featureFlagsController');

const { adminAuthentication } = require('../Middleware/authVerification');


// Get all feature flags (accessible by authenticated users)
router.get('/', featureFlagsController.getFeatureFlags);

// Pension routes
router.post('/pension/toggle', adminAuthentication, featureFlagsController.togglePension);
router.put('/pension/rates', adminAuthentication, featureFlagsController.updatePensionRates);

// Timesheet routes
router.post('/timesheets/toggle', adminAuthentication, featureFlagsController.toggleTimesheets);

// Leave routes
router.post('/leave/toggle', adminAuthentication, featureFlagsController.toggleLeave);
router.put('/leave/types', adminAuthentication, featureFlagsController.configureLeaveTypes);

// Overtime routes
router.post('/overtime/toggle', adminAuthentication, featureFlagsController.toggleOvertime);
router.put('/overtime/rates', adminAuthentication, featureFlagsController.configureOvertimeRates);

// Reset all flags to defaults
router.post('/reset', adminAuthentication, featureFlagsController.resetFeatureFlags);

module.exports = router;