const {
    getLearners,
    addLearner,
    getLearner,
    updateLearner,
    deleteLearner
  } = require("../controllers/learnersController");
  
  const { FILE_STORAGE_PATH } = require("../utils/constants");
  
  const router = require("express").Router();
  
  const {
    managerAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");

  const uploadFiles = require("../Middleware/uploads");
  
  router.get("/", 
    // userAuthentication,
     getLearners
    );
    
  router.post(
    "/add",
    // managerAuthentication,
    // uploadFiles(FILE_STORAGE_PATH.carCoffinImages).single("avatar"),
    addLearner
  );
  
  router.get("/:id", 
    // userAuthentication, 
    getLearner
  );
  
  router.patch(
    "/:id",
    // userAuthentication,
    // uploadFiles(FILE_STORAGE_PATH.carCoffinImages).single("avatar"),
    updateLearner
  );
  
  router.delete("/:id",
    //  userAuthentication,
    deleteLearner
  );
  
  module.exports = router;
  