const {
    getLearners,
    addLearner,
    verifyLearnerUpdate,
    InitiateLearner, 
    completeLearnerUpdate,
    getLearner,
    updateLearner,
    updateLearnerPayrollData,
    deleteLearner,
    uploadLearners,
    exportLearners,
    registerLearner
  } = require("../controllers/learnersController");
  
  const { upload } = require("../services/fileUploadService");

  const router = require("express").Router();
  
  const {
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");
  
  router.get(
    "/", 
    userAuthentication,
    getLearners
  );
    
  router.post(
    "/add",
    userAuthentication,
    addLearner
  );

  router.post(
    '/register',
    registerLearner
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

  router.patch(
    "/:id/payroll-data",
    userAuthentication,
    updateLearnerPayrollData
  );
  
  router.delete("/:id",
    adminAuthentication,
    deleteLearner
  );
  
  module.exports = router;
  