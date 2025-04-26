const {
    addUser,
    getUser,
    updateUser,
    deleteUser,
    getUsers,
    authenticateUser,
    InviteUser,
  } = require("../controllers/userController");
  
  const { FILE_STORAGE_PATH } = require("../utils/constants");
  
  const router = require("express").Router();
  
  const {
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");

  const uploadFiles = require("../Middleware/uploads");
  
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
  
  router.patch(
    "/:id",
    adminAuthentication,
    uploadFiles(FILE_STORAGE_PATH.avatar).single("file"),
    updateUser
  );
  
  router.delete(
    "/:id", 
    adminAuthentication, 
    deleteUser);
  
  module.exports = router;
  