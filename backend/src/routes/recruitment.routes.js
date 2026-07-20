const express = require('express');
const multer = require('multer');

const recruitmentController = require('../controllers/recruitment.controller');

const router = express.Router();

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/jpg'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only PDF, Word, JPEG, and PNG are allowed.'
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5
  }
});

router.post(
  '/submit',
  upload.array('documents', 5),
  recruitmentController.submitApplication.bind(
    recruitmentController
  )
);

router.get(
  '/applications',
  adminAuthentication,
  recruitmentController.getAllApplications.bind(
    recruitmentController
  )
);

router.get(
  '/applications/statistics',
  adminAuthentication,
  recruitmentController.getStatistics.bind(
    recruitmentController
  )
);

router.get(
  '/applications/:id',
  recruitmentController.getApplicationById.bind(
    recruitmentController
  )
);

router.get(
  '/applications/id-number/:idNumber',
  recruitmentController.getApplicationByIdNumber.bind(
    recruitmentController
  )
);

router.get(
  '/applications/:id/documents',
  recruitmentController.getDocumentUrls.bind(
    recruitmentController
  )
);

// Generate download URL (returns presigned URL for download)
router.get(
  '/documents/download/:s3Key',
  adminAuthentication,
  recruitmentController.generateDownloadUrlForDocument.bind(recruitmentController)
);

// Generate view URL (returns presigned URL for viewing)
router.get(
  '/documents/view/:s3Key',
  adminAuthentication,
  recruitmentController.generateViewUrlForDocument.bind(recruitmentController)
);


router.patch(
  '/applications/:id/status',
  recruitmentController.updateApplicationStatus.bind(
    recruitmentController
  )
);

router.delete(
  '/applications/:id',
  adminAuthentication,
  recruitmentController.deleteApplication.bind(
    recruitmentController
  )
);

router.post(
  '/send-invitation',
  adminAuthentication,
  recruitmentController.sendInvitation.bind(recruitmentController)
);

module.exports = router;