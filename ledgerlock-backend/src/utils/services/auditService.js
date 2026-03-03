const AuditTrail = require('../models/AuditTrail');
const logger = require('../utils/logger');

class AuditService {
  async logAction(data) {
    try {
      const auditEntry = await AuditTrail.create({
        evidenceId: data.evidenceId,
        action: data.action,
        performedBy: data.performedBy,
        fromUser: data.fromUser,
        toUser: data.toUser,
        blockchainTxHash: data.blockchainTxHash,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        details: data.details,
        metadata: data.metadata
      });

      logger.info(`Audit trail created: ${auditEntry._id}`);
      return auditEntry;
    } catch (error) {
      logger.error(`Audit logging error: ${error.message}`);
      throw error;
    }
  }

  async getEvidenceAuditTrail(evidenceId) {
    try {
      const auditTrail = await AuditTrail.find({ evidenceId })
        .populate('performedBy', 'name email role')
        .populate('fromUser', 'name email')
        .populate('toUser', 'name email')
        .sort({ createdAt: 1 });

      return auditTrail;
    } catch (error) {
      logger.error(`Get audit trail error: ${error.message}`);
      throw error;
    }
  }

  async getUserActions(userId, limit = 50) {
    try {
      const actions = await AuditTrail.find({ performedBy: userId })
        .populate('evidenceId', 'title caseNumber')
        .sort({ createdAt: -1 })
        .limit(limit);

      return actions;
    } catch (error) {
      logger.error(`Get user actions error: ${error.message}`);
      throw error;
    }
  }

  async getRecentActivity(limit = 100) {
    try {
      const activity = await AuditTrail.find()
        .populate('performedBy', 'name email role')
        .populate('evidenceId', 'title caseNumber')
        .sort({ createdAt: -1 })
        .limit(limit);

      return activity;
    } catch (error) {
      logger.error(`Get recent activity error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new AuditService();
