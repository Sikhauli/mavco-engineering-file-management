const Company = require('../models/Company');
<<<<<<< HEAD

// @desc    Get company details
// @route   GET /api/company
// @access  Private (Admin, HR)
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    
    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update company details
// @route   PUT /api/company
// @access  Private (Admin)
exports.updateCompany = async (req, res) => {
  const { errors, isValid } = validateCompanyInput(req.body);
  
  if (!isValid) {
    return res.status(400).json(errors);
  }

  try {
    const company = await Company.findByIdAndUpdate(
      req.user.company,
      { $set: req.body },
      { new: true }
    );
    
    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get company payday
// @route   GET /api/company/payday
// @access  Private (Admin, HR, Employee)
exports.getPayday = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company, 'payDay');
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    
    res.json({ payDay: company.payDay });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
=======
const Employee = require('../models/user.js');
const Payrun = require('../models/Payrun.js');
const AuditLog = require('../models/AuditLog');
const mongoose = require('mongoose');

const getCompanies = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      riskLevel,
      isActive,
      country
    } = req.query;

    const query = {};

    // Permission-based filtering
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type)) {
      query._id = req.user.company;
    }

    // Advanced search filters
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { legalName: { $regex: search, $options: 'i' } },
        { taxNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (riskLevel) {
      query.riskLevel = riskLevel;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    if (country) {
      query.country = country;
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const companies = await Company.find(query)
      .populate('createdBy', 'profile firstName lastName email')
      .select('+riskScore +riskLevel +lastRiskAssessment')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sort);

    const total = await Company.countDocuments(query);

    // Get aggregated risk statistics
    const riskStats = await Company.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$riskLevel',
          count: { $sum: 1 },
          avgRiskScore: { $avg: '$riskScore' }
        }
      }
    ]);

    res.json({
      companies,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      riskStats,
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch companies', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('createdBy', 'profile firstName lastName email')
      .select('+riskScore +riskHistory +transactionStats');

    if (!company) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    // Enhanced permission check
    if (!['SUPER-ADMIN', 'ADMIN'].includes(req.user.type) && 
        company._id.toString() !== req.user.company.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied: You do not have permission to view this company' 
      });
    }

    // Log the access
    await AuditLog.create({
      action: 'company_viewed',
      user: req.user._id,
      company: company._id,
      ipAddress: req.ip,
      details: { companyId: company._id }
    });

    res.json({ 
      success: true,
      company 
    });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch company', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const createCompany = async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();

    if (req.user.type !== 'SUPER-ADMIN') {
      return res.status(403).json({ 
        success: false,
        message: 'Only super admins can create companies' 
      });
    }

    // Validate required fields
    const requiredFields = ['name', 'legalName', 'taxNumber', 'country'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Check for duplicate tax number
    const existingCompany = await Company.findOne({ 
      taxNumber: req.body.taxNumber 
    }).session(session);

    if (existingCompany) {
      await session.abortTransaction();
      return res.status(409).json({
        success: false,
        message: 'Company with this tax number already exists'
      });
    }

    const companyData = {
      ...req.body,
      createdBy: req.user._id,
      riskScore: 0,
      riskLevel: 'low',
      lastRiskAssessment: new Date()
    };

    const company = new Company(companyData);
    await company.save({ session });

    // Create audit log
    await AuditLog.create([{
      action: 'company_created',
      user: req.user._id,
      company: company._id,
      ipAddress: req.ip,
      details: {
        companyId: company._id,
        companyName: company.name,
        fields: Object.keys(req.body)
      }
    }], { session });

    await session.commitTransaction();

    res.status(201).json({ 
      success: true,
      message: 'Company created successfully', 
      company 
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Create company error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({ 
      success: false,
      message: 'Failed to create company', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  } finally {
    session.endSession();
  }
};

const updateCompany = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const company = await Company.findById(req.params.id).session(session);
    if (!company) {
      await session.abortTransaction();
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    // Enhanced permission check
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type) && 
        company._id.toString() !== req.user.company.toString()) {
      await session.abortTransaction();
      return res.status(403).json({ 
        success: false,
        message: 'Access denied: You do not have permission to update this company' 
      });
    }

    // Prevent super admin only fields from being modified by admins
    if (req.user.type !== 'SUPER-ADMIN') {
      const superAdminFields = ['taxNumber', 'legalName', 'isActive'];
      superAdminFields.forEach(field => {
        if (req.body[field] !== undefined) {
          delete req.body[field];
        }
      });
    }

    // Track changes for audit log
    const changes = {};
    Object.keys(req.body).forEach(key => {
      if (company[key] !== req.body[key]) {
        changes[key] = {
          from: company[key],
          to: req.body[key]
        };
      }
    });

    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      { 
        $set: req.body,
        $currentDate: { updatedAt: true }
      },
      { 
        new: true, 
        runValidators: true,
        session 
      }
    ).select('+riskScore +riskHistory');

    // Create audit log if changes were made
    if (Object.keys(changes).length > 0) {
      await AuditLog.create([{
        action: 'company_updated',
        user: req.user._id,
        company: company._id,
        ipAddress: req.ip,
        details: {
          companyId: company._id,
          changes: changes,
          updatedFields: Object.keys(changes)
        }
      }], { session });
    }

    await session.commitTransaction();

    res.json({ 
      success: true,
      message: 'Company updated successfully', 
      company: updatedCompany,
      changes: Object.keys(changes)
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Update company error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({ 
      success: false,
      message: `Failed to update company: ${error.message}`, 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  } finally {
    session.endSession();
  }
};

const getCompanyStats = async (req, res) => {
  try {
    const companyId = req.params.id;

    // Check permission
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type) && 
        companyId !== req.user.company.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    const [
      employeeCount,
      payrunCount,
      recentPayrun,
      riskStats,
      financialStats
    ] = await Promise.all([
      // Employee count
      Employee.countDocuments({ 
        company: companyId, 
        isActive: true 
      }),

      // Payrun count
      Payrun.countDocuments({ company: companyId }),

      // Recent payrun
      Payrun.findOne({ company: companyId })
        .sort({ createdAt: -1 })
        .select('status totals payPeriod createdAt')
        .lean(),

      // Risk statistics
      Company.findById(companyId)
        .select('riskScore riskLevel riskHistory lastRiskAssessment')
        .lean(),

      // Financial statistics (from payruns)
      Payrun.aggregate([
        { $match: { company: new mongoose.Types.ObjectId(companyId) } },
        {
          $group: {
            _id: null,
            totalProcessed: { $sum: '$totals.totalNet' },
            averagePayrun: { $avg: '$totals.totalNet' },
            completedPayruns: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            }
          }
        }
      ])
    ]);

    const stats = {
      employeeCount,
      payrunCount,
      recentPayrun,
      riskLevel: riskStats?.riskLevel || 'low',
      riskScore: riskStats?.riskScore || 0,
      lastRiskAssessment: riskStats?.lastRiskAssessment,
      financial: financialStats[0] || {
        totalProcessed: 0,
        averagePayrun: 0,
        completedPayruns: 0
      }
    };

    res.json({ 
      success: true,
      stats 
    });
  } catch (error) {
    console.error('Get company stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch company statistics', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getCompanyRiskHistory = async (req, res) => {
  try {
    const companyId = req.params.id;
    const { limit = 20, page = 1 } = req.query;

    // Check permission
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type) && 
        companyId !== req.user.company.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    const company = await Company.findById(companyId)
      .select('riskHistory')
      .slice('riskHistory', [-(limit * page), limit * page]);

    if (!company) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    res.json({ 
      success: true,
      riskHistory: company.riskHistory.reverse(),
      total: company.riskHistory.length
    });
  } catch (error) {
    console.error('Get company risk history error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch risk history', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const updateCompanyRiskSettings = async (req, res) => {
  try {
    const companyId = req.params.id;
    const { fraudDetection } = req.body;

    // Only admins and super admins can update risk settings
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type)) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    const company = await Company.findByIdAndUpdate(
      companyId,
      { 
        $set: { 
          'payrollSettings.fraudDetection': fraudDetection 
        } 
      },
      { new: true, runValidators: true }
    ).select('payrollSettings.fraudDetection');

    if (!company) {
      return res.status(404).json({ 
        success: false,
        message: 'Company not found' 
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'risk_settings_updated',
      user: req.user._id,
      company: companyId,
      ipAddress: req.ip,
      details: { fraudDetection }
    });

    res.json({ 
      success: true,
      message: 'Risk settings updated successfully',
      fraudDetection: company.payrollSettings.fraudDetection
    });
  } catch (error) {
    console.error('Update risk settings error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update risk settings', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  getCompanyStats,
  getCompanyRiskHistory,
  updateCompanyRiskSettings
>>>>>>> main
};