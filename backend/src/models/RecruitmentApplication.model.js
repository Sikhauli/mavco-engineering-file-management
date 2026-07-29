const mongoose = require('mongoose');
const { Schema } = mongoose;

const UploadedDocumentSchema = new Schema({
  s3Key: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  isGoogleDoc: { type: Boolean, default: false },
  uploadedAt: { type: Date, default: Date.now }
});

// RecruitmentApplication.model.js - Update required fields
const RecruitmentApplicationSchema = new mongoose.Schema({
  // Personal Information
  name: { type: String, required: true, trim: true },
  surname: { type: String, required: true, trim: true },
  idNumber: { type: String, required: true, unique: true, trim: true },
  age: { type: Number, min: 16, max: 100 },
  gender: { type: String, enum: ['Male', 'Female', 'Non-binary', 'Prefer not to say'] },
  physicalAddress: { type: String, trim: true },
  
  // Contact Information
  contactPhone: { type: String, required: true, trim: true }, 
  email: { type: String, required: true, trim: true, lowercase: true },  
  alternativePhone: { type: String, trim: true },
  
   // Education
   highestEducation: { type: String, trim: true },
  
  // Next of Kin (not required)
  nextOfKin: { type: String, trim: true },
  nextOfKinRelationship: { type: String, trim: true },
  nextOfKinContact: { type: String, trim: true },
  
  // Current Involvement (not required)
  currentInvolvement: { type: String, enum: ['Student', 'Other training', 'Employed', 'Unemployed', 'Other'] },
  currentInvolvementOther: { type: String, trim: true },
  qualificationCompanyDetails: { type: String, trim: true },
  
  // Programme Choices
  programmeChoices: [{
    choice: { type: String, required: false },
    trade: { type: String, enum: ['', 'Plumbing', 'Plastering', 'Carpentry', 'Bricklaying', 'Electrical'] },
    learnership: { type: Boolean, default: false },
    apprenticeship: { type: Boolean, default: false }
  }],
  
  // Motivation (not required)
  selectionReasons: { type: String, trim: true },
  
  // Documents
  uploadedDocuments: [UploadedDocumentSchema],
  documentsAttached: { type: Boolean, default: false },
  
  // Declaration - REQUIRED
  signature: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  
  // Metadata
  applicationStatus: {
    type: String,
    enum: ['pending', 'reviewing', 'accepted', 'rejected'],
    default: 'pending'
  },
  submittedAt: { type: Date, default: Date.now },
  ipAddress: { type: String },
  userAgent: { type: String },
  owner: { type: String },
  editor: { type: String }
}, { timestamps: true });

RecruitmentApplicationSchema.index({ applicationStatus: 1 });
RecruitmentApplicationSchema.index({ submittedAt: -1 });
RecruitmentApplicationSchema.index({ owner: 1 });
RecruitmentApplicationSchema.index({ email: 1 });
RecruitmentApplicationSchema.index({ contactPhone: 1 });

const RecruitmentApplication = mongoose.model(
  'RecruitmentApplication',
  RecruitmentApplicationSchema
);

module.exports = RecruitmentApplication;