const mongoose = require("mongoose");

const uploadSchema = new mongoose.Schema(
  {
    imageName: { 
        type: String, 
        required: true 
    },
    originalFileName: { 
        type: String, 
        required: true 
    },
    name: {
      type: String,
    },
    type:{
      type: String,
    },
    isApproved: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    status: {
        type: String,
        trim: true,
        uppercase: true,
        default: "OPEN",
        enum: {
          values: ["OPEN", "CLOSED", "APPROVED", "REJECTED", "PENDING"],
          message: "{VALUE} is an Invalid status.",
        },
    },
    size: {
      type: String, 
    },
    users: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
    owner: {
       //person who owns this doc
       type: mongoose.Schema.Types.ObjectId,
       ref: "User",
    },
    folder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
    },
    editor: {
      //person who updated/created this doc
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Editor id is required."],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Upload", uploadSchema);

