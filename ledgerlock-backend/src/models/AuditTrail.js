const mongoose = require('mongoose');

const auditTrailSchema = new mongoose.Schema({
  evidenceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Evidence',
    required: true,
    index: true
  },
  action: {
    type: String,
    enum: ['created', 'accessed', 'transferred', 'modified', 'verified', 'viewed', 'downloaded'],
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  toUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  blockchainTxHash: {
    type: String,
    sparse: true
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  details: {
    type: String
  },
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
auditTrailSchema.index({ evidenceId: 1, createdAt: -1 });
auditTrailSchema.index({ performedBy: 1, createdAt: -1 });

module.exports = mongoose.model('AuditTrail', auditTrailSchema);
