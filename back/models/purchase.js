const { Schema, model } = require("mongoose");

const purchaseSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  address: {
    street: { type: String, required: false },
    city: { type: String,  },
    state: { type: String, },
    zipCode: { type: String,  },
    country: { type: String, required: false },
  },
  books: [{
    type: Schema.Types.ObjectId,
    ref: "Book",
    required: true
  }],
  pack: {
    type: Schema.Types.ObjectId,
    ref: "Pack",
    required: false
  },
  // Purchase details
  purchase_price: {
    type: Number,
    required: true,
    min: 0,
  },
  payment_method: {
    type: String,
    enum: ["card", "paypal", "bank_transfer", "cash","admin_grant"],
    required: true,
  },
  payment_status: {
    type: String,
    enum: ["En attente", "Payée", "Échouée", "Remboursée",'accès admin'],
    default: "En attente",
  },
  transaction_id: {
    type: String,
    unique: true,
    sparse: true,
  },
  // Access control
  access_granted: {
    type: Boolean,
    default: false,
  },
  access_expires: {
    type: Date, // Optional: for time-limited access
  },
  // Progress tracking
  videos_watched: {
    type: Number,
    default: 0,
  },
  total_videos: {
    type: Number,
    required: true,
  },
  completion_percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  // Purchase metadata
  purchase_date: {
    type: Date,
    default: Date.now,
  },
  last_accessed: {
    type: Date,
    default: Date.now,
  },
  device_info: {
    ip_address: String,
    user_agent: String,
    device_type: String,
  },
  notes: {
    type: String, // Admin notes about the purchase
  },
});

// Update completion percentage based on videos watched
purchaseSchema.pre('save', function(next) {
  if (this.total_videos > 0) {
    this.completion_percentage = Math.round((this.videos_watched / this.total_videos) * 100);
  }
  next();
});

// Compound index to ensure unique purchase per user per book
// Removed invalid index: purchaseSchema.index({ user: 1, book: 1 }, { unique: true });
purchaseSchema.index({ user: 1, purchase_date: -1 });
purchaseSchema.index({ payment_status: 1 });
purchaseSchema.index({ access_granted: 1 });

// Virtual for checking if access is still valid
purchaseSchema.virtual('isAccessValid').get(function() {
  if (!this.access_granted) return false;
  if (!this.access_expires) return true;
  return new Date() < this.access_expires;
});

// Standardized list of statuses that should grant access.
// Keep in sync with services that set/update payment_status.
const VALID_PURCHASE_STATUSES = ['Payée', 'accès admin', 'completed'];

/**
 * Static helper to check whether a user has valid access for a specific book.
 * Usage: await Purchase.userHasAccess(userId, bookId)
 */
purchaseSchema.statics.userHasAccess = async function(userId, bookId) {
  if (!userId || !bookId) return false;
  try {
    const purchase = await this.findOne({
      user: userId,
      books: { $in: [bookId] },
      payment_status: { $in: VALID_PURCHASE_STATUSES },
      access_granted: true
    }).lean();

    if (!purchase) return false;
    if (purchase.access_expires && new Date() > purchase.access_expires) return false;
    return true;
  } catch (err) {
    console.error('Error in Purchase.userHasAccess:', err);
    return false;
  }
};

const Purchase = model("Purchase", purchaseSchema);

module.exports = Purchase;
