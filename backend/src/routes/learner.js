const {
    getLearners,
    addLearner,
    getLearner,
    updateLearner,
    deleteLearner,
    uploadLearners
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
  
  router.post("/upload", 
    userAuthentication,
    upload.single("file"), 
    uploadLearners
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
  