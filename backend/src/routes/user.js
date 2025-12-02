const {
    addUser,
    getUser,
    updateUser,
<<<<<<< HEAD
    deleteUser,
    getUsers,
    authenticateUser,
=======
    updateUserPayrollData,
    deleteUser,
    getUsers,
    authenticateUser,
    getEmployeePayslips,
>>>>>>> main
    InviteUser,
  } = require("../controllers/userController");
  
  const { FILE_STORAGE_PATH } = require("../utils/constants");
  
  const router = require("express").Router();
  
  const {
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");
<<<<<<< HEAD

  const uploadFiles = require("../Middleware/uploads");
=======
>>>>>>> main
  
  router.get(
    "/",
    userAuthentication,
    getUsers
  );
    
<<<<<<< HEAD
  
  router.get("/authenticate", authenticateUser);
=======
  router.get(
    "/authenticate",
    authenticateUser
  );
>>>>>>> main
  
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
  
<<<<<<< HEAD
  router.patch(
    "/:id",
    adminAuthentication,
    uploadFiles(FILE_STORAGE_PATH.avatar).single("file"),
    updateUser
  );
=======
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
>>>>>>> main
  
  router.delete(
    "/:id", 
    adminAuthentication, 
<<<<<<< HEAD
    deleteUser);
=======
    deleteUser
  );
>>>>>>> main
  
  module.exports = router;
  