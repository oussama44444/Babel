const { Schema, model, mongoose } = require("mongoose");

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
    maxlength: 32,
  },

  email: {
    type: String,
    required: true,
    index: { unique: true },
    match: /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/,
  },
  date_of_birth: {
    type: Date,
  },
  password: {
    type: String,
    required: true,
  },

  phonenumber: {
    type: Number,
  },

  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },

  image: {
    type: String,
    default:
      "https://i.pinimg.com/474x/51/f6/fb/51f6fb256629fc755b8870c801092942.jpg",
  },

  verified: {
    type: Boolean,
    default: true,
  },

  address: {
    street: { type: String, required: false },
    city: { type: String,  },
    state: { type: String, },
    zipCode: { type: String,  },
    country: { type: String, required: false },
  },
  
  education_level: {
    type: String,
    enum: ["primary", "middle", "high", "university"],
  },
  grade: {
    type: String, 
    enum: [
      'سنة خامسة ابتدائي',
      'سنة سادسة ابتدائي',
      'سنة سابعة أساسي',
      'سنة ثامنة أساسي',
      'سنة تاسعة أساسي',
      'سنة أولى ثانوي',

      // 2nd year high school with specialities
      'سنة ثانية ثانوي - شعبة العلوم التجريبية',
      'سنة ثانية ثانوي - شعبة الرياضيات',
      'سنة ثانية ثانوي - شعبة الآداب',
      'سنة ثانية ثانوي - شعبة الاقتصاد والتصرف',
      'سنة ثانية ثانوي - شعبة التقنية',
      'سنة ثانية ثانوي - شعبة علوم الإعلامية',

      // 3rd year high school with specialities
      'سنة ثالثة ثانوي - شعبة العلوم التجريبية',
      'سنة ثالثة ثانوي - شعبة الرياضيات',
      'سنة ثالثة ثانوي - شعبة الآداب',
      'سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف',
      'سنة ثالثة ثانوي - شعبة التقنية',
      'سنة ثالثة ثانوي - شعبة علوم الإعلامية',

      // 4th year high school with specialities
      'سنة رابعة ثانوي - شعبة العلوم التجريبية',
      'سنة رابعة ثانوي - شعبة الرياضيات',
      'سنة رابعة ثانوي - شعبة الآداب',
      'سنة رابعة ثانوي - شعبة الاقتصاد والتصرف',
      'سنة رابعة ثانوي - شعبة التقنية',
      'سنة رابعة ثانوي - شعبة علوم الإعلامية',
    ]
  },
  preferred_subjects: [{
    type: Schema.Types.ObjectId,
    ref: "Category",
  }],
  
  // Preferences
  notification_preferences: {
    email_notifications: { type: Boolean, default: true },
    push_notifications: { type: Boolean, default: true },
    new_books: { type: Boolean, default: true },
    new_videos: { type: Boolean, default: true },
    promotions: { type: Boolean, default: true },
  },
  
  // Statistics
  total_books_purchased: {
    type: Number,
    default: 0,
  },
  books_purchased: [{
    type: Schema.Types.ObjectId,
    ref: "Book",
  }],
  total_videos_watched: {
    type: Number,
    default: 0,
  },
  last_login: {
    type: Date,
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

// Auto-set education_level & updatedAt
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();

  const primary = [
    'سنة خامسة ابتدائي',
    'سنة سادسة ابتدائي'
  ];
  const middle = [
    'سنة سابعة أساسي',
    'سنة ثامنة أساسي',
    'سنة تاسعة أساسي'
  ];
  const high = [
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
    'سنة رابعة ثانوي - شعبة علوم الإعلامية',
  ];

  if (primary.includes(this.grade)) this.education_level = 'primary';
  else if (middle.includes(this.grade)) this.education_level = 'middle';
  else if (high.includes(this.grade)) this.education_level = 'high';

  next();
});

const User = mongoose.models.User || mongoose.model("User", userSchema);
module.exports = User;
