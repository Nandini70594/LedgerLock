const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'officer', 'investigator', 'lawyer', 'viewer'],
      default: 'officer',
    },
    badgeNumber: {
      type: String,
      sparse: true,
    },
    department: {
      type: String,
      trim: true,
    },
    walletAddress: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshToken: {
      type: String,
      select: false,
    },

    // ✅ Security Questions (HASHED answers - secure)
    securityQuestions: [{
      question: {
        type: String,
        required: true,
        enum: [
          "What was your first pet's name?",
          "What is your mother's maiden name?",
          "What was the name of your first school?",
          "What city were you born in?",
          "What is your favorite color?",
          "What was your childhood nickname?",
          "What street did you grow up on?"
        ]
      },
      answerHash: {
        type: String,
        required: true,
        select: false  // never expose in API responses
      }
    }],

    // ✅ Settings field
    settings: {
      emailNotifications: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: true },
      evidenceUpload: { type: Boolean, default: true },
      evidenceVerified: { type: Boolean, default: true },
      evidenceShared: { type: Boolean, default: true },
      caseUpdates: { type: Boolean, default: true },
      timezone: { type: String, default: 'utc' },
      language: { type: String, default: 'en' },
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Hash security question answers before saving
userSchema.pre('save', async function (next) {
  if (this.isModified('securityQuestions')) {
    for (let q of this.securityQuestions || []) {
      if (q.isModified && q.isModified('answerHash')) {
        const salt = await bcrypt.genSalt(10);
        q.answerHash = await bcrypt.hash(q.answerHash, salt);
      }
    }
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Compare security question answer method
userSchema.methods.compareSecurityAnswer = async function (questionIndex, candidateAnswer) {
  const normalizedAnswer = candidateAnswer.toLowerCase().trim();
  const question = this.securityQuestions[questionIndex];
  if (!question) return false;
  return await bcrypt.compare(normalizedAnswer, question.answerHash);
};

// Remove sensitive data from JSON response
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.securityQuestions; // don't expose questions or hashes
  return obj;
};

module.exports = mongoose.model('User', userSchema);
