const RecruitmentApplication = require('../models/RecruitmentApplication.model');

const {
  uploadToS3,
  deleteFromS3,
  generateFileName,
  processImage,
  getFileUrl
} = require('./s3Service');

class RecruitmentService {
  async createApplication(formData, files, metadata) {
    // Check if ID number already exists
    const existingApplication = await RecruitmentApplication.findOne({
      idNumber: formData.idNumber
    });

    if (existingApplication) {
      throw new Error('An application with this ID number already exists');
    }

    const uploadedDocuments = [];

    // Upload files to S3
    for (const file of files) {
      const fileName = generateFileName(file.originalname);
      let processedFileBuffer = file.buffer;

      // Process images if needed
      if (file.mimetype.startsWith('image/')) {
        processedFileBuffer = await processImage(file.buffer);
      }

      // Upload to S3
      const {
        fileName: s3Key,
        originalFileName,
        isGoogleDoc
      } = await uploadToS3(
        processedFileBuffer,
        fileName,
        file.mimetype,
        file.originalname
      );

      uploadedDocuments.push({
        s3Key,
        originalName: originalFileName,
        mimeType: file.mimetype,
        size: file.size,
        isGoogleDoc,
        uploadedAt: new Date()
      });
    }

    const application = new RecruitmentApplication({
      ...formData,
      uploadedDocuments,
      documentsAttached: files.length > 0,
      ipAddress: metadata.ip,
      userAgent: metadata.userAgent,
      owner: metadata.owner || formData.owner,
      editor: metadata.editor || formData.editor,
      submittedAt: new Date()
    });

    await application.save();

    return application;
  }

  async getAllApplications(filters = {}) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const query = {};

    if (filters.status && filters.status !== 'all') {
      query.applicationStatus = filters.status;
    }

    if (filters.owner) {
      query.owner = filters.owner;
    }

    if (filters.search) {
      query.$or = [
        {
          fullNames: {
            $regex: filters.search,
            $options: 'i'
          }
        },
        {
          idNumber: {
            $regex: filters.search,
            $options: 'i'
          }
        },
        {
          contactTelephone: {
            $regex: filters.search,
            $options: 'i'
          }
        }
      ];
    }

    const [applications, total] = await Promise.all([
      RecruitmentApplication.find(query)
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v'),
      RecruitmentApplication.countDocuments(query)
    ]);

    return {
      applications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getApplicationById(id) {
    const application = await RecruitmentApplication.findById(id).select('-__v');

    if (!application) {
      throw new Error('Application not found');
    }

    return application;
  }

  async getApplicationByIdNumber(idNumber) {
    const application = await RecruitmentApplication.findOne({
      idNumber
    }).select('-__v');

    if (!application) {
      throw new Error('Application not found');
    }

    return application;
  }

  async updateApplicationStatus(id, status, editor) {
    const application = await RecruitmentApplication.findById(id);

    if (!application) {
      throw new Error('Application not found');
    }

    application.applicationStatus = status;

    if (editor) {
      application.editor = editor;
    }

    await application.save();

    return application;
  }

  async deleteApplication(id) {
    const application = await RecruitmentApplication.findById(id);

    if (!application) {
      throw new Error('Application not found');
    }

    // Delete associated files from S3
    for (const doc of application.uploadedDocuments) {
      try {
        await deleteFromS3(doc.s3Key);
      } catch (error) {
        console.error(
          `Failed to delete file ${doc.s3Key} from S3:`,
          error
        );
      }
    }

    await application.deleteOne();

    return {
      success: true,
      message: 'Application deleted successfully'
    };
  }

  async getDocumentUrls(applicationId) {
    const application = await RecruitmentApplication.findById(applicationId);

    if (!application) {
      throw new Error('Application not found');
    }

    const documentUrls = [];

    for (const doc of application.uploadedDocuments) {
      const url = await getFileUrl(doc.s3Key, doc.isGoogleDoc);

      documentUrls.push({
        originalName: doc.originalName,
        url,
        isGoogleDoc: doc.isGoogleDoc,
        uploadedAt: doc.uploadedAt
      });
    }

    return documentUrls;
  }

  async getStatistics(owner) {
    const query = {};

    if (owner) {
      query.owner = owner;
    }

    const [total, pending, reviewing, accepted, rejected] =
      await Promise.all([
        RecruitmentApplication.countDocuments(query),
        RecruitmentApplication.countDocuments({
          ...query,
          applicationStatus: 'pending'
        }),
        RecruitmentApplication.countDocuments({
          ...query,
          applicationStatus: 'reviewing'
        }),
        RecruitmentApplication.countDocuments({
          ...query,
          applicationStatus: 'accepted'
        }),
        RecruitmentApplication.countDocuments({
          ...query,
          applicationStatus: 'rejected'
        })
      ]);

    return {
      total,
      pending,
      reviewing,
      accepted,
      rejected
    };
  }
}

const recruitmentService = new RecruitmentService();
module.exports = recruitmentService;

// const recruitmentService = new RecruitmentService();

// module.exports = {
//   RecruitmentService,
//   recruitmentService
// };