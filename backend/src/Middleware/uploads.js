<<<<<<< HEAD
const multer = require("multer");

const uploadFiles = (path) => {
  const fileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, `./src/uploads/${path}`);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + file.originalname);
    },
  });

  const fileLimits = {
    fileSize: 1024 * 1024 * 5, //only accept up to 5MB file size
  };

  return multer({ storage: fileStorage, limits: fileLimits });
};

module.exports = uploadFiles;
=======
const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.csv', '.xlsx', '.xls'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only CSV and Excel files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

module.exports = upload;
>>>>>>> main
