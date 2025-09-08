const Payslip = require('../models/Payslip');
const { generateDownloadUrl, generateViewUrl } = require('./s3Service')

const getUserPayslips = async (userId) => {
    try {
      // First get payslips from MongoDB
      const payslips = await Payslip.find({user: userId})
        .sort({ date: -1 }) // Newest first
        .lean(); // Return plain JS objects
      
      if (!payslips || payslips.length === 0) {
        return [];
      }
  
      // Generate URLs for each payslip
      const payslipsWithUrls = await Promise.all(
        payslips.map(async (payslip) => {
          const downloadUrl = await generateDownloadUrl(payslip.s3Key);
          const viewUrl = await generateViewUrl(payslip.s3Key);
          
          return {
            id: payslip._id,
            date: payslip.date.toISOString().split('T')[0],
            month: payslip.month,
            year: payslip.year,
            filename: payslip.fileName,
            downloadUrl,
            viewUrl,
            lastModified: payslip.updatedAt
          };
        })
      );
  
      return payslipsWithUrls;
    } catch (error) {
      console.error('Error fetching user payslips:', error);
      throw error;
    }
  };

module.exports = {
    getUserPayslips
}