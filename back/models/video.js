const { Schema, model } = require("mongoose");

const videoSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  book: {
    type: Schema.Types.ObjectId,
    ref: "Book",
    required: true,
  },
  module: {
    type: Schema.Types.ObjectId,
    ref: "Module",
    required: true,
  },
  order: {
    type: Number,
    required: true, // Order within the book
    min: 1,
  },
  is_free:{
    type: Boolean,
    default: false,
  },
  // Google Drive integration
  google_drive_file_id: {
    type: String,
    required: true,
  },
  pdf_files: [{
    type: String,
    default: []
  }],
  duration: {
    type: Number, // Duration in seconds
    required: true,
    min: 1,
  },
  thumbnail: {
    type: String, // Thumbnail image URL
  },
  // Video difficulty level
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "medium",
  },
  // Prerequisites (other videos that should be watched first)
  prerequisites: [{
    type: Schema.Types.ObjectId,
    ref: "Video",
  }],
  // Tags for better organization
  tags: [{
    type: String,
    trim: true,
  }],
  // Whether the video is free preview or requires purchase
  is_preview: {
    type: Boolean,
    default: false,
  },
  active: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
videoSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient queries
videoSchema.index({ book: 1, order: 1 });
videoSchema.index({ module: 1, order: 1 });
videoSchema.index({ google_drive_file_id: 1 });

const Video = model("Video", videoSchema);

module.exports = Video;
