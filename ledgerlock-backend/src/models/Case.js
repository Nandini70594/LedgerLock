const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema(
  {
    caseNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    clientName: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['OPEN', 'CLOSED'],
      default: 'OPEN',
    },
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true, // uploader or assigned lawyer/admin
    },
    team: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // investigators/viewers
      },
    ],
  },
  { timestamps: true }
);

caseSchema.index({ caseNumber: 1 });

module.exports = mongoose.model('Case', caseSchema);
