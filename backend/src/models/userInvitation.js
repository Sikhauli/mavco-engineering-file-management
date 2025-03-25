const mongoose = require("mongoose");
const validator = require("validator");

const userInvitationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: [true, "Email already exists."],
      required: [true, "Please enter your email."],
      validate: [validator.isEmail, "Invalid email."],
    },
    type: {
      type: String,
      trim: true,
      uppercase: true,
      required: [true, "Please enter user type."],
      enum: {
        values: [
          "LEARNER",
          "EMPLOYEE",
          "SUPER-ADMIN",
          "ADMIN",
        ],
        message: "{VALUE} is an Invalid user type.",
      },
    },
   },
  { timestamps: true }
);

module.exports = mongoose.model("UserInvitation", userInvitationSchema);
