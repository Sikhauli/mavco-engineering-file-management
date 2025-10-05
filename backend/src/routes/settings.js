// routes/settings.js
const express = require('express');
const {
  getCompanySettings,
  updateCompanySettings,
  getUserSettings,
  updateUserSettings,
  changePassword
} = require('../controllers/settingsController.js');

const router = express.Router();

router.get('/company', getCompanySettings);
router.put('/company', updateCompanySettings);
router.get('/user', getUserSettings);
router.put('/user', updateUserSettings);
router.post('/change-password', changePassword);

module.exports = router;
