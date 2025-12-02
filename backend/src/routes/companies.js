const express = require("express");
const {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  getCompanyStats,
  getCompanyRiskHistory,
  updateCompanyRiskSettings,
} = require("../controllers/companyController");

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const { 
  validateCompany, 
  validateRiskSettings 
} = require("../Middleware/validation");

const router = express.Router();

// Admin routes
router.get("/", adminAuthentication, getCompanies);
router.get("/:id", adminAuthentication, getCompany);
router.get("/:id/stats", adminAuthentication, getCompanyStats);
router.get("/:id/risk-history", adminAuthentication, getCompanyRiskHistory);

// Super admin only routes
router.post("/", adminAuthentication, validateCompany, createCompany);
router.put("/:id/risk-settings", adminAuthentication, validateRiskSettings, updateCompanyRiskSettings);

// Admin + Super admin routes (with ownership check in controller)
router.put("/:id", adminAuthentication, validateCompany, updateCompany);

module.exports = router;