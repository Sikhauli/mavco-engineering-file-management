const {
    addUser,
    getUser,
    updateUser,
    updateUserPayrollData,
    deleteUser,
    getUsers,
    authenticateUser,
    InviteUser,
  } = require("../controllers/userController");
    
  const router = require("express").Router();
  
  const {
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");
  
  router.get(
    "/",
    userAuthentication,
    getUsers
  );
    
  router.get(
    "/authenticate",
    authenticateUser
  );
  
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
  
  router.patch(
    "/:id",
    userAuthentication,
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
    deleteUser
  );
  
  module.exports = router;
  