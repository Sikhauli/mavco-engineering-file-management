const {
  getEmployees,
  getEmployee,
  getUsersOnly,
  getLearnersOnly
} = require("../controllers/employeeController");

const router = require("express").Router();

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

// ===== MAIN EMPLOYEE ROUTES =====

// Get all employees (combined Users + Learners)
router.get("/", userAuthentication, getEmployees);

// Get specific employee by ID (searches both User and Learner models)
router.get("/:id", userAuthentication, getEmployee);

// ===== FILTERED ROUTES =====

// Get only active Users (for payroll, filing, etc.)
router.get("/type/users", userAuthentication, getUsersOnly);

// Get only Learners
router.get("/type/learners", userAuthentication, getLearnersOnly);

module.exports = router;