const User = require("../models/user");
const Company = require('../models/Company');
const PayrollCalculator = require('../services/payrollCalculator');
const taxUtils = require('../utils/taxUtils');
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
      type: { $regex: type, $options: "i" },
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

  const { emails: emailData, type} = req.body;

  let emailList = emailData?.emails;
  
  if (typeof emailList === 'string') {
    emailList = [emailList];
  }

  if (!emailList || emailList.length === 0) {
    return res.status(400).send("No valid emails provided.");
  }

  try {
    res.status(201).send("Invitation email sent!");

    const emailPromises = emailList.map(async (email) => {
      try {
        const newInvitation = new Invitation({
          type,
          email
        });
        await newInvitation.save(); 

        await sendEmail(
          email,
          `Invite to create an account for ${process.env.COMPANY_NAME}`,
          EmployeeEmailVerificationTemplate(email)
        );
      } catch (err) {
        routeErrors(res, err, `Error sending invitation to ${email}: `);
      }
    });

    await Promise.all(emailPromises);

  } catch (error) {
    routeErrors(res, error, "Unable to invite user!");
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

  // Handle avatar update
  if (req.file) req.body.avatar = newFilePaths(req.file);
  const oldImage = userExists?.avatar;

  const companySettings = await Company.findOne({});
  let payrollCalculation = null;

  const newSalaryInput = req.body.salary;
  const oldSalary = userExists.salary;

  const isSalaryChanged = newSalaryInput &&
    (
      parseFloat(newSalaryInput.baseSalary) !== oldSalary?.baseSalary ||
      parseFloat(newSalaryInput.bonus) !== oldSalary?.bonus ||
      parseFloat(newSalaryInput.overtime) !== oldSalary?.overtime
    );

  const deductionSettingChanged = Object.keys(req.body).some(key =>
    key.includes('Enabled') && req.body[key] !== companySettings?.[key]
  );

  const shouldRecalculate = isSalaryChanged || deductionSettingChanged;

  if (shouldRecalculate && companySettings) {
    const baseSalary = parseFloat(newSalaryInput?.baseSalary || oldSalary?.baseSalary || 0);
    const bonus = parseFloat(newSalaryInput?.bonus || oldSalary?.bonus || 0);
    const overtime = parseFloat(newSalaryInput?.overtime || oldSalary?.overtime || 0);

    const grossSalary = baseSalary + bonus + overtime;

    payrollCalculation = PayrollCalculator.calculatePayroll(
      grossSalary,
      companySettings.toObject(),
      userExists.salary?.payrollCalculation
    );

    // === Tax calculation from taxUtils ===
    const annualSalary = baseSalary * 12;
    const taxInfo = await taxUtils.calculateTax(annualSalary, 'individuals');

    console.log("taxInfo :", taxInfo)

    req.body.salary = {
      baseSalary,
      bonus,
      overtime,
      deductions: payrollCalculation.deductions,
      netSalary: payrollCalculation.netSalary - taxInfo.monthlyTax,
      payrollCalculation,
    };

    req.body.taxInformation = {
      ...userExists.taxInformation.toObject?.() || {},
      taxRate: taxInfo.effectiveRate,
      monthlyTax: taxInfo.monthlyTax,
      taxAmount: taxInfo.taxAmount,
    };    

    if (payrollCalculation.requiresRecalculation) {
      req.body.requiresPayrollReview = true;
    }
  }

  // Apply updates
  Object.keys(req.body).forEach((key) => {
    userExists[key] = req.body[key];
  });

  try {
    const updatedUser = await userExists.save();
    if (req.file) deleteFiles(oldImage);

    const response = updatedUser._doc;
    delete response.password;

    if (payrollCalculation) {
      response.payrollCalculation = payrollCalculation;
    }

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

module.exports = {
  getUser,
  addUser,
  deleteUser,
  updateUser,
  getUsers,
  InviteUser,
  authenticateUser,
};
