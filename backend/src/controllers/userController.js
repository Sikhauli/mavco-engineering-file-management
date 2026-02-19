const User = require("../models/user");
const Company = require('../models/Company');
const PayrollCalculator = require('../services/payrollCalculator');
const taxUtils = require('../utils/taxUtils');
const Payslip = require("../models/Payslip");
const Invitation = require("../models/userInvitation")
const bcrypt = require("bcrypt");
const {
  USERS,
  BCRYPT_SALT,
} = require("../utils/constants");
const JWT = require("jsonwebtoken");
const passwordGenerator = require("generate-password");
const { routeErrors, documentExists, decrypt, sendCookie, createToken } = require("../helpers/helper");
const { newFilePaths, deleteFiles } = require("../utils/filehandler");
const sendEmail = require("../utils/emailHandler");
const { newPasswordTemplate } = require("../utils/emailTemplate");
const { adminEmailVerificationTemplate, EmployeeEmailVerificationTemplate } = require("../utils/emailTemplate");

require("dotenv").config();

const getUsers = async (req, res) => {
  const page = req.query.page ? Number(req.query.page) - 1 : 0;
  const keyword = req.query.keyword || "";
  const type = req.query?.type || "";
  const status = req.query?.status || "";
  const dataPerPage = req.query.dataPerPage
    ? Number(req.query.dataPerPage)
    : 10;

  try {
    const filters = {
      type: {
        $ne: "SUPER-ADMIN",
        ...(type && { $regex: type, $options: "i" })
      },
      status: { $regex: status, $options: "i" },
      $or: [
        { firstName: { $regex: keyword, $options: "i" } },
        { lastName: { $regex: keyword, $options: "i" } },
        { employeeNumber: { $regex: keyword, $options: "i" } },
        { status: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
        { permission: { $regex: keyword, $options: "i" } },
      ],
    };
    
    const numUsers = await User.countDocuments(filters);

    const users = await User.find(filters)
      .skip(page * dataPerPage)
      .limit(dataPerPage)
      .sort({ createdAt: -1 });

    res.send({ users, numUsers });
  } catch (error) {
    routeErrors(res, error, "Unable to get users!");
  }
};

const InviteUser = async (req, res) => {

  const { emails: emailData, type } = req.body;

  let emailList = emailData?.emails;

  if (typeof emailList === "string") {
    emailList = [emailList];
  }

  if (!emailList || emailList.length === 0) {
    return res.status(400).send("No valid emails provided.");
  }

  try {
    // First, check for duplicates across all emails before processing any
    const normalizedEmails = emailList.map(email => email.toLowerCase().trim());
    
    // Find existing invitations for ALL emails in one query (more efficient)
    const existingInvitations = await Invitation.find({ 
      email: { $in: normalizedEmails }
    });
    
    // Create a Set of existing emails for fast lookup
    const existingEmailsSet = new Set(
      existingInvitations.map(inv => inv.email.toLowerCase())
    );
    
    // Find duplicates
    const duplicateEmails = normalizedEmails.filter(email => 
      existingEmailsSet.has(email.toLowerCase())
    );
    
    // If ALL emails are duplicates, return 409 immediately
    if (duplicateEmails.length === normalizedEmails.length) {
      return res.status(409).json({
        message: "All emails already have existing invitations",
        duplicates: duplicateEmails,
      });
    }

    // Filter out duplicate emails
    const uniqueEmails = normalizedEmails.filter(email => 
      !existingEmailsSet.has(email.toLowerCase())
    );

    // If there were duplicates in the request, we'll note them
    const hasDuplicates = duplicateEmails.length > 0;

    const emailPromises = uniqueEmails.map(async (email) => {

      try {
        const newInvitation = new Invitation({
          type,
          email,
        });
        await newInvitation.save();

        await sendEmail(
          email,
          `Invite to create an account for ${process.env.COMPANY_NAME}`,
          EmployeeEmailVerificationTemplate(email)
        );

        return { 
          email, 
          status: "success",
          invitationId: newInvitation._id 
        };
      } catch (err) {
        console.error(`Error sending invitation to ${email}:`, err);
        
        // Handle MongoDB duplicate key error (in case of race condition)
        if (err.code === 11000) {
          return { 
            email, 
            status: "duplicate", 
            error: `Invitation already exists for ${email}`,
            duplicate: true
          };
        }
        
        return { 
          email, 
          status: "failed", 
          error: err.message 
        };
      }
    });

    const results = await Promise.all(emailPromises);

    // Categorize results
    const successful = results.filter(result => result.status === "success");
    const failed = results.filter(result => result.status === "failed");
    const lateDuplicates = results.filter(result => result.status === "duplicate");
    
    // Combine all duplicates (from initial check and race condition duplicates)
    const allDuplicates = [
      ...duplicateEmails.map(email => ({ 
        email, 
        status: "duplicate", 
        error: `Invitation already exists for ${email}`,
        duplicate: true 
      })),
      ...lateDuplicates
    ];

    // Build response based on the outcome
    if (successful.length === 0 && allDuplicates.length > 0 && failed.length === 0) {
      // Only duplicates, nothing succeeded
      return res.status(409).json({
        message: "All provided emails already have invitations",
        total: emailList.length,
        duplicates: allDuplicates.map(d => d.email),
        details: allDuplicates
      });
    }

    const response = {
      message: "Invitation processing completed",
      summary: {
        totalRequested: emailList.length,
        successful: successful.length,
        duplicates: allDuplicates.length,
        failed: failed.length,
      },
      successful: successful.map(s => ({ 
        email: s.email, 
        invitationId: s.invitationId 
      })),
    };

    // Add duplicates to response if any
    if (allDuplicates.length > 0) {
      response.duplicates = allDuplicates.map(d => ({ 
        email: d.email, 
        error: d.error 
      }));
    }

    // Add failures to response if any
    if (failed.length > 0) {
      response.failed = failed.map(f => ({ 
        email: f.email, 
        error: f.error 
      }));
    }

    // Determine status code
    let statusCode = 201; // Default: Created
    
    if (failed.length > 0) {
      statusCode = 207; // Multi-status
    } else if (allDuplicates.length > 0 && successful.length > 0) {
      statusCode = 200; // OK with duplicates noted
    } else if (allDuplicates.length > 0) {
      statusCode = 409; // Conflict (only duplicates)
    }

    return res.status(statusCode).json(response);

  } catch (error) {
    console.error("Unable to invite user!", error);
    return res.status(500).json({
      error: "Unable to invite user!",
      message: error.message,
    });
  }
};

const addUser = async (req, res) => {
  const {email, password } = req.body;

  try {
    const existingInvitation = await Invitation.findOne({ email: email });

    if (!existingInvitation) {
      return res.status(400).send("Invitation does not exist with this company.");
    }

    const existingUser = await User.findOne(
      { 
        email: existingInvitation.email 
      });

    if (existingUser) {
      return res.status(400).send("User already exists with this email.");
    }

    const statusType = existingInvitation.type === 'EMPLOYEE' ? 'PENDING' : 'ACTIVE';
    const permissionStatus = existingInvitation.type === 'ADMIN' ? 'READ-WRITE' : 'READ-ONLY';

    // Hash the password
    const salt = await bcrypt.genSalt(BCRYPT_SALT);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      ...req.body,
      password: hashedPassword,
      status: statusType,
      permission: permissionStatus,
      type: existingInvitation.type,
      email: existingInvitation.email,
      loginAttempts: 0,
    });

    await newUser.save();

    const token = createToken(newUser, newUser.type?.toLowerCase());
    sendCookie(res, token);

    const { password: _, ...userWithoutPassword } = newUser._doc;
    res.status(201).send(userWithoutPassword);
  } catch (error) {
    routeErrors(res, error, "Unable to create account!");
  }
};

const getUser = (req, res) => {
  User.findById(req.params.id)
    .then((response) => {
      //leave out password
      const { password, ...others } = response._doc;
      res.send(others);
    })
    .catch((error) => {
      routeErrors(res, error, "Unable to get user!");
    });
};

const updateUser = async (req, res) => {
  const userExists = await documentExists(res, req.params.id, User);
  if (!userExists) return routeErrors(res, "", "User does not exist.");
   console.log("Yes, we here")
  // Handle avatar update
  if (req.file) req.body.avatar = newFilePaths(req.file);
  const oldImage = userExists?.avatar;

  // Apply updates
  Object.keys(req.body).forEach((key) => {
    userExists[key] = req.body[key];
  });

  try {
    const updatedUser = await userExists.save();
    if (req.file) deleteFiles(oldImage);

    const response = updatedUser._doc;
    delete response.password;

    res.send(response);
  } catch (error) {
    routeErrors(res, error, "Unable to update user!");
  }
};

const deleteUser = async (req, res) => {
  //Check if document exists
  const userExists = await documentExists(res, req.params.id, User);
  if (!userExists) return routeErrors(res, "", "User does not exist.");
  const oldImage = userExists?.avatar;

  User.findByIdAndDelete(req.params.id)
    .then((result) => {
      if (oldImage) deleteFiles(oldImage);
      res.send("User deleted!");
    })
    .catch((error) => {
      routeErrors(res, error, "Unable to delete user!");
    });
};

const getEmployeePayslips = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check permission
    if (employee.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { page = 1, limit = 12 } = req.query;
    
    const payslips = await Payslip.find({ employee: req.params.id })
      .populate('payrun')
      .sort({ 'period.startDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payslip.countDocuments({ employee: req.params.id });

    res.json({
      payslips,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// for data persistance
const authenticateUser = async (req, res) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(401).send("Session expired.");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) {
        return res.status(402).send("Access Denied!");
      }

      if (
        decoded.type !== USERS.ADMIN &&
        decoded.type !== USERS.SUPER_ADMIN &&
        decoded.type !== USERS.EMPLOYEE
      ) {
        return res.status(403).send("Access denied.");
      }

      req.user = decoded;
    });

    const loggedInUser = await User.findById(req.user?._id)

    const { password, ...others } = loggedInUser?._doc;
    res.send(others);
  } catch (error) {
    routeErrors(res, error, "User authentication failed!");
  }
};

const updateUserPayrollData = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const {
      basicSalary,
      salaryType,
      paymentMethod,
      housingAllowance,
      transportAllowance,
      mealAllowance,
      otherAllowance,
      taxDeduction,
      uifDeduction,
      sdlDeduction,
      pensionDeduction,
      otherDeduction,
      bankName,
      accountNumber,
      branchCode,
      accountType,
      taxNumber,
      taxStatus,
      uifExempt,
      sdlExempt,
      payrollFrequency,
      startDate
    } = req.body;

    // Update employment details
    if (basicSalary !== undefined) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.salary = Number(basicSalary);
    }
    
    if (salaryType) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.salaryType = salaryType;
    }

    if (startDate) {
      user.employmentDetails.startDate = startDate;
    }
    
    if (paymentMethod) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.paymentMethod = paymentMethod;
    }
    
    if (payrollFrequency) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.payrollFrequency = payrollFrequency;
    }

    // Update bank details
    if (bankName || accountNumber || branchCode || accountType) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.bankDetails = {
        bankName: bankName || user.employmentDetails.bankDetails?.bankName,
        accountNumber: accountNumber || user.employmentDetails.bankDetails?.accountNumber,
        branchCode: branchCode || user.employmentDetails.bankDetails?.branchCode,
        accountType: accountType || user.employmentDetails.bankDetails?.accountType
      };
    }

    // Update tax details
    if (taxNumber || taxStatus || uifExempt !== undefined || sdlExempt !== undefined) {
      user.taxDetails = user.taxDetails || {};
      if (taxNumber) user.taxDetails.taxNumber = taxNumber;
      if (taxStatus) user.taxDetails.taxStatus = taxStatus;
      if (uifExempt !== undefined) user.taxDetails.uifExempt = Boolean(uifExempt);
      if (sdlExempt !== undefined) user.taxDetails.sdlExempt = Boolean(sdlExempt);
    }

    // Update allowances and deductions (store as additional data)
    if (housingAllowance !== undefined || transportAllowance !== undefined || 
        mealAllowance !== undefined || otherAllowance !== undefined) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.allowances = {
        housing: Number(housingAllowance || 0),
        transport: Number(transportAllowance || 0),
        meal: Number(mealAllowance || 0),
        other: Number(otherAllowance || 0)
      };
    }

    if (taxDeduction !== undefined || uifDeduction !== undefined || 
        sdlDeduction !== undefined || pensionDeduction !== undefined || 
        otherDeduction !== undefined) {
      user.employmentDetails = user.employmentDetails || {};
      user.employmentDetails.deductions = {
        tax: Number(taxDeduction || 0),
        uif: Number(uifDeduction || 0),
        sdl: Number(sdlDeduction || 0),
        pension: Number(pensionDeduction || 0),
        other: Number(otherDeduction || 0)
      };
    }

    await user.save();

    const { password, ...userResponse } = user.toObject();
    res.json({
      message: 'Payroll data updated successfully',
      user: userResponse
    });

  } catch (error) {
    console.error('Error updating user payroll data:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getUser,
  addUser,
  deleteUser,
  updateUser,
  getUsers,
  InviteUser,
  updateUserPayrollData,
  getUsers,
  InviteUser,
  getEmployeePayslips,
  authenticateUser,
};
