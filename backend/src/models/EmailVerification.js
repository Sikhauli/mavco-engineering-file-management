const mongoose = require("mongoose");
const validator = require("validator");

const emailVerificationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      lowercase: true,
      trim: true,
      required: [true, "Please enter your email."],
      validate: [validator.isEmail, "Invalid email."],
    },
    status: {
      type: String,
      trim: true,
      uppercase: true,
      default: "ACTIVE",
      enum: {
        values: ["ACTIVE", "BLOCKED"],
        message: "{VALUE} is an Invalid status.",
      },
    },
    code: {
      type: String,
      trim: true,
      required: [true, "Verification code is required."],
    },
    numAttempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("EmailVerification", emailVerificationSchema);
