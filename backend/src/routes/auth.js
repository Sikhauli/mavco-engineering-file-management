const {
    login,
    registerUser,
    logout,
    forgotPassword,
    verifyEmail,
    authenticateUser,
  } = require("../controllers/authController");

  const router = require("express").Router();
  
  router.post("/register-user", registerUser);

  router.post("/login", login);
  
  router.get("/logout", logout);
  
  router.get("/authenticate", authenticateUser);
  
  router.post("/forgot-password", forgotPassword);

  router.post("/verify-email", verifyEmail);
  
  module.exports = router;
  