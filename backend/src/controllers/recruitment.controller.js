const recruitmentService = require('../services/recruitment.service');
const sendEmail = require("../utils/emailHandler");
const { invitationTemplate } = require("../utils/emailTemplate");

const {
  generateDownloadUrl,
  generateViewUrl,
  getGoogleDocUrl,
} = require('../services/s3Service')

class RecruitmentController {
  // Main submission endpoint
  submitApplication = async (req, res) => {
    const files = req.files;
       
    // Parse formData - it might be sent as a string or direct fields
    let formData = {};
    
    if (req.body.formData) {
      // If formData is sent as a JSON string
      try {
        formData = typeof req.body.formData === 'string' 
          ? JSON.parse(req.body.formData) 
          : req.body.formData;
      } catch (e) {
        console.error('Error parsing formData:', e);
        formData = req.body;
      }
    } else {
      // If fields are sent directly
      formData = { ...req.body };
    }
    
    // Remove owner/editor from formData if they're separate
    const owner = req.body.owner || formData.owner;
    const editor = req.body.editor || formData.editor;
    
    delete formData.owner;
    delete formData.editor;
    
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No documents uploaded. Please attach CV, ID copy, and qualifications.'
      });
    }
  
    // Validate required fields
    const requiredFields = ['fullNames', 'idNumber', 'signature', 'date'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        receivedData: formData
      });
    }
  
    try {
      const metadata = {
        ip: req.ip || req.socket.remoteAddress || '',
        userAgent: req.headers['user-agent'] || '',
        owner: owner,
        editor: editor
      };
  
      const application = await recruitmentService.createApplication(formData, files, metadata);
  
      res.status(201).json({
        success: true,
        message: 'Application submitted successfully',
        data: [application]
      });
    } catch (err) {
      console.error('Error uploading application:', err);
      res.status(500).json({
        success: false,
        message: err.message || 'Error submitting application!'
      });
    }
  };

  async getAllApplications(req, res) {
    try {
      const { page, limit, status, search, owner } =
        req.query;

      const result =
        await recruitmentService.getAllApplications({
          page: page ? parseInt(page) : undefined,
          limit: limit ? parseInt(limit) : undefined,
          status,
          search,
          owner
        });

      return res.status(200).json({
        success: true,
        ...result
      });
    } catch (err) {
      console.error(err);

      return res.status(500).json({
        success: false,
        message:
          err.message || 'Error fetching applications!'
      });
    }
  }

  async getApplicationById(req, res) {
    try {
      const application =
        await recruitmentService.getApplicationById(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        data: application
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        message:
          err.message || 'Application not found'
      });
    }
  }

  async getApplicationByIdNumber(req, res) {
    try {
      const application =
        await recruitmentService.getApplicationByIdNumber(
          req.params.idNumber
        );

      return res.status(200).json({
        success: true,
        data: application
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        message:
          err.message || 'Application not found'
      });
    }
  }

  async updateApplicationStatus(req, res) {
    try {
      const { status } = req.body;
      const { id } = req.params;
      const editor = req.body.editor;

      if (
        ![
          'pending',
          'reviewing',
          'accepted',
          'rejected'
        ].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status value'
        });
      }

      const application =
        await recruitmentService.updateApplicationStatus(
          id,
          status,
          editor
        );

      return res.status(200).json({
        success: true,
        message: `Application status updated to ${status}`,
        data: application
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        message:
          err.message ||
          'Failed to update application status'
      });
    }
  }

  async deleteApplication(req, res) {
    try {
      const result =
        await recruitmentService.deleteApplication(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        ...result
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        message:
          err.message ||
          'Failed to delete application'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const { owner } = req.query;

      const stats =
        await recruitmentService.getStatistics(owner);

      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (err) {
      console.error(err);

      return res.status(500).json({
        success: false,
        message:
          err.message ||
          'Failed to fetch statistics'
      });
    }
  }

  async getDocumentUrls(req, res) {
    try {
      const { id } = req.params;

      const documentUrls =
        await recruitmentService.getDocumentUrls(id);

      return res.status(200).json({
        success: true,
        data: documentUrls
      });
    } catch (err) {
      return res.status(404).json({
        success: false,
        message:
          err.message ||
          'Failed to fetch document URLs'
      });
    }
  }

  // NEW: Generate download URL for a specific document
  async generateDownloadUrlForDocument(req, res) {
    try {
      const { s3Key } = req.params;
      const isGoogleDoc = req.query.isGoogleDoc === 'true';

      if (isGoogleDoc) {
        const url = await getGoogleDocUrl(s3Key);
        return res.status(200).json({
          success: true,
          url,
          isGoogleDoc: true
        });
      }

      // Use your existing generateDownloadUrl function
      const url = await generateDownloadUrl(s3Key);

      return res.status(200).json({
        success: true,
        url
      });
    } catch (err) {
      console.error('Error generating download URL:', err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to generate download URL'
      });
    }
  }

  // NEW: Generate view URL for a specific document
  async generateViewUrlForDocument(req, res) {
    try {
      const { s3Key } = req.params;
      const isGoogleDoc = req.query.isGoogleDoc === 'true';

      if (isGoogleDoc) {
        const url = await getGoogleDocUrl(s3Key);
        return res.status(200).json({
          success: true,
          url,
          isGoogleDoc: true,
          viewable: true
        });
      }

      // Use your existing generateViewUrl function
      const url = await generateViewUrl(s3Key);

      // Determine if file is viewable in browser
      const viewableExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'];
      const isViewable = viewableExtensions.some(ext => s3Key.toLowerCase().endsWith(ext));

      return res.status(200).json({
        success: true,
        url,
        viewable: isViewable,
        s3Key
      });
    } catch (err) {
      console.error('Error generating view URL:', err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to generate view URL'
      });
    }
  }

  async generateDownloadUrlForDocument(req, res) {
    try {
      const { s3Key } = req.params;

      const isGoogleDoc =
        req.query.isGoogleDoc === 'true';

      if (isGoogleDoc) {
        const url = await getGoogleDocUrl(s3Key);

        return res.status(200).json({
          success: true,
          url
        });
      }

      const url = await generateDownloadUrl(s3Key);

      return res.status(200).json({
        success: true,
        url
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message:
          err.message ||
          'Failed to generate download URL'
      });
    }
  }
  
  async sendInvitation(req, res) {
    try {
      const { applicationId, email, name, programme, message } = req.body;

      if (!applicationId || !email || !name) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: applicationId, email, name'
        });
      }

      // Get the application to verify it exists and has correct status
      const application = await recruitmentService.getApplicationById(applicationId);
      
      if (!application) {
        return res.status(404).json({
          success: false,
          message: 'Application not found'
        });
      }

      sendEmail(
        email,
        "Congratulations! You have been accepted into our programme.",
        invitationTemplate(email, name, programme, applicationId)
      );

      return res.status(200).json({
        success: true,
        message: 'Invitation email sent successfully',
      });
    } catch (err) {
      console.error('Error sending invitation:', err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to send invitation email'
      });
    }
  }
}

const recruitmentController = new RecruitmentController();
module.exports = recruitmentController;
