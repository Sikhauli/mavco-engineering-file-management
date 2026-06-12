const {
  S3Client, 
  PutObjectCommand, 
  GetObjectCommand, 
  DeleteObjectCommand
} = require("@aws-sdk/client-s3")
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner")
const dotenv = require("dotenv");

dotenv.config();

const bucketName = process.env.AWS_BUCKET_NAME;
const region = process.env.AWS_BUCKET_REGION;
const accessKeyId = process.env.AWS_ACCESS_KEY;
const secretAccessKey = process.env.AWS_SECRET_ACCESS;

const s3Client = new S3Client({
region,
credentials: { accessKeyId, secretAccessKey }
});

// Generate unique filename for S3
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 10);
  const extension = originalName.split('.').pop();
  return `recruitment-applications/${timestamp}-${randomString}.${extension}`;
};

// Process image before upload (resize/optimize)
const processImage = async (fileBuffer) => {
  const sharp = await import('sharp');
  return await sharp.default(fileBuffer)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer();
};

// Function to detect if a file is a Google Doc
const isGoogleDocFile = (fileName) => {
const googleDocExtensions = ['.gdoc', '.gsheet', '.gslides', '.gdraw'];
return googleDocExtensions.some(ext => fileName.endsWith(ext));
};

const uploadToS3 = async (fileBuffer, fileName, mimetype, originalFileName) => {
const uploadParams = {
  Bucket: bucketName,
  Body: fileBuffer,
  Key: fileName,
  ContentType: mimetype
};

await s3Client.send(new PutObjectCommand(uploadParams));

// Detect if it's a Google Doc
const isGoogleDoc = isGoogleDocFile(fileName);

return { 
  fileName, 
  originalFileName, 
  isGoogleDoc 
};
};

const deleteFromS3 = async (fileName) => {
const deleteParams = {
  Bucket: bucketName,
  Key: fileName
};

await s3Client.send(new DeleteObjectCommand(deleteParams));
};

const generateSignedUrl = async (fileName) => {
return await getSignedUrl(
  s3Client,
  new GetObjectCommand({ Bucket: bucketName, Key: fileName, }),
  { expiresIn: 3600}
);
};

const generateDownloadUrl = async (fileName) => {
return await getSignedUrl(
  s3Client,
  new GetObjectCommand({ 
    Bucket: bucketName, 
    Key: fileName,
    ResponseContentDisposition: 'attachment' // Forces download
  }),
  { expiresIn: 3600 } // 1 hour expiry
);
};

const generateViewUrl = async (fileName) => {
return await getSignedUrl(
  s3Client,
  new GetObjectCommand({ 
    Bucket: bucketName, 
    Key: fileName,
    ResponseContentDisposition: 'inline' // Attempts to display in browser
  }),
  { expiresIn: 3600 } // 1 hour expiry
);
};

// Special function for Google Docs - returns the Google Docs URL
const getGoogleDocUrl = async (fileName) => {
// For Google Docs, we need to extract the actual Google Docs ID
// This assumes the fileName is in the format: google-doc-id.gdoc
if (fileName.endsWith('.gdoc')) {
  const googleDocId = fileName.replace('.gdoc', '');
  return `https://docs.google.com/document/d/${googleDocId}/edit`;
}
if (fileName.endsWith('.gsheet')) {
  const googleSheetId = fileName.replace('.gsheet', '');
  return `https://docs.google.com/spreadsheets/d/${googleSheetId}/edit`;
}
if (fileName.endsWith('.gslides')) {
  const googleSlidesId = fileName.replace('.gslides', '');
  return `https://docs.google.com/presentation/d/${googleSlidesId}/edit`;
}
if (fileName.endsWith('.gdraw')) {
  const googleDrawId = fileName.replace('.gdraw', '');
  return `https://docs.google.com/drawings/d/${googleDrawId}/edit`;
}

return null;
};

// Get file URL (either S3 signed URL or Google Docs URL)
const getFileUrl = async (fileName, isGoogleDoc) => {
  if (isGoogleDoc) {
    return await getGoogleDocUrl(fileName);
  }
  return await generateViewUrl(fileName);
};

module.exports = { 
  uploadToS3, 
  deleteFromS3, 
  generateSignedUrl,
  generateDownloadUrl,
  generateViewUrl,
  isGoogleDocFile,
  getGoogleDocUrl,
  getFileUrl,
  generateFileName,
  processImage

};