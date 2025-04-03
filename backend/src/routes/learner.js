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
    managerAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");
  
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
  
  router.post("/upload", 
    upload.single("file"), 
    uploadLearners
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
  