const {
    uploadForCompanyController, 
    uploadForOwnerController,
    getPostsController,
    getOwnerPostsController,
    deletePostController,
    updateFileController,
    uploadToFolderController,
    getFolderFilesController,
    getPresignedUrl
  } = require("../controllers/uploadController");
  
  const { upload } = require('../services/fileUploadService');
  const router = require("express").Router();
  
  const {
    managerAuthentication,
    userAuthentication,
  } = require("../Middleware/authVerification");
  
  router.get(
    '/get-presigned-url',
    getPresignedUrl
  );

  router.post(
    '/avatar', 
    upload.single('image'), 
    uploadForCompanyController
    );

  router.post(
    '/add',
    upload.array('files'),
    uploadForCompanyController
    );

  router.post(
    '/owner',
    upload.array('files'),
    uploadForOwnerController
    );

  router.post(
    '/add-to-folder',
    upload.array('files'),
    uploadToFolderController
    );

  router.get(
    '/',
    getPostsController
    );
    
  router.get(
      '/owner',
      getOwnerPostsController
    );

  router.get(
      '/folder_files',
      getFolderFilesController
      );
    
  router.patch(
    "/:id",
    updateFileController
    );

  router.delete(
    '/:id',
    deletePostController
    );
  
  module.exports = router;
  