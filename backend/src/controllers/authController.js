const bcrypt = require("bcrypt");
const Otp = require("../models/Otp");
const User = require("../models/user");
const Learner = require('../models/learner')
const JWT = require("jsonwebtoken");
const codeGenerator = require("generate-password");
const EmailVerification = require("../models/EmailVerification");
const { sendCookie, createToken, routeErrors, documentExists, generateOtp } = require("../helpers/helper");
const sendEmail = require("../utils/emailHandler");
const { emailVerificationTemplate, forgotPasswordEmailVerificationTemplate, minimalOtpTemplate } = require("../utils/emailTemplate");
const {
  USERS,
  MAX_LOGIN_ATTEMPTS,
  MAX_CONFIRM_EMAIL_ATTEMPTS,
  BCRYPT_SALT,
} = require("../utils/constants");

require("dotenv").config();


const verifyEmail = async (req, res) => {
  try {
    const { emails, companyCode } = req.body;

    if (!Array.isArray(emails) || emails.length === 0) {
      return res.status(400).send("No valid emails provided.");
    }

    for (const email of emails) {
      const user = await User.findOne({ email });

      if (user?.status?.toLowerCase() === "blocked") {
        return res
          .status(403)
          .send(
            `This email is blocked from proceeding with email verification process. Contact ${process.env.COMPANY_NAME} for help.`
          );
      }

      const hashedCompanyCode = await bcrypt.hash(companyCode, BCRYPT_SALT);
      await sendEmail(
        email,
        `Invited to create an account by ${process.env.COMPANY_NAME}`,
        emailVerificationTemplate(hashedCompanyCode, "10 minutes")
      );
    }

    return res.send(
      `Email is successfully sent to provided emails.`
    );
  } catch (error) {
    routeErrors(res, error, "Unable to send an email.");
  }
};

const emailVerification = async (req, res) => {
  try {
    const code = codeGenerator.generate({
      length: 6,
      numbers: true,
    });

    const expiryCode = JWT.sign({ code }, process.env.ACCESS_TOKEN, {
      expiresIn: "10m",
    });

    const user = await EmailVerification.findOne({
      email: req.body.email,
    });

    if (user?.status?.toLowerCase() === "blocked") {
      return res
        .status(403)
        .send(
          `This email is blocked from proceeding with email verification process. Contact ${process.env.COMPANY_NAME} for help.`
        );
    }

    if (user) {
      const count = user?.numAttempts + 1;
      const data =
        count > MAX_CONFIRM_EMAIL_ATTEMPTS
          ? { status: "blocked" }
          : { numAttempts: count, code: expiryCode };

      await EmailVerification.findByIdAndUpdate(user?._id, data, { new: true });
    }

    if (!user) {
      const newRecord = new EmailVerification({
        email: req.body.email,
        code: expiryCode,
      });
      await newRecord.save();
    }

    if (user) {
      user.code = expiryCode;
      await user.save();
    }

    await sendEmail(
      req.body.email,
      "Email verification",
      forgotPasswordEmailVerificationTemplate(code, "10 minutes")
    );

    return res.send(
      `Verification code is successfully sent to ${req.body?.email}.`
    );
  } catch (error) {
    routeErrors(res, error, "Unable to send an email.");
  }
};

const confirmVerificationCode = async (req, res) => {
  try {
    const user = await EmailVerification.findOne({
      email: req.body.email,
    });

    if (!user)
      return res.send(`No valid Verification code sent to your email.`);

    JWT.verify(user?.code, process.env.ACCESS_TOKEN, async (err, decoded) => {
      if (err) return res.status(402).send("Invalid Varification code.");

      if (req.body?.code === decoded?.code) {
        await EmailVerification.findByIdAndDelete(user?._id);
        return res.send({ code: decoded?.code });
      } else {
        return res.status(402).send("Invalid Varification code.");
      }
    });
  } catch (error) {
    routeErrors(res, error, "Unable to confirm the varification code.");
  }
};

const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      email: req.body.email,
    });

    if (!user)
      return res.status(401).send("No account exists with this email.");

    if (user?.status?.toLowerCase() === "blocked")
      return res
        .status(401)
        .send(
          `Your account is blocked. Contact ${process.env.COMPANY_NAME} for help.`
        );

    if (user?.status?.toLowerCase() === "suspended")
      return res
        .status(401)
        .send(
          `Your account is suspended. Contact ${process.env.COMPANY_NAME} for help or wait for the suspension lift.`
        );    

    //Generate hashed password
    const salt = await bcrypt.genSalt(BCRYPT_SALT);
    const hashedpassword = await bcrypt.hash(req.body.password, salt);
    req.body.password = hashedpassword;

    await User.findByIdAndUpdate(
      user?._id,
      { password: req.body.password },
      { new: true }
    );

    res.send("password updated successfully.");
  } catch (error) {
    routeErrors(res, error, "Unable to update your password");
  }
};

//Update login attempts
const accessAttempts = (id, loginAttempts) => {
  User.findByIdAndUpdate(
    id,
    { loginAttempts: loginAttempts },
    { new: true }
  ).catch((error) => {
    return console.log(error?.message);
  });
};

const registerUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const employee = await User.findOne({
      email: email,
    })

    if(employee){
      return routeErrors(res, "", "User already exists with this email"); 
    }

    // Hash the password
    const salt = await bcrypt.genSalt(BCRYPT_SALT);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      ...req.body,
      password: hashedPassword,
      status: "ACTIVE",
      loginAttempts: 0,
    });

    await newUser.save();

    // Generate token
    const token = createToken(newUser, newUser.type?.toLowerCase());
    sendCookie(res, token);

    // Don't send password
    const { password: _, ...userWithoutPassword } = newUser._doc;

    res.status(201).send(userWithoutPassword);
  } catch (error) {
    routeErrors(res, error, "Unable to register user.");
  }
};

// Send OTP via email
const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).send("Email is required");
    }

    // Check if user exists (either employee or learner)
    const employee = await User.findOne({ email });
    const learner = await Learner.findOne({ email });
    const user = employee || learner;

    if (!user) {
      return res.status(404).send("No account found with this email");
    }

    // Check account status
    if (user?.status === "BLOCKED") {
      return res.status(403).send(
        `Your account is blocked. Contact ${process.env.COMPANY_NAME} for help.`
      );
    }

    if (user?.status === "SUSPENDED") {
      return res.status(403).send(
        `Your account is suspended. Contact ${process.env.COMPANY_NAME} for help.`
      );
    }

    if (user?.status === "DROPPED-OUT") {
      return res.status(403).send(
        `Your account is no longer active. Contact ${process.env.COMPANY_NAME} for help.`
      );
    }
    
    const fullName = user.learnerName && user.surname 
    ? `${user.learnerName} ${user.surname}` 
    : `${user.firstName} ${user.lastName}`;

    // Generate OTP
    const otp = generateOtp();

    // Save OTP to database (delete any existing OTP for this email)
    await Otp.deleteMany({ email });
    await Otp.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    // Send OTP via email
    await sendEmail(
      email,
      "Mavco engineering system verification",
      minimalOtpTemplate(otp, fullName)
    );

    res.status(200).send("OTP sent successfully");
  } catch (error) {
    console.error("Send OTP error:", error);
    routeErrors(res, error, "Failed to send OTP");
  }
};

// Verify OTP and login
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).send("Email and OTP are required");
    }

    // Find OTP record
    const otpRecord = await Otp.findOne({ email, otp });

    if (!otpRecord) {
      return res.status(400).send("Invalid OTP");
    }

    // Check if OTP has expired
    if (otpRecord.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).send("OTP has expired. Please request a new one.");
    }

    // Check attempts (optional - limit verification attempts)
    if (otpRecord.attempts >= 3) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).send("Too many failed attempts. Please request a new OTP.");
    }

    // Find user
    const employee = await User.findOne({ email });
    const learner = await Learner.findOne({ email });
    const user = employee || learner;

    if (!user) {
      return res.status(404).send("User not found");
    }

    // Update OTP attempts and mark as verified
    otpRecord.attempts += 1;
    await otpRecord.save();

    // Mark as verified and delete OTP (one-time use)
    await Otp.deleteOne({ _id: otpRecord._id });

    // Reset login attempts if they exist
    if (user.loginAttempts && user.loginAttempts > 0) {
      user.loginAttempts = 0;
      await user.save();
    }

    // If employee is pending, activate them
    if (!learner && user.status === "PENDING") {
      user.status = "ACTIVE";
      await user.save();
    }

    // Create token and send cookie
    const token = createToken(user, user?.type);
    sendCookie(res, token);

    // Don't send password
    const { password, ...userData } = user._doc;
    res.status(200).json(userData);
  } catch (error) {
    console.error("Verify OTP error:", error);
    routeErrors(res, error, "Login failed");
  }
};

// const login = async (req, res) => {

//   try {
//     let user; 
    
//     const employee = await User.findOne({
//       email: req.body.email,
//     })

//     const learner = await Learner.findOne({
//       email: req.body.email,
//     })

//     if (employee){
//       user = employee
//     } else if (learner){
//       user = learner
//     } else {
//       return routeErrors(res, "", "Invalid credentials.");
//     }

//     //Check if blocked
//     if (user?.status === "BLOCKED")
//       return res
//         .status(403)
//         .send(
//           `Your account is blocked. Contact ${process.env.COMPANY_NAME} for help.`
//         );

//     //Check if suspended
//     if (user?.status === "SUSPENDED")
//       return res
//         .status(403)
//         .send(
//           `Your account is suspended. Contact ${process.env.COMPANY_NAME} for help or wait for the suspension lift.`
//         );

//     //Check if dropped out
//     if (user?.status === "DROPPED-OUT")
//     return res
//       .status(403)
//       .send(
//         `Your account is suspended. Contact ${process.env.COMPANY_NAME} for help.`
//       );

//     //Check Password
//     const validpassword = await bcrypt.compare(
//       req.body.password,
//       user?.password
//     );

//     if (!validpassword) {
//       //increase login attempts
//       const loginAttempts = user?.loginAttempts + 1;
//       const numAttemptsLeft = MAX_LOGIN_ATTEMPTS - user?.loginAttempts;

//       accessAttempts(user._id, loginAttempts);
      
//       return res
//         .status(400)
//         .send(`Invalid credentials. ${numAttemptsLeft} login attempts left.`);
//     }

//     //Check if exceeded login attempts
//     if (user?.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
//       return res
//         .status(400)
//         .send(
//           "Access attempts exceeded. Your account is blocked. Contact Royal Funerals for help."
//         );
//     }

//     //reset login atempts
//     if (user?.loginAttempts !== 0) accessAttempts(user?._id, 0);

//     if (!learner && user.status === "PENDING"){
//       user = await User.findByIdAndUpdate(
//         user._id,
//         { status: "active" },
//         { new: true }
//       );
//     }
//     const token = createToken(user, user?.type);
//     sendCookie(res, token);

//     //dont send password
//     const { password, ...others } = user._doc;
//     res.send({ ...others });
//   } catch (err) {
//     res.status(400).send(err.message);
//   }
// };

const logout = async (req, res) => {
  // clear the cookies
  sendCookie(res, "", 1);
  return res.send("Logged out.");
};

const authenticateUser = async (req, res) => {
  try {
    const { TAST } = req.cookies;

    if (!TAST) return res.status(401).send("Session expired!");

    //verify token
    JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) {
        return res.status(402).send("Access Denied!");
      }

      if (
        decoded.type !== USERS.ADMIN &&
        decoded.type !== USERS.SUPER_ADMIN &&
        decoded.type !== USERS.EMPLOYEE &&
        decoded.type !== USERS.FINANCE  
      )
        return res.status(403).send("Access denied.");

      req.user = decoded;
    });

    const user = await User.findById(req.user?._id);

    if (!user) return res.status(402).send("Access Denied!");
    //leave out password
    const { password, ...others } = user._doc;

    res.send({ ...others });
  } catch (error) {
    routeErrors(res, error, "User authentication failed!");
  }
};

module.exports = {
  authenticateUser,
  registerUser,
  sendOtp,
  verifyOtp,
  // login,
  verifyEmail,
  forgotPassword,
  logout,
  confirmVerificationCode,
  emailVerification
};
