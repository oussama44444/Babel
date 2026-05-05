const { Schema, model } = require("mongoose");

const videoProgressSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  video: {
    type: Schema.Types.ObjectId,
    ref: "Video",
    required: true,
  },
  book: {
    type: Schema.Types.ObjectId,
    ref: "Book",
    required: true,
  },
  // Progress in seconds
  watched_duration: {
    type: Number,
    default: 0,
    min: 0,
  },
  // Total duration of the video (for calculating percentage)
  total_duration: {
    type: Number,
    required: true,
    min: 1,
  },
  // Whether the video is completed (watched >= 90%)
  completed: {
    type: Boolean,
    default: false,
  },
  // Percentage watched (0-100)
  percentage_watched: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  // Last watched timestamp
  last_watched: {
    type: Date,
    default: Date.now,
  },
  // Number of times the video was watched
  watch_count: {
    type: Number,
    default: 1,
    min: 1,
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

// Update percentage and completion status before saving
videoProgressSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.percentage_watched = Math.min(100, Math.round((this.watched_duration / this.total_duration) * 100));
  this.completed = this.percentage_watched >= 90;
  next();
});

// Compound index to ensure unique progress per user per video
videoProgressSchema.index({ user: 1, video: 1 }, { unique: true });
videoProgressSchema.index({ user: 1, book: 1 });
videoProgressSchema.index({ book: 1 });

// Virtual for getting formatted percentage
videoProgressSchema.virtual('formattedPercentage').get(function() {
  return `${this.percentage_watched}%`;
});

const VideoProgress = model("VideoProgress", videoProgressSchema);

module.exports = VideoProgress;
