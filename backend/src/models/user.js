const mongoose = require("mongoose");
const validator = require("validator");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      lowercase: true,
      trim: true,
      required: [true, "Please enter your first name."],
      minlength: [3, "First name must be at least 3 characters long."],
      maxlength: [50, "First name should not be over 50 characters long."],
    },
    lastName: {
      type: String,
      lowercase: true,
      trim: true,
      required: [true, "Please enter your last name."],
      minlength: [3, "Last name must be at least 5 characters long."],
      maxlength: [50, "Last name should not be over 50 characters long."],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: [true, "Email already exists."],
      required: [true, "Please enter your email."],
      validate: [validator.isEmail, "Invalid email."],
    },
    avatar: {
      type: String,
    },
    phoneNumber: {
      type: String,
      lowercase: true,
      trim: true,
      validate: [validator.isMobilePhone, "Invalid phone number."],
    },
    employeeNumber: {
      type: String,
      trim: true,
      unique: [true, "Employee number already exists."],
      required: [true, "Please enter employee number."],
    },
    status: {
      type: String,
      trim: true,
      uppercase: true,
      default: "PENDING",
      enum: {
        values: ["ACTIVE", "PENDING", "BLOCKED", "SUSPENDED"],
        message: "{VALUE} is an Invalid status.",
      },
    },
    situation: { 
      type: String, 
      enum: ['Active', 'On Leave', 'Terminated'], 
      default: 'Active' 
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
          "FINANCE"
        ],
        message: "{VALUE} is an Invalid user type.",
      },
    },
    employeeType: {
      type: String,
      trim: true,
      uppercase: true,
      default: "PERMANENT",
      required: [true, "Please enter type of employee"],
      enum: {
        values: ["PERMANENT", "CONTRACT"],
        message: "{VALUE} is an Invalid driver type.",
      },
    },
    password: {
      type: String,
      trim: true,
      required: [true, "Please enter password."],
      minlength: [8, "Password must be at least 8 characters long."],
    },
    identityNumber: {
      type: String,
      trim: true,
      minlength: [13, "Identity number must be exactly 13 digits long."],
      maxlength: [13, "Identity number must be exactly 13 digits long."],
      validate: {
        validator: function (v) {
          return /^\d{13}$/.test(v); 
        },
        message: "Identity number must contain exactly 13 digits."
      },
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    qualification: {
      type: String,
      trim: true,
    },
    permission: {
      type: String,
      trim: true,
      uppercase: true,
      default: "READ-ONLY",
      enum: {
        values: [
          "FULL-ACCESS",
          "READ-WRITE",
          "READ-ONLY",
        ],
        message: "{VALUE} is an invalid permission.",
      },
    },
    address: {
      street: {
          type: String,
          // required: [true, 'Street address is required'],
          trim: true
      },
      city: {
          type: String,
          // required: [true, 'City is required'],
          trim: true
      },
      province: {
          type: String,
          // required: [true, 'State is required'],
          trim: true
      },
      zipCode: {
          type: String,
          // required: [true, 'Zip code is required'],
          trim: true,
          validate: {
              validator: function (v) {
                return /^\d{4}$/.test(v);
              },
              message: props => `${props.value} is not a valid zip code!`
          }
      }
    },
    jobTitle: {
      type: String, // Optional: Job title of the employee
    },
    department: {
      type: String, // Optional: Department the employee works in
    },
    // Salary Information (optional)
    salary: {
      baseSalary: {
        type: Number,
      },
      bonus: {
        type: Number,
      },
      overtime: {
        type: Number,
      },
      deductions: {
        healthInsurance: {
          type: Number,
        },
        retirementFund: {
          type: Number,
        },
      },
      netSalary: {
        type: Number,
      },
    },
    // Tax Information (optional)
    taxInformation: {
      taxNumber: {
        type: String, // Optional: Tax number
      },
      taxRate: {
        type: Number, // Optional: Tax rate
      },
      taxFilingStatus: {
        type: String,
        default: "SINGLE",
        enum: ["SINGLE", "MARRIED", "DIVORCED"],
      },
    },
    department: {
      type: String,
      enum: ["HR", "Finance", "Engineering", "Sales", "Marketing", "Support", "Admin"],
    },
    position: {
      type: String,
    },
    documents: [
      {
        name: String,
        url: String,
        type: String,
      },
    ],
    salary: {
      baseSalary: Number,
      bonus: Number,
      overtime: Number,
      deductions: {
        healthInsurance: Number,
        retirementFund: Number,
      },
      netSalary: Number,
    },
    taxInformation: {
      taxNumber: String,
      taxRate: Number,
      taxFilingStatus: {
        type: String,
        default: "SINGLE",
        enum: ["SINGLE", "MARRIED", "DIVORCED"],
      },
    },
    payslips: [
      {
        payslipId: { 
          type: mongoose.Schema.Types.ObjectId, 
          ref: "Payslip" 
        },
        dateIssued: Date,
        grossSalary: Number,
        netSalary: Number,
        fileURL: String,
      },
    ],
    paymentMethods: [
      {
        methodType: {
          type: String, 
          required: true,
          enum: ["CREDIT_CARD", "DEBIT_CARD", "BANK_ACCOUNT", "PAYPAL", "CRYPTO", "OTHER"],
        },
        methodDetails: {
          cardNumber: {
            type: String, // Card number for Credit/Debit card
            validate: {
              validator: function (v) {
                return /^[0-9]{16}$/.test(v); // Validate 16-digit card number
              },
              message: "Invalid card number.",
            },
          },
          expirationDate: {
            type: Date, // Expiry date for the card
          },
          cvv: {
            type: String, // CVV code for the card
            validate: {
              validator: function (v) {
                return /^[0-9]{3,4}$/.test(v); // Validate CVV (3 or 4 digits)
              },
              message: "Invalid CVV.",
            },
          },
          bankAccountNumber: {
            type: String, // Bank account number for Bank Account
          },
          paypalEmail: {
            type: String, // PayPal email for PayPal payments
            validate: [validator.isEmail, "Invalid PayPal email."],
          },
          cryptoWallet: {
            type: String, // Crypto wallet address for Cryptocurrency payments
          },
        },

        isPrimary: {
          type: Boolean,
          default: false, // Mark the primary payment method
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);