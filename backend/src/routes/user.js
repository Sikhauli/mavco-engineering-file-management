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
    managerAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");

  const uploadFiles = require("../Middleware/uploads");
  
  router.get(
    "/",
    // userAuthentication,
    getUsers
  );
    
  // router.get("/num-user-types", userAuthentication, numUserTypes);
  
  router.get("/authenticate", authenticateUser);
  
  router.post(
    "/onbording",
    // managerAuthentication,
    // uploadFiles(FILE_STORAGE_PATH.carCoffinImages).single("avatar"),
    addUser
  );
  
  router.post(
    "/invite",
    // managerAuthentication,
    // uploadFiles(FILE_STORAGE_PATH.carCoffinImages).single("avatar"),
    InviteUser
  );

  router.get(
    "/:id",
  //userAuthentication,
    getUser);
  
  router.patch(
    "/:id",
    // userAuthentication,
    uploadFiles(FILE_STORAGE_PATH.avatar).single("file"),
    updateUser
  );
  
  router.delete(
    "/:id", 
    // userAuthentication, 
    deleteUser);
  
  module.exports = router;
  