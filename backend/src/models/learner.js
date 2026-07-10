const mongoose = require("mongoose");
const validator = require("validator")

const learnerSchema = new mongoose.Schema(
  {
    ofoCode: { type: String, trim: true },
    tradeDescription: { 
      type: String,     
      lowercase: true,
      trim: true 
    },
    sspNeeds: { type: String, trim: true },
    learnerName: { type: String, required: true, trim: true },
    otherNames: { type: String, trim: true },
    surname: { type: String, required: true, trim: true },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Invalid email."],
    },
    phoneNumber: {
      type: String,
      lowercase: true,
      trim: true,
      validate: [validator.isMobilePhone, "Invalid phone number."],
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
                if (!v) return true;
                return /^\d{4}$/.test(v);
              },
              message: props => `${props.value} is not a valid zip code!`
          }
      }
    },
    nextOfKin: {
      name : { 
        type: String,
        lowercase: true,
        trim: true,
      },
      phoneNumber: {
        type: String,
        lowercase: true,
        trim: true,
        validate: [validator.isMobilePhone, "Invalid phone number."],
      },
    },
    verified: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      trim: true,
      uppercase: true,
      default: "LEARNER"
    },
    password: {
      type: String,
      trim: true,
      minlength: [8, "Password must be at least 8 characters long."],
    },
    idNumber: { 
      type: String, 
      unique: [true, "identity number already exists."],
      validate: {
        validator: (v) => /^\d{13}$/.test(v),
        message: "ID Number must be 13 digits.",
      },
    },
    passportNumber: { 
      type: Number,
      // unique: [true, "passport number already exists."], 
      trim: true
     },
     loginAttempts: {
      type: Number,
      default: 0,
    },
    dateOfBirth: { type: Date },
    citizenship: { type: String, trim: true },
    race: { type: String, trim: true },
    gender: { 
      type: String,
      uppercase: true, 
      enum: ["MALE", "FEMALE", "OTHER"], 
      trim: true 
    },
    status: {
      type: String,
      trim: true,
      uppercase: true,
      default: "PENDING",
      enum: {
        values: ["ACTIVE", "PENDING", "BLOCKED", "DROPPED-OUT", "COMPLETE"],
        message: "{VALUE} is an Invalid status.",
      },
    },
    pwd: { type: String, trim: true }, 
    municipality: { type: String, trim: true },
    seta: { type: String, trim: true },
    knowledgeProvider: { type: String, trim: true },
    knowledgeAccreditation: { type: String, trim: true },
    practicalProvider: { type: String, trim: true },
    practicalAccreditation: { type: String, trim: true },
    leadEmployer: { type: String, trim: true },
    employerApprovalNumber: { type: String, trim: true },
    agreementRegistrationDate: { type: Date },
    agreementCancelationDate: { type: Date },
    cancelationReason: { type: String, trim: true },
    agreementCompletionDate: { type: Date },
    tradeTestStages: { type: String, trim: true },
    tradeTestDate: { type: Date },
    notYetCompetentReason: { type: String, trim: true },
    tradeTestCentre: { type: String, trim: true },
    tradeTestAccreditation: { type: String, trim: true },
    assessorName: { type: String, trim: true },
    assessorSurname: { type: String, trim: true },
    assessorID: { type: String, trim: true },
    moderatorName: { type: String, trim: true },
    moderatorSurname: { type: String, trim: true },
    moderatorID: { type: String, trim: true },
    competentDate: { type: Date },
    certificationDate: { type: Date },
    certificationNumber: { type: String, trim: true },
    editor: {
        //person who updated/created this doc
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Editor id is required."],
    },
    employmentDetails: {
      employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'temporary'],
        default: 'contract'
      },
      startDate: {
        type: Date,
        // required: true
      },
      endDate: Date,
      stipendAmount: { type: Number, default: 0, currency: 'ZAR' },
      stipendType: {
        type: String,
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
    wallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet' }, // For trade test payments
    kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    riskScore: { type: Number, default: 0 } 
  },
  { timestamps: true }
);

module.exports = mongoose.model("Learner", learnerSchema);
