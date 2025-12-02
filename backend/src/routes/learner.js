const {
    getLearners,
    addLearner,
    verifyLearnerUpdate,
    InitiateLearner, 
    completeLearnerUpdate,
    getLearner,
    updateLearner,
<<<<<<< HEAD
=======
    updateLearnerPayrollData,
>>>>>>> main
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
  
<<<<<<< HEAD
  router.get("/", 
      userAuthentication,
     getLearners
    );
=======
  router.get(
    "/", 
    userAuthentication,
    getLearners
  );
>>>>>>> main
    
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
<<<<<<< HEAD
=======

  router.patch(
    "/:id/payroll-data",
    userAuthentication,
    updateLearnerPayrollData
  );
>>>>>>> main
  
  router.delete("/:id",
    adminAuthentication,
    deleteLearner
  );
  
  module.exports = router;
  