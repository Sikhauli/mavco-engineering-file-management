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
    status: {
        type: String,
        trim: true,
        uppercase: true,
        default: "OPEN",
        enum: {
          values: ["OPEN", "CLOSED"],
          message: "{VALUE} is an Invalid status.",
        },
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

