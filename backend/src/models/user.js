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
<<<<<<< HEAD
    leaveDaysLeft: {
      type: Number, 
      default: 0
    },
    situation: { 
      type: String, 
      enum: ['Active', 'On Leave', 'Terminated'], 
      default: 'Active' 
    },
    leave: {
      type: String, 
      enum: ['paid', 'unpaid'], 
    },
=======
>>>>>>> main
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
<<<<<<< HEAD
=======
    maritalStatus: {
      type: String,
      enum: ['single', 'married', 'divorced', 'widowed']
    },
    employmentDetails: {
      position: {
        type: String,
        // required: true
      },
      department: String,
      employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'temporary'],
        default: 'full-time'
      },
      startDate: {
        type: Date,
        // required: true
      },
      endDate: Date,
      salary: {
        type: Number,
        // required: true,
        min: 0
      },
      salaryType: {
        type: String,
        enum: ['monthly', 'hourly', 'daily'],
        default: 'monthly'
      },
      paymentMethod: {
        type: String,
        enum: ['bank', 'cash'],
        default: 'bank'
      },
      bankDetails: {
        bankName: String,
        accountNumber: String,
        branchCode: String,
        accountType: String
      },
      payrollFrequency: {
        type: String,
        enum: ['monthly', 'weekly', 'biweekly'],
        default: 'monthly'
      }
    },
    taxDetails: {
      taxNumber: String,
      taxStatus: String,
      deductions: {
        type: Number,
        default: 0
      },
      uifExempt: {
        type: Boolean,
        default: true
      },
      sdlExempt: {
        type: Boolean,
        default: true
      }
    },
>>>>>>> main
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
<<<<<<< HEAD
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
          default: 0,
        },
        retirementFund: {
          type: Number,
          default: 0,
        },
        uif: {
          type: Number,
          default: 0,
        },
        medicalAid: {
          type: Number,
          default: 0,
        },
        sdl: {
          type: Number,
          default: 0,
        },
      },
      netSalary: {
        type: Number,
      },
      status: {
        type: String,
        default: 'Pending',
        enum: {
          values: [
            "Paid",
            "Pending",
          ],
        }
      }
    },
    // Tax Information (optional)
    taxInformation: {
      taxNumber: { 
        type: Number, 
      },
      taxRate: { 
        type: Number 
      },
      monthlyTax: { 
        type: Number 
      },
      taxAmount: { 
        type: Number 
      },
      taxFilingStatus: {
        type: String,
        default: "SINGLE",
        enum: ["SINGLE", "MARRIED", "DIVORCED", 'DIVORCE'],
        uppercase: true
      }
    },
    department: {
      type: String,
      uppercase: true,
      validate: {
        validator: (value) => ["HR", "FINANCE", "ENGINEERING", "SALES", "MARKETING", "SUPPORT", "ADMIN"].includes(value),
        message: () => `Invalid department. Valid options are: ${["HR", "FINANCE", "ENGINEERING", "SALES", "MARKETING", "SUPPORT", "ADMIN"].join(", ")}`
      },
=======
    SalaryStatus: {
      type: String,
      default: 'Pending',
      enum: {
        values: [
          "Paid",
          "Pending",
        ],
      }
>>>>>>> main
    },
    position: {
      type: String,
    },
<<<<<<< HEAD
    documents: [
      {
        name: String,
        url: String,
        type: String,
      },
    ],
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
    bankingDetails: {
      bankName: {
        type: String,
        trim: true,
        // required: true,
      },
      branchCode: {
        type: String,
        trim: true,
        // required: true,
      },
      bankAccountNumber: {
        type: String,
        trim: true,
        // required: true,
      },
    }     
=======
    wallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet' }, // Auto-link on create
    kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' }, // For payments
    riskScore: { type: Number, default: 0 }, // Fraud baseline
    mfaEnabled: { type: Boolean, default: false }, // MFA secret (encrypted)
    mfaSecret: String,
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company'
    },    
>>>>>>> main
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);