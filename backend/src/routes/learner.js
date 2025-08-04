const {
    getLearners,
    addLearner,
    verifyLearnerUpdate,
    InitiateLearner, 
    completeLearnerUpdate,
    getLearner,
    updateLearner,
    deleteLearner,
    uploadLearners,
    exportLearners
  } = require("../controllers/learnersController");
  
  const { upload } = require("../services/fileUploadService");

  const router = require("express").Router();
  
  const {
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");
  
  router.get("/", 
      userAuthentication,
     getLearners
    );
    
  router.post(
    "/add",
    userAuthentication,
    addLearner
  );

  router.post(
    "/initiate",
    InitiateLearner
  );

  router.post(
    "/verify",
    verifyLearnerUpdate
  );

  router.post(
    "/complete",
    completeLearnerUpdate
  );
  
  router.post("/upload", 
    userAuthentication,
    upload.single("file"), 
    uploadLearners
  );
 
  router.get(
    "/export", 
    userAuthentication,
    exportLearners
  );

  router.get("/:id", 
    userAuthentication, 
    getLearner
  );
  
  router.patch(
    "/:id",
    userAuthentication,
    updateLearner
  );
  
  router.delete("/:id",
    adminAuthentication,
    deleteLearner
  );
  
  module.exports = router;
  