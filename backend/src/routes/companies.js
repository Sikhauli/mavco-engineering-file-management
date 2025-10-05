const express = require("express");
const {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  getCompanyStats,
} = require("../controllers/companyController");

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

router.get("/", adminAuthentication, getCompanies);
router.get("/:id", adminAuthentication, getCompany);
router.get("/:id/stats", adminAuthentication, getCompanyStats);
router.post("/", adminAuthentication, createCompany);
router.put("/:id", adminAuthentication, updateCompany);

module.exports = router;
