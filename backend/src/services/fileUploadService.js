const multer = require('multer')
const sharp = require('sharp')

const storage = multer.memoryStorage();
const upload = multer({ storage });

const processImage = async (fileBuffer) => {
  return await sharp(fileBuffer)
    .resize({ height: 1920, width: 1080, fit: "contain" })
    .toBuffer();
};

module.exports = { 
    upload, 
    processImage 
};
