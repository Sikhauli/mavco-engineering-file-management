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
    expiresAt: { 
      type: Date, 
      default: () => Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    },
    type: {
      type: String,
      trim: true,
      uppercase: true,
      required: [true, "Please enter user type."],
      enum: {
        values: [
          "EMPLOYEE",
          "SUPER-ADMIN",
          "ADMIN",
          "FINANCE",
          "HR"
        ],
        message: "{VALUE} is an Invalid user type.",
      },
    },
   },
  { timestamps: true }
);

userInvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("UserInvitation", userInvitationSchema);



