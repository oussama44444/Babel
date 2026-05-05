const { Schema, model } = require("mongoose");

const bookSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  course: {
    type: String,
    required: true,
  },
  subject: {
    type: Schema.Types.ObjectId,
    ref: "Category", // Reference to subject/category
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  discountPrice: {
    type: Number,
    min: 0,
  },
  author: {
    type: String,
    required: true,
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true,
  },
  level: {
    type: String,
    enum: [
      // Primary
      'سنة خامسة ابتدائي',
      'سنة سادسة ابتدائي',
      // Middle
      'سنة سابعة أساسي',
      'سنة ثامنة أساسي',
      'سنة تاسعة أساسي',
      // High
      'سنة أولى ثانوي',
      'سنة ثانية ثانوي - شعبة العلوم التجريبية',
      'سنة ثانية ثانوي - شعبة الآداب',
      'سنة ثانية ثانوي - شعبة الاقتصاد والتصرف',
      'سنة ثانية ثانوي - شعبة علوم الإعلامية',
      'سنة ثالثة ثانوي - شعبة العلوم التجريبية',
      'سنة ثالثة ثانوي - شعبة الرياضيات',
      'سنة ثالثة ثانوي - شعبة الآداب',
      'سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف',
      'سنة ثالثة ثانوي - شعبة التقنية',
      'سنة ثالثة ثانوي - شعبة علوم الإعلامية',
      'سنة رابعة ثانوي - شعبة العلوم التجريبية',
      'سنة رابعة ثانوي - شعبة الرياضيات',
      'سنة رابعة ثانوي - شعبة الآداب',
      'سنة رابعة ثانوي - شعبة الاقتصاد والتصرف',
      'سنة رابعة ثانوي - شعبة التقنية',
      'سنة رابعة ثانوي - شعبة علوم الإعلامية'
    ],
    required: true,
  },
  cover_image: {
    type: String, // Cloudinary URL
    required: true,
  },
  sample_pages: [{
    type: String, // Array of image URLs for sample pages
  }],
  availability: {
    type: Boolean,
    default: true,
  },
  activated: {
    type: Boolean,
    default: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  // Videos associated with this book
  videos: [{
    type: Schema.Types.ObjectId,
    ref: "Video",
  }],
  total_videos: {
    type: Number,
    default: 0,
  },
  is_new:{
    type: Boolean,
    default: false,
  },
  // PDF file (optional, if you want to provide digital books)
  tags: [{
    type: String,
    trim: true,
  }],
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
bookSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for getting current price (considering discount)
bookSchema.virtual('currentPrice').get(function() {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

const Book = model("Book", bookSchema);

module.exports = Book;
