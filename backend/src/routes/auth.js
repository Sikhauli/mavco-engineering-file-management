const {
    login,
    registerUser,
    logout,
    forgotPassword,
    verifyEmail,
    authenticateUser,
    confirmVerificationCode
  } = require("../controllers/authController");

  const router = require("express").Router();
  
  router.post("/register-user", registerUser);

  router.post("/login", login);
  
  router.get("/logout", logout);
  
  router.get("/authenticate", authenticateUser);
  
  router.post("/forgot-password", forgotPassword);

  router.post("/email-verification", verifyEmail);

  router.post("/validate-code", confirmVerificationCode);

  
  module.exports = router;
  