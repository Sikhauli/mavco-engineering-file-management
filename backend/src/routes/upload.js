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
    adminAuthentication,
    userAuthentication
  } = require("../Middleware/authVerification");
  
  router.get(
    '/get-presigned-url',
    userAuthentication,
    getPresignedUrl
  );

  router.post(
    '/avatar', 
    upload.single('image'), 
    uploadForCompanyController
    );

  router.post(
    '/add',
    userAuthentication,
    upload.array('files'),
    uploadForCompanyController
    );

  router.post(
    '/owner',
    userAuthentication,
    upload.array('files'),
    uploadForOwnerController
    );

  router.post(
    '/add-to-folder',
    userAuthentication,
    upload.array('files'),
    uploadToFolderController
    );

  router.get(
    '/',
    userAuthentication,
    getPostsController
    );
    
  router.get(
      '/owner',
      userAuthentication,
      getOwnerPostsController
    );

  router.get(
      '/folder_files',
      userAuthentication,
      getFolderFilesController
      );
    
  router.patch(
    "/:id",
    userAuthentication,
    updateFileController
    );

  router.delete(
    '/:id',
    adminAuthentication,
    deletePostController
    );
  
  module.exports = router;
  