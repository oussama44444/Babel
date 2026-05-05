const { Schema, model } = require("mongoose");

const moduleSchema = new Schema({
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
  order: {
    type: Number,
    required: true, // Order within the book
    min: 1,
  },
  // Module difficulty level
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "medium",
  },

  // Prerequisites (other modules that should be completed first)
  prerequisites: [{
    type: Schema.Types.ObjectId,
    ref: "Module",
  }],
  // Tags for better organization
  tags: [{
    type: String,
    trim: true,
  }],
  // Estimated duration for completion (in minutes)
  estimated_duration: {
    type: Number,
    min: 1,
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
moduleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient queries
moduleSchema.index({ book: 1, order: 1 });
moduleSchema.index({ book: 1, active: 1 });

const Module = model("Module", moduleSchema);

module.exports = Module;
