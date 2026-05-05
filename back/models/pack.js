const { Schema, model } = require("mongoose");

const packSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  books: [{
    type: Schema.Types.ObjectId,
    ref: "Book",
    required: true
  }],
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  discountPrice: {
    type: Number,
    min: 0,
  },
  cover_image: {
    type: String, // Optional cover image for the pack
  },
  availability: {
    type: Boolean,
    default: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  // Auto-calculated fields
  total_books: {
    type: Number,
    default: 0,
  },
  total_videos: {
    type: Number,
    default: 0,
  },
  original_total_price: {
    type: Number,
    default: 0,
  },
  savings: {
    type: Number,
    default: 0,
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
packSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for getting current price (considering discount)
packSchema.virtual('currentPrice').get(function() {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

// Auto-calculate total_books when books array changes
packSchema.pre('save', function(next) {
  this.total_books = this.books.length;
  next();
});

const Pack = model("Pack", packSchema);

module.exports = Pack;
