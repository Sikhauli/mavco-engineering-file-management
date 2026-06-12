const Upload = require('../models/uploadModel')
const Folder = require("../models/folderModel")
const { upload, processImage } = require('../services/fileUploadService')
const { uploadToS3, deleteFromS3, generateSignedUrl, generateDownloadUrl, generateViewUrl } = require('../services/s3Service');
const { routeErrors, documentExists } = require("../helpers/helper");
const crypto = require('crypto');

// Helper function to generate file names.
const generateFileName = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

const uploadForCompanyController = async (req, res) => {
  const files = req.files; 
  const editor = req.body.editor;
  const uploadedFiles = []; 
  const duplicateFiles = [];

  if (!files || files.length === 0) {
    return res.status(400).send('No files uploaded.');
  }

  // Check for duplicates by originalFileName (company-wide uploads: no owner, no folder)
  const existingFiles = await Upload.find({
    $and: [
      { $or: [{ folder: null }, { folder: { $exists: false } }] },
      { $or: [{ owner: null }, { owner: { $exists: false } }] }
    ]
  }).select('originalFileName');

  const existingNames = new Set(existingFiles.map(f => f.originalFileName.toLowerCase()));

  try {
    const uploadPromises = files.map(async (file) => {
      const originalFileName = file.originalname;

      // Skip if duplicate exists
      if (existingNames.has(originalFileName.toLowerCase())) {
        duplicateFiles.push(originalFileName);
        return;
      }

      const fileBuffer = file.buffer;
      const fileName = generateFileName(); 

      let processedFileBuffer = fileBuffer;
      if (file.mimetype.startsWith('image/')) {
        processedFileBuffer = await processImage(file.buffer);
      }

      const post = new Upload({
        imageName: fileName,
        originalFileName: originalFileName,
        editor: editor,
      });

      await post.save();
      uploadedFiles.push(post);
      existingNames.add(originalFileName.toLowerCase()); // prevent duplicate within same batch

      uploadToS3(processedFileBuffer, fileName, file.mimetype, originalFileName)
    });
  
    await Promise.all(uploadPromises);

    res.status(201).json({
      uploaded: uploadedFiles,
      duplicates: duplicateFiles,
      message: duplicateFiles.length > 0 
        ? `${duplicateFiles.length} file(s) skipped due to duplicate name(s)` 
        : 'All files uploaded successfully'
    });

  } catch (err) {
    console.error(err);
    routeErrors(res, err, "Error uploading!");
  }
};

const uploadForOwnerController = async (req, res) => {
const files = req.files; 
const owner = req.body.owner;
const editor = req.body.editor;
const uploadedFiles = []; 
const duplicateFiles = [];

if (!files || files.length === 0) {
  return res.status(400).send('No files uploaded.');
}

// Check for duplicates by originalFileName for this specific owner
const existingFiles = await Upload.find({ owner: owner }).select('originalFileName');
const existingNames = new Set(existingFiles.map(f => f.originalFileName.toLowerCase()));

try {
  const uploadPromises = files.map(async (file) => {
    const originalFileName = file.originalname;

    // Skip if duplicate exists for this owner
    if (existingNames.has(originalFileName.toLowerCase())) {
      duplicateFiles.push(originalFileName);
      return;
    }

    const fileBuffer = file.buffer;
    const fileName = generateFileName(); 

    let processedFileBuffer = fileBuffer;
    if (file.mimetype.startsWith('image/')) {
      processedFileBuffer = await processImage(file.buffer);
    }
    const post = new Upload({
      ...req.body,
      imageName: fileName,
      originalFileName: originalFileName,
      editor: editor,
      owner: owner,
      name: req.body.imageName,        
    });
    await post.save();
    uploadedFiles.push(post);
    existingNames.add(originalFileName.toLowerCase()); // prevent duplicate within same batch

    uploadToS3(processedFileBuffer, fileName, file.mimetype, originalFileName)
  });

  await Promise.all(uploadPromises);

  res.status(201).json({
    uploaded: uploadedFiles,
    duplicates: duplicateFiles,
    message: duplicateFiles.length > 0 
      ? `${duplicateFiles.length} file(s) skipped due to duplicate name(s)` 
      : 'All files uploaded successfully'
  });

} catch (err) {
  console.error(err);
  routeErrors(res, err, "Error uploading!");
}
};

const uploadToFolderController = async (req, res) => {

  const files = req.files; 
  const editor = req.body.editor;
  const folder = req.body.folder;
  const uploadedFiles = []; 
  const duplicateFiles = [];

  if (!files || files.length === 0) {
    return res.status(400).send('No files uploaded.');
  }

  const folderExists = await documentExists(res, folder, Folder);
  if (!folderExists) return routeErrors(res, "", "Folder does not exist.");

  // Check for duplicates by originalFileName within this specific folder
  const existingFiles = await Upload.find({ folder: folderExists._id }).select('originalFileName');
  const existingNames = new Set(existingFiles.map(f => f.originalFileName.toLowerCase()));
  
  try {
    const uploadPromises = files.map(async (file) => {
      const originalFileName = file.originalname;

      // Skip if duplicate exists in this folder
      if (existingNames.has(originalFileName.toLowerCase())) {
        duplicateFiles.push(originalFileName);
        return;
      }

      const fileBuffer = file.buffer;
      const fileName = generateFileName(); 

      let processedFileBuffer = fileBuffer;
      if (file.mimetype.startsWith('image/')) {
        processedFileBuffer = await processImage(file.buffer);
      }

      const post = new Upload({
        imageName: fileName,
        originalFileName: originalFileName,
        editor: editor,
        folder: folderExists?._id,
      });

      await post.save();
      uploadedFiles.push(post);
      existingNames.add(originalFileName.toLowerCase()); // prevent duplicate within same batch

      uploadToS3(processedFileBuffer, fileName, file.mimetype, originalFileName, folderExists.title)
    });
  
    await Promise.all(uploadPromises);

    res.status(201).json({
      uploaded: uploadedFiles,
      duplicates: duplicateFiles,
      message: duplicateFiles.length > 0 
        ? `${duplicateFiles.length} file(s) skipped due to duplicate name(s)` 
        : 'All files uploaded successfully'
    });

  } catch (err) {
    console.error(err);
    routeErrors(res, err, "Error uploading!");
  }
};


// const uploadForCompanyController = async (req, res) => {
//     const files = req.files; 
//     const editor = req.body.editor;
//     const uploadedFiles = []; 
  
//     if (!files || files.length === 0) {
//       return res.status(400).send('No files uploaded.');
//     }
  
//     try {
//       const uploadPromises = files.map(async (file) => {
//         const fileBuffer = file.buffer;
//         const originalFileName = file.originalname;
//         const fileName = generateFileName(); 
  
//         let processedFileBuffer = fileBuffer;
//         if (file.mimetype.startsWith('image/')) {
//           processedFileBuffer = await processImage(file.buffer);
//         }
  
//         const post = new Upload({
//           imageName: fileName,
//           originalFileName: originalFileName,
//           editor: editor,
//         });
  
//         await post.save();
//         uploadedFiles.push(post);
  
//         uploadToS3(processedFileBuffer, fileName, file.mimetype, originalFileName)
        
//       });
    
//       await Promise.all(uploadPromises);
  
//       res.status(201).json(uploadedFiles);

//     } catch (err) {
//       console.error(err);
//       routeErrors(res, err, "Error uploading!");
//     }
// };

// const uploadForOwnerController = async (req, res) => {
//   const files = req.files; 
//   const owner = req.body.owner;
//   const editor = req.body.editor;
//   const uploadedFiles = []; 

//   if (!files || files.length === 0) {
//     return res.status(400).send('No files uploaded.');
//   }

//   try {
//     const uploadPromises = files.map(async (file) => {
//       const fileBuffer = file.buffer;
//       const originalFileName = file.originalname;
//       const fileName = generateFileName(); 

//       let processedFileBuffer = fileBuffer;
//       if (file.mimetype.startsWith('image/')) {
//         processedFileBuffer = await processImage(file.buffer);
//       }
//       const post = new Upload({
//         ...req.body,
//         imageName: fileName,
//         originalFileName: originalFileName,
//         editor: editor,
//         owner: owner,
//         name: req.body.imageName,        
//       });
//       await post.save();
//       uploadedFiles.push(post);

//       uploadToS3(processedFileBuffer, fileName, file.mimetype, originalFileName)
      
//     });
  
//     await Promise.all(uploadPromises);

//     res.status(201).json(uploadedFiles);

//   } catch (err) {
//     console.error(err);
//     routeErrors(res, err, "Error uploading!");
//   }
// };

// const uploadToFolderController = async (req, res) => {

//     const files = req.files; 
//     const editor = req.body.editor;
//     const folder = req.body.folder;
//     const uploadedFiles = []; 

//     if (!files || files.length === 0) {
//       return res.status(400).send('No files uploaded.');
//     }

//     const folderExists = await documentExists(res, folder, Folder);
//     if (!folderExists) return routeErrors(res, "", "Folder does not exist.");
    
//     try {
//       const uploadPromises = files.map(async (file) => {
//         const fileBuffer = file.buffer;
//         const originalFileName = file.originalname;
//         const fileName = generateFileName(); 
  
//         let processedFileBuffer = fileBuffer;
//         if (file.mimetype.startsWith('image/')) {
//           processedFileBuffer = await processImage(file.buffer);
//         }
  
//         const post = new Upload({
//           imageName: fileName,
//           originalFileName: originalFileName,
//           editor: editor,
//           folder: folderExists?._id,
//         });
  
//         await post.save();
//         uploadedFiles.push(post);
  
//         uploadToS3(processedFileBuffer, fileName, file.mimetype, originalFileName, folderExists.title)
        
//       });
    
//       await Promise.all(uploadPromises);
  
//       res.status(201).json(uploadedFiles);

//     } catch (err) {
//       console.error(err);
//       routeErrors(res, err, "Error uploading!");
//     }
// };

const getPostsController = async (req, res) => {
  try {
    const posts = await Upload.find({
      $and: [
        { $or: [{ folder: null }, { folder: { $exists: false } }] },
        { $or: [{ owner: null }, { owner: { $exists: false } }] }
      ]
    })
    .sort({ createdAt: -1 })
    .populate('editor');

    // Attach image URL to each post asynchronously
    const postsWithImageUrl = await Promise.all(posts.map(async (post) => {
      const [downloadUrl, viewUrl] = await Promise.all([
        generateDownloadUrl(post.imageName),
        generateViewUrl(post.imageName)
      ]);
      return {
        ...post.toObject(),
        downloadUrl,
        viewUrl
      };
    }));

    res.status(200).json(postsWithImageUrl);
  } catch (err) {
    routeErrors(res, err, "Error fetching files"); 
  }
};

const getOwnerPostsController = async (req, res) => {
   const { id } = req.query;
  try {
    const posts = await Upload.find({ owner : id })
    .sort({ created: -1 })
    .populate('editor');

    // Attach image URL to each post asynchronously
    const postsWithUrls = await Promise.all(posts.map(async (post) => {
      const [imageUrl, downloadUrl, viewUrl] = await Promise.all([
        generateSignedUrl(post.imageName),
        generateDownloadUrl(post.imageName),
        generateViewUrl(post.imageName)
      ]);

      return {
        ...post.toObject(),
        imageUrl,
        downloadUrl,
        viewUrl,
      };
    }));
    res.status(200).json(postsWithUrls);
  } catch (err) {
    routeErrors(res, err, "Error fetching files"); 
  }
};

const getPostUnapprovedController = async (req, res) => {
  try {
    // Always filter for documents that have an owner field (from uploadForOwnerController)
    const filter = { 
      isApproved: 'pending',
      owner: { $exists: true, $ne: null }  // Only documents with owner field
    };
    
    const posts = await Upload.find(filter)
      .sort({ created: -1 })
      .populate('editor')
      .populate('owner');

    // Attach image URL to each post asynchronously
    const postsWithUrls = await Promise.all(posts.map(async (post) => {
      const [imageUrl, downloadUrl, viewUrl] = await Promise.all([
        generateSignedUrl(post.imageName),
        generateDownloadUrl(post.imageName),
        generateViewUrl(post.imageName)
      ]);

      return {
        ...post.toObject(),
        imageUrl,
        downloadUrl,
        viewUrl,
      };
    }));
    
    res.status(200).json(postsWithUrls);
  } catch (err) {
    routeErrors(res, err, "Error fetching files"); 
  }
};

const getRejectedPostController = async (req, res) => {
  const { id } = req.query;

  try {
    // Find all posts where approved is false (for all users)
    const posts = await Upload.find({
      owner : id,
      isApproved: 'rejected'  // Only filter by approved false, no user restriction
    })
    .sort({ created: -1 })
    .populate('editor')
    .populate('owner'); // Also populate owner info to know which user each post belongs to

    // Attach image URL to each post asynchronously
    const postsWithUrls = await Promise.all(posts.map(async (post) => {
      const [imageUrl, downloadUrl, viewUrl] = await Promise.all([
        generateSignedUrl(post.imageName),
        generateDownloadUrl(post.imageName),
        generateViewUrl(post.imageName)
      ]);

      return {
        ...post.toObject(),
        imageUrl,
        downloadUrl,
        viewUrl,
      };
    }));
    
    res.status(200).json(postsWithUrls);
  } catch (err) {
    routeErrors(res, err, "Error fetching files"); 
  }
};

const getFolderFilesController = async (req, res) => {
  try {
    const { folder } = req.query
    const posts = await Upload.find({folder: folder})
        .sort({ created: -1 })
        .populate('editor');
    
      // Attach download and view URLs to each post
      const postsWithImageUrls = await Promise.all(posts.map(async (post) => {
        const [downloadUrl, viewUrl] = await Promise.all([
          generateDownloadUrl(post.imageName),
          generateViewUrl(post.imageName)
        ]);
  
        return {
          ...post.toObject(),
          downloadUrl,
          viewUrl
        };
      }));

    res.status(200).json(postsWithImageUrls);
  } catch (err) {
    routeErrors(res, err, "Error fetching files"); 
  }
};

const deletePostController = async (req, res) => {
  const id = req.params.id;

  try {
    const post = await Upload.findByIdAndDelete(id);
    if (post) {
      // Delete image from S3
      await deleteFromS3(post.imageName);
      res.status(200).json(post);
    } else {
      res.status(404).send('Post not found');
    }
  } catch (err) {
    routeErrors(res, err, "Error deleting files"); 
  }
};

const updateFileController = async (req, res) => {
  try {
    const file = await documentExists(res, req.params.id, Upload);
    if (!file) return;

    const updatedFile = await Upload.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.send(updatedFile);
  } catch (error) {
    routeErrors(res, error, "Unable to update file!");
  }
};

const getPresignedUrl = async (req, res) => {
  try {
    const { fileName } = req.query;
    
    if (!fileName) {
      return res.status(400).json({ message: "File name is required" });
    }

    const presignedUrl = await generateSignedUrl(fileName);
    
    return res.status(200).json({ presignedUrl });
  } catch (error) {
    console.error("Error generating pre-signed URL:", error);
    return res.status(500).json({ message: "Failed to generate pre-signed URL" });
  }
};

module.exports = {
  uploadForCompanyController,
  uploadForOwnerController,
  getOwnerPostsController,
  getPostsController, 
  deletePostController,
  updateFileController,
  uploadToFolderController,
  getFolderFilesController,
  getPresignedUrl,
  getPostUnapprovedController,
  getRejectedPostController
};
