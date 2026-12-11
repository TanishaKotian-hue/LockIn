const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'] },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: [true, 'Password is required'] },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    college: { type: String },
    course: { type: String },
    yearOfStudy: { type: Number },
    profilePicture: { type: String, default: '' },
    bio: { type: String, default: '' },
    skills: [{ type: String }],
    interests: [{ type: String }],
    subjects: [{ type: String }],
    academicGoals: { type: String },
    isBlocked: { type: Boolean, default: false },
    isProfileSetup: { type: Boolean, default: false },
    resetPasswordToken: { type: String },
    resetPasswordExpire: { type: Date },
  },
  { timestamps: true }
);

// Pre-save hook: hash password if modified
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method: compare plain password with hashed
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
