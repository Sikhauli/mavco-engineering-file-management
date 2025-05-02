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
    adminAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");

  const uploadFiles = require("../Middleware/uploads");
  
  router.get("/", 
    userAuthentication,
     getFolders
    );
    
  router.get("/sub", 
      userAuthentication,
      getSubFolders 
  );

  router.post(
    "/add",
    adminAuthentication,
    addFolder
  );
  
  router.get("/:id", 
    userAuthentication, 
    getFolder
  );
  
  router.patch(
    "/:id",
    adminAuthentication,
    updateFolder
  );
  
  router.delete("/:id",
    adminAuthentication,
    deleteFolder
  );
  
  module.exports = router;
  