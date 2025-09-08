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

const uploadToS3 = async (fileBuffer, fileName, mimetype, originalFileName) => {
  const uploadParams = {
    Bucket: bucketName,
    Body: fileBuffer,
    Key: fileName,
    ContentType: mimetype
  };

  await s3Client.send(new PutObjectCommand(uploadParams));
  return { fileName, originalFileName };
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

module.exports = { 
    uploadToS3, 
    deleteFromS3, 
    generateSignedUrl,
    generateDownloadUrl,
    generateViewUrl 
};
