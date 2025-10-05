// routes/settings.js
const express = require('express');
const {
  getCompanySettings,
  updateCompanySettings,
  getUserSettings,
  updateUserSettings,
  changePassword
} = require('../controllers/settingsController.js');
const { userAuthentication, adminAuthentication } = require('../Middleware/authVerification');

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

// Require auth for all settings endpoints
router.get('/company', userAuthentication, getCompanySettings);
router.put('/company', adminAuthentication, updateCompanySettings);
router.get('/user', userAuthentication, getUserSettings);
router.put('/user', userAuthentication, updateUserSettings);
router.post('/change-password', userAuthentication, changePassword);

module.exports = router;
