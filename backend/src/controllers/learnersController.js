const Learner = require("../models/learner");
const User = require("../models/user");
const RecruitmentApplication = require("../models/RecruitmentApplication.model")
const { generateExcelFromLearners, parseExcelAndSave } = require('../services/LearnerServices')
const { sendCookie, createToken, routeErrors } = require("../helpers/helper");
const { forgotPasswordEmailVerificationTemplate } = require("../utils/emailTemplate");
const sendEmail = require('../utils/emailHandler')
const bcrypt = require("bcrypt");
const {
    BCRYPT_SALT,
  } = require("../utils/constants");

const jwt = require('jsonwebtoken');

require("dotenv").config();

const getLearners = async (req, res) => {
  const page = req.query.page ? Number(req.query.page) - 1 : 0;
  const keyword = req.query.keyword || "";
  const type = req.query?.type || "";
  const status = req.query?.status || "";
  const dataPerPage = req.query.dataPerPage
    ? Number(req.query.dataPerPage)
    : 10;

  try {
    const filters = {
      $and: [
        { type: { $regex: type, $options: "i" } },
        // Add any exclusions if needed here
      ],
      status: { $regex: status, $options: "i" },
      $or: [
        { firstName: { $regex: keyword, $options: "i" } },
        { lastName: { $regex: keyword, $options: "i" } },
        { learnerId: { $regex: keyword, $options: "i" } },  // adjust field names accordingly
        { status: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
      ],
    };

    const numLearners = await Learner.countDocuments(filters);

    const learners = await Learner.find(filters)
      .populate("editor")
      .skip(page * dataPerPage)
      .limit(dataPerPage)
      .sort({ createdAt: -1 });

    res.send({ learners, numLearners });
  } catch (error) {
    routeErrors(res, error, "Unable to get learners!");
  }
};

async function uploadLearners(req, res) {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    try {
      const editorId = req.body.editor
      await parseExcelAndSave(req.file.buffer, editorId);
      res.json({ message: "Learners uploaded successfully!" });
    } catch (error) {
      routeErrors(res, error)
    }
}

async function InitiateLearner(req, res) {
  try {
    const { idNumber, phoneNumber, email, address, nextOfKin } = req.body;

    // Validation (same as before)
    if (!idNumber || !phoneNumber || !email || !address || !nextOfKin?.name || !nextOfKin?.phoneNumber) {
      return res.status(400).json({
        message: "ID number, phone, email, address, and nextOfKin (name & phone) are required"
      });
    }

    if (email) {
        const learnerExists = await Learner.findOne({ email });
        const userExists = await User.findOne({ email });

        if (learnerExists || userExists) {
            return res.status(400).json({ message: "Email already exists and used in the system" });
        }
    }

    const existingLearner = await Learner.findOne({ idNumber });
    if (!existingLearner) {
      return res.status(404).json({ 
        message: "No learner found with this ID number" 
      });
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000);
    const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000);

    // Create a signed token with the verification data
    const verificationToken = jwt.sign({
      learnerId: existingLearner._id,
      updateData: { phoneNumber, email, address, nextOfKin },
      verificationCode,
      verificationExpiry: verificationExpiry.getTime() // Store as timestamp
    }, process.env.ACCESS_TOKEN, { expiresIn: '10m' });

    await sendEmail(
      email,
      "Email verification",
      forgotPasswordEmailVerificationTemplate(verificationCode, verificationExpiry)
    );

    res.status(200).json({ 
      message: "Verification code sent to registered email",
      nextStep: "Submit verification code to /verify-learner-update",
      verificationToken // Client will need to send this back
    });
  
  } catch (error) {
    routeErrors(res, error, "Learner update initiation failed");
  }
};

async function verifyLearnerUpdate(req, res) {
 try {
    const { verificationCode, verificationToken } = req.body;

    // Verify the token
    const decoded = jwt.verify(verificationToken, process.env.ACCESS_TOKEN);
    const { 
    verificationCode: storedCode, 
    verificationExpiry 
    } = decoded;

    // Check expiry (convert timestamp back to Date)
    if (new Date() > new Date(verificationExpiry)) {
    return res.status(401).json({ 
        message: "Verification code has expired. Please try again." 
    });
    }

    if (String(verificationCode) !== String(storedCode)) {
    return res.status(401).json({ 
        message: "Invalid verification code" 
    });
    }

    // Return success without updating the learner
    res.status(200).json({
    message: "Verification successful. Please set your password to complete registration.",
    nextStep: "Submit password to /complete-learner-update"
    });

 } catch (error) {
   routeErrors(res, error, "Learner verification failed");
 }
}

async function completeLearnerUpdate(req, res) {
  try {
    const { verificationToken, password } = req.body;

    // Verify the token
    const decoded = jwt.verify(verificationToken, process.env.ACCESS_TOKEN);
    const { 
      learnerId, 
      updateData, 
      verificationExpiry 
    } = decoded;

    // Check if token is expired
    if (new Date() > new Date(verificationExpiry)) {
      return res.status(401).json({ 
        message: "Verification token has expired. Please start the process again." 
      });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(BCRYPT_SALT);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update learner with all details including password
    const updatedLearner = await Learner.findByIdAndUpdate(
      learnerId,
      { 
        $set: {
          phoneNumber: updateData.phoneNumber,
          email: updateData.email,
          address: updateData.address,
          nextOfKin: {
            name: updateData.nextOfKin.name,
            phoneNumber: updateData.nextOfKin.phoneNumber
          },
          password: hashedPassword,
          status: 'active',
          verified: true 
        } 
      },
      { new: true, runValidators: true }
    );

    const token = createToken(updatedLearner, updatedLearner.type?.toLowerCase());
    sendCookie(res, token);
    const { password: _, ...others } = updatedLearner._doc;
    res.status(200).json({
      ...others,
      message: "Learner account setup completed successfully",
    });

  } catch (error) {
    routeErrors(res, error, "Learner completion failed");
  }
}

// Register a new learner from accepted application
async function registerLearner(req, res) {
  try {
    const {
      applicationId,
      learnerName,
      otherNames,
      surname,
      idNumber,
      dateOfBirth,
      gender,
      citizenship,
      race,
      pwd,
      municipality,
      agreementRegistrationDate,
      agreementCompletionDate,
      email,
      phoneNumber,
      physicalAddress,
      nextOfKin,
      nextOfKinContact,
      tradeDescription,
      ofoCode,
      seta,
      knowledgeProvider,
      knowledgeAccreditation,
      practicalProvider,
      practicalAccreditation,
      leadEmployer,
      learnerPermanentlyEmployed,
      registeredBy
    } = req.body;

    // Check if application exists
    const application = await RecruitmentApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if application is accepted
    if (application.applicationStatus !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Application must be accepted before registration'
      });
    }

    // Check if learner already exists with this ID
    const existingLearner = await Learner.findOne({ idNumber });
    if (existingLearner) {
      return res.status(400).json({
        success: false,
        message: 'Learner with this ID number already exists'
      });
    }

    // Create learner
    const learnerData = {
      // Personal Information
      learnerName,
      otherNames: otherNames || '',
      surname,
      idNumber,
      dateOfBirth: new Date(dateOfBirth),
      gender: gender.toUpperCase(),
      citizenship: citizenship || 'South African',
      race,
      pwd: pwd || 'None',
      municipality,
      
      // Contact Information
      email,
      phoneNumber,
      address: {
        street: physicalAddress || '',
        city: '',
        province: '',
        zipCode: ''
      },
      
      // Next of Kin
      nextOfKin: {
        name: nextOfKin || '',
        phoneNumber: nextOfKinContact || ''
      },
      
      // Trade Information
      tradeDescription,
      ofoCode,
      seta: seta || 'CETA',
      
      // Provider Information
      knowledgeProvider: knowledgeProvider || 'Mavco Engineering',
      knowledgeAccreditation: knowledgeAccreditation || '07-QCTO/SDP100223091732',
      practicalProvider: practicalProvider || 'Mavco Engineering',
      practicalAccreditation: practicalAccreditation || '07-QCTO/SDP100223091732',
      leadEmployer: leadEmployer || 'Mavco Engineering',
      employerApprovalNumber: '',
      
      // Employment
      learnerPermanentlyEmployed: learnerPermanentlyEmployed || 'No',
      
      // Agreement Dates
      agreementRegistrationDate: new Date(agreementRegistrationDate),
      agreementCompletionDate: new Date(agreementCompletionDate),
      
      // Default password (ID number)
      password: await bcrypt.hash(String(idNumber), BCRYPT_SALT),
      type: 'LEARNER',
      status: 'PENDING',
      editor: application?.editor,
      verified: false,
      loginAttempts: 0
    };

    const learner = new Learner(learnerData);
    await learner.save();

    // Update application to mark as registered
    application.learnerRegistered = true;
    application.learnerId = learner._id;
    await application.save();

    res.status(201).json({
      success: true,
      message: 'Learner registered successfully',
      data: {
        learner: {
          id: learner._id,
          name: `${learnerName} ${surname}`,
          email: learner.email,
          trade: learner.tradeDescription,
          status: learner.status
        }
      }
    });

  } catch (error) {
    routeErrors(res, error);
  }
}

async function addLearner(req, res) {
    try {
        // Create a new learner
        const learner = new Learner(req.body);
        await learner.save();
        res.status(201).json(learner);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function getLearner(req, res) {
    try {
        // Fetch a single learner by ID
        const learner = await Learner.findById(req.params.id);
        if (!learner) {
            return res.status(404).json({ message: "Learner not found" });
        }
        res.status(200).json(learner);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function updateLearner(req, res) {
    try {
        // Update a learner by ID
        const learner = await Learner.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!learner) {
            return res.status(404).json({ message: "Learner not found" });
        }
        res.status(200).json(learner);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function deleteLearner(req, res) {
    try {
        // Delete a learner by ID
        const learner = await Learner.findByIdAndDelete(req.params.id);
        if (!learner) {
            return res.status(404).json({ message: "Learner not found" });
        }
        res.status(200).json({ message: "Learner deleted successfully" });
    } catch (error) {
        routeErrors(res, error);
    }
}

// In your route handler
async function exportLearners(req, res){
  try {
    const { buffer, fileName } = await generateExcelFromLearners();   
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    res.send(buffer);
    
  } catch (error) {
    res.status(500).send('Error generating Excel file');
  }
};

const updateLearnerPayrollData = async (req, res) => {
  try {
    const { id } = req.params;
    const learner = await Learner.findById(id);
    
    if (!learner) {
      return res.status(404).json({ message: 'Learner not found' });
    }
 
    const {
      stipendAmount,
      stipendType,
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
    
    // Update stipend details
    if (stipendAmount !== undefined) {
      learner.employmentDetails.stipendAmount = stipendAmount;
    }
    
    if (startDate) {
      learner.employmentDetails.startDate = startDate;
    }
    
    if (stipendType) {
      learner.stipendType = stipendType;
    }
    
    if (paymentMethod) {
      learner.paymentMethod = paymentMethod;
    }
    
    if (payrollFrequency) {
      learner.payrollFrequency = payrollFrequency;
    }

    // Update bank details
    if (bankName || accountNumber || branchCode || accountType) {
      learner.employmentDetails.bankDetails = {
        bankName: bankName || learner.employmentDetails?.bankDetails?.bankName,
        accountNumber: accountNumber || learner.employmentDetails?.bankDetails?.accountNumber,
        branchCode: branchCode || learner.employmentDetails?.bankDetails?.branchCode,
        accountType: accountType || learner.employmentDetails?.bankDetails?.accountType
      };
    }

    // Update tax details
    if (taxNumber || taxStatus || uifExempt !== undefined || sdlExempt !== undefined) {
      learner.taxDetails = learner.taxDetails || {};
      if (taxNumber) learner.taxDetails.taxNumber = taxNumber;
      if (taxStatus) learner.taxDetails.taxStatus = taxStatus;
      if (uifExempt !== undefined) learner.taxDetails.uifExempt = Boolean(uifExempt);
      if (sdlExempt !== undefined) learner.taxDetails.sdlExempt = Boolean(sdlExempt);
    }

    // Update allowances and deductions (store as additional data)
    if (housingAllowance !== undefined || transportAllowance !== undefined || 
        mealAllowance !== undefined || otherAllowance !== undefined) {
      learner.allowances = {
        housing: Number(housingAllowance || 0),
        transport: Number(transportAllowance || 0),
        meal: Number(mealAllowance || 0),
        other: Number(otherAllowance || 0)
      };
    }

    if (taxDeduction !== undefined || uifDeduction !== undefined || 
        sdlDeduction !== undefined || pensionDeduction !== undefined || 
        otherDeduction !== undefined) {
      learner.deductions = {
        tax: Number(taxDeduction || 0),
        uif: Number(uifDeduction || 0),
        sdl: Number(sdlDeduction || 0),
        pension: Number(pensionDeduction || 0),
        other: Number(otherDeduction || 0)
      };
    }

    await learner.save();

    const { password, ...learnerResponse } = learner.toObject();
    res.json({
      message: 'Learner payroll data updated successfully',
      learner: learnerResponse
    });

  } catch (error) {
    console.error('Error updating learner payroll data:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
    registerLearner,
    getLearners,
    addLearner,
    verifyLearnerUpdate,
    InitiateLearner,
    completeLearnerUpdate,
    getLearner,
    updateLearner,
    updateLearnerPayrollData,
    deleteLearner,
    uploadLearners,
    exportLearners
  };