const mongoose = require("mongoose");
const validator = require("validator");

const folderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      lowercase: true,
      trim: true,
      required: [true, "Please enter your title."],
      maxlength: [50, "Title should not be over 50 characters long."],
    },
    description: {
      type: String,
      lowercase: true,
      trim: true,
      required: [true, "Please enter your description."],
      maxlength: [150, "Description should not be over 150 characters long."],
    },
    status: {
      type: String,
      trim: true,
      uppercase: true,
      enum: {
        values: ["OPEN", "CLOSED", "SELECTED"],
        message: "{VALUE} is an Invalid status.",
      },
    },
    color: {
      type: String,
    },
    users: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
    editor: {
      //person who updated/created this doc
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Editor id is required."],
    },
    folder: {
      //person who updated/created this doc
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      // required: [true, "Editor id is required."],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Folder", folderSchema);
