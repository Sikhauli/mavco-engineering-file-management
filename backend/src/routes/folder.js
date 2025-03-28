const {
    getFolders,
    getSubFolders,
    addFolder,
    getFolder,
    updateFolder,
    deleteFolder
  } = require("../controllers/folderController");
  
  const { FILE_STORAGE_PATH } = require("../utils/constants");
  
  const router = require("express").Router();
  
  const {
    managerAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");

  const uploadFiles = require("../Middleware/uploads");
  
  router.get("/", 
    // userAuthentication,
     getFolders
    );
    
  router.get("/sub", 
      // userAuthentication,
      getSubFolders 
  );

  router.post(
    "/add",
    // managerAuthentication,
    // uploadFiles(FILE_STORAGE_PATH.carCoffinImages).single("avatar"),
    addFolder
  );
  
  router.get("/:id", 
    // userAuthentication, 
    getFolder
  );
  
  router.patch(
    "/:id",
    // userAuthentication,
    // uploadFiles(FILE_STORAGE_PATH.carCoffinImages).single("avatar"),
    updateFolder
  );
  
  router.delete("/:id",
    //  userAuthentication,
    deleteFolder
  );
  
  module.exports = router;
  