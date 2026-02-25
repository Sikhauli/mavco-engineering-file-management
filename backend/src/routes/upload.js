const {
    uploadForCompanyController, 
    uploadForOwnerController,
    getPostsController,
    getOwnerPostsController,
    deletePostController,
    updateFileController,
    uploadToFolderController,
    getFolderFilesController,
    getPresignedUrl,
    getPostUnapprovedController,
    getRejectedPostController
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

  router.get(
    '/get-owner-unapproved-files',
    userAuthentication,
    getPostUnapprovedController
  );

  router.get(
    '/get-owner-rejected-files',
    userAuthentication,
    getRejectedPostController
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
    userAuthentication,
    deletePostController
    );
  
  module.exports = router;
  