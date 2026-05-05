const { Schema, model } = require("mongoose");

const notificationSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["new_book", "new_video", "purchase_confirmation", "system", "promotion"],
    required: true,
  },
  // Related entities
  book: {
    type: Schema.Types.ObjectId,
    ref: "Book",
  },
  video: {
    type: Schema.Types.ObjectId,
    ref: "Video",
  },
  purchase: {
    type: Schema.Types.ObjectId,
    ref: "Purchase",
  },
  // Notification status
  read: {
    type: Boolean,
    default: false,
  },
  read_at: {
    type: Date,
  },
  // Priority level
  priority: {
    type: String,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium",
  },
  // Action URL (where to redirect when clicked)
  action_url: {
    type: String,
  },
  // Expiration date (for promotional notifications)
  expires_at: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Mark as read
notificationSchema.methods.markAsRead = function() {
  this.read = true;
  this.read_at = new Date();
  return this.save();
};

// Check if notification is expired
notificationSchema.virtual('isExpired').get(function() {
  return this.expires_at && new Date() > this.expires_at;
});

// Index for efficient queries
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ expires_at: 1 });

const Notification = model("Notification", notificationSchema);

module.exports = Notification;
