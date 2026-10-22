const {
    login,
    sendOtp,
    verifyOtp,
    registerUser,
    logout,
    forgotPassword,
    verifyEmail,
    authenticateUser,
    confirmVerificationCode,
    emailVerification
  } = require("../controllers/authController");

  const router = require("express").Router();
  
  router.post("/register-user", registerUser);

  router.post("/login", login);

  router.post("/sendOtp", sendOtp);

  router.post("/verifyOtp", verifyOtp);
  
  router.get("/logout", logout);
  
  router.get("/authenticate", authenticateUser);
  
  router.post("/forgot-password", forgotPassword);

  router.post("/verify-email", verifyEmail);

  router.post("/email-verification", emailVerification);

  router.post("/validate-code", confirmVerificationCode);
  
  module.exports = router;
  