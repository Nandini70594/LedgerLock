const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
    caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
  },
  caseNumber: {
    type: String,
    required: [true, 'Case number is required'],
    trim: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  category: {
    type: String,
    enum: ['document', 'image', 'video', 'audio', 'other'],
    required: true
  },
  ipfsHash: {
    type: String,
    required: [true, 'IPFS hash is required'],
    unique: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  blockchainTxHash: {
    type: String,
    required: true
  },
  blockchainEvidenceId: {
    type: Number,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    type: String,
    trim: true
  },
  collectionDate: {
    type: Date,
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['active', 'archived', 'under_review'],
    default: 'active'
  },
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
evidenceSchema.index({ uploadedBy: 1, createdAt: -1 });
evidenceSchema.index({ currentOwner: 1 });
evidenceSchema.index({ caseNumber: 1, createdAt: -1 });

module.exports = mongoose.model('Evidence', evidenceSchema);
