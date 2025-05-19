const mongoose = require("mongoose");

const learnerSchema = new mongoose.Schema(
  {
    ofoCode: { type: String, trim: true },
    tradeDescription: { type: String, trim: true },
    sspNeeds: { type: String, trim: true },
    learnerName: { type: String, required: true, trim: true },
    otherNames: { type: String, trim: true },
    surname: { type: String, required: true, trim: true },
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
        values: ["ACTIVE", "PENDING", "BLOCKED", "SUSPENDED"],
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
  },
  { timestamps: true }
);

module.exports = mongoose.model("Learner", learnerSchema);
