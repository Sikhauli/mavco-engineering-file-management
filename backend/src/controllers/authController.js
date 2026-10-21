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
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password;

    if (!email || typeof password !== "string" || password.length < 8) {
      return res.status(400).send("A valid email and a password of at least 8 characters are required.");
    }

    const [employee, learner] = await Promise.all([
      User.findOne({ email }),
      Learner.findOne({ email }),
    ]);
    const account = employee || learner;

    if (!account) {
      return res.status(401).send("No account exists with this email.");
    }

    const status = String(account.status || "").toUpperCase();
    if (status === "BLOCKED") {
      return res.status(403).send(`Your account is blocked. Contact ${process.env.COMPANY_NAME} for help.`);
    }
    if (status === "SUSPENDED") {
      return res.status(403).send(`Your account is suspended. Contact ${process.env.COMPANY_NAME} for help or wait for the suspension lift.`);
    }

    const salt = await bcrypt.genSalt(BCRYPT_SALT);
    const hashedPassword = await bcrypt.hash(password, salt);
    account.password = hashedPassword;
    // Learner records historically used both password and pwd. Writing the canonical
    // password field ensures the new credential takes precedence during sign-in.
    await account.save();

    return res.status(200).send("Password updated successfully.");
  } catch (error) {
    return routeErrors(res, error, "Unable to update your password");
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

const login = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).send("Email and password are required.");
    }

    const [employee, learner] = await Promise.all([
      User.findOne({ email }),
      Learner.findOne({ email }),
    ]);
    const user = employee || learner;
    if (!user) {
      return res.status(401).send("Invalid email or password.");
    }

    const status = String(user.status || "").toUpperCase();
    if (["BLOCKED", "SUSPENDED", "DROPPED-OUT"].includes(status)) {
      return res.status(403).send("This account is not active. Contact Mavco Engineering for assistance.");
    }
    if ((user.loginAttempts || 0) >= MAX_LOGIN_ATTEMPTS) {
      return res.status(403).send("Too many unsuccessful sign-in attempts. Contact Mavco Engineering for assistance.");
    }

    // Passwords must be stored as bcrypt hashes; never compare or return plain-text credentials.
    // Learner records may use the legacy `pwd` field; prefer the canonical
    // password field when both exist (for example, after a password reset).
    const storedHash = user.password || user.pwd;
    let passwordMatches = false;
    if (typeof storedHash === "string" && /^\$2[aby]\$/.test(storedHash)) {
      passwordMatches = await bcrypt.compare(password, storedHash);
    }

    if (!passwordMatches) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      await user.save();
      return res.status(401).send("Invalid email or password.");
    }

    user.loginAttempts = 0;
    if (employee && status === "PENDING") user.status = "ACTIVE";
    await user.save();

    const token = createToken(user, String(user.type || (learner ? "LEARNER" : "")).toUpperCase());
    sendCookie(res, token);

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.pwd;
    delete safeUser.mfaSecret;
    return res.status(200).json(safeUser);
  } catch (error) {
    console.error("Password login error:", error);
    return routeErrors(res, error, "Unable to sign in. Please try again.");
  }
};

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).send("Email is required");

    // 1 + 4: parallel lookups, lean, only the fields we need
    const [employee, learner] = await Promise.all([
      User.findOne({ email })
        .select("status firstName lastName")
        .lean(),
      Learner.findOne({ email })
        .select("status learnerName surname")
        .lean(),
    ]);

    const user = employee || learner;
    if (!user) return res.status(404).send("No account found with this email");

    const blockedMsg = {
      BLOCKED: "blocked",
      SUSPENDED: "suspended",
      "DROPPED-OUT": "no longer active",
    }[user.status];
    if (blockedMsg) {
      return res
        .status(403)
        .send(`Your account is ${blockedMsg}. Contact ${process.env.COMPANY_NAME} for help.`);
    }

    const fullName =
      user.learnerName && user.surname
        ? `${user.learnerName} ${user.surname}`
        : `${user.firstName} ${user.lastName}`;

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // 2 + 3: upsert in one shot, run it alongside the email send
    await Promise.all([
      Otp.findOneAndUpdate(
        { email },
        { email, otp, expiresAt },
        { upsert: true, new: true }
      ),
      sendEmail(
        email,
        "Mavco engineering system verification",
        minimalOtpTemplate(otp, fullName)
      ),
    ]);

    res.status(200).send("OTP sent successfully");
  } catch (error) {
    console.error("Send OTP error:", error);
    routeErrors(res, error, "Failed to send OTP");
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).send("Email and OTP are required");
    }

    // 🔹 Find user first
    const employee = await User.findOne({ email });
    const learner = await Learner.findOne({ email });
    let user = employee || learner;

    if (!user) {
      return res.status(404).send("User not found");
    }

    // 🔹 Check if account is blocked
    if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      return res.status(400).send(
        "Access attempts exceeded. Your account is blocked. Contact Mavco Engineering for help."
      );
    }

    // 🔹 Find OTP record
    const otpRecord = await Otp.findOne({ email });

    if (!otpRecord) {
      return res.status(400).send("Invalid OTP. Please request a new one.");
    }

    // 🔹 Check expiration
    if (otpRecord.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).send("OTP has expired. Please request a new one.");
    }

    // 🔹 Check OTP match
    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      // Increase login attempts
      user.loginAttempts += 1;
      await user.save();

      const attemptsLeft = MAX_LOGIN_ATTEMPTS - user.loginAttempts;

      if (otpRecord.attempts >= 3) {
        await Otp.deleteOne({ _id: otpRecord._id });
      }

      return res
        .status(400)
        .send(`Invalid OTP. ${attemptsLeft} login attempts left.`);
    }

    // 🔹 OTP is correct → delete it (one-time use)
    await Otp.deleteOne({ _id: otpRecord._id });

    // 🔹 Reset login attempts
    if (user.loginAttempts > 0) {
      user.loginAttempts = 0;
      await user.save();
    }

    // 🔹 Activate employee if pending
    if (!learner && user.status === "PENDING") {
      user.status = "active";
      await user.save();
    }

    // 🔹 Create token
    const tenHours = 10 * 60 * 60 * 1000;
    const token = createToken(user, user?.type);
    sendCookie(res, token, tenHours);

    // 🔹 Remove password
    const userObj = user.toObject();
    delete userObj.password;

    return res.status(200).json(userObj);

  } catch (error) {
    console.error("Verify OTP error:", error);
    routeErrors(res, error, "Login failed");
  }
};

const logout = async (req, res) => {
  // clear the cookies
  sendCookie(res, "", 1);
  return res.send("Logged out.");
};

const authenticateUser = async (req, res) => {
  try {
    const token = req.cookies?.TAST;
    if (!token) return res.status(401).send("Session expired!");

    let decoded;
    try {
      decoded = JWT.verify(token, process.env.ACCESS_TOKEN);
    } catch (_error) {
      return res.status(401).send("Access denied. Please sign in again.");
    }

    const allowedTypes = [
      USERS.ADMIN,
      USERS.SUPER_ADMIN,
      USERS.EMPLOYEE,
      USERS.FINANCE,
      USERS.HR,
      USERS.LEARNER,
    ];
    if (!allowedTypes.includes(String(decoded.type || "").toUpperCase())) {
      return res.status(403).send("Access denied.");
    }

    const isLearnerAccount = String(decoded.type || "").toUpperCase() === USERS.LEARNER;
    const user = isLearnerAccount
      ? await Learner.findById(decoded._id)
      : await User.findById(decoded._id);

    if (!user) return res.status(401).send("Access denied. Please sign in again.");

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.pwd;
    delete safeUser.mfaSecret;
    return res.status(200).json(safeUser);
  } catch (error) {
    return routeErrors(res, error, "User authentication failed.");
  }
};

module.exports = {
  confirmVerificationCode,
  authenticateUser,
  registerUser,
  sendOtp,
  verifyOtp,
  login,
  verifyEmail,
  forgotPassword,
  logout,
  confirmVerificationCode,
  emailVerification
};
