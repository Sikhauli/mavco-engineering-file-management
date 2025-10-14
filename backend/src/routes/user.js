const {
    addUser,
    getUser,
    updateUser,
    updateUserPayrollData,
    deleteUser,
    getUsers,
    authenticateUser,
    getEmployeePayslips,
    InviteUser,
  } = require("../controllers/userController");
  
  const { FILE_STORAGE_PATH } = require("../utils/constants");
  
  const router = require("express").Router();
  
  const {
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");

  // const uploadFiles = require("../Middleware/uploads");
  
  router.get(
    "/",
    userAuthentication,
    getUsers
  );
    
  
  router.get("/authenticate", authenticateUser);
  
  router.post(
    "/onbording",
    addUser
  );
  
  router.post(
    "/invite",
    userAuthentication,
    InviteUser
  );

  router.get(
    "/:id",
    userAuthentication,
    getUser
  );
  
  router.get(
    '/:id/payslips', 
    userAuthentication, 
    getEmployeePayslips
  );

  router.patch(
    "/:id",
    adminAuthentication,
    updateUser
  );

  router.patch(
    "/:id/payroll-data",
    userAuthentication,
    updateUserPayrollData
  );
  
  router.delete(
    "/:id", 
    adminAuthentication, 
    deleteUser);
  
  module.exports = router;
  