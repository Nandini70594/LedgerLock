const { ethers } = require('ethers');
const blockchainConfig = require('../config/blockchain');
const logger = require('../utils/logger');

class BlockchainService {
  constructor() {
    this.initialized = false;
  }

  async initialize() {
    if (!this.initialized) {
      await blockchainConfig.initialize();
      this.contract = blockchainConfig.getContract();
      this.initialized = true;
    }
  }

  async addEvidence(ipfsHash, evidenceId) {
    try {
      await this.initialize();

      const tx = await this.contract.addEvidence(ipfsHash, evidenceId);
      const receipt = await tx.wait();

      logger.info(`Evidence added to blockchain: ${receipt.hash}`);

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      logger.error(`Blockchain addEvidence error: ${error.message}`);
      throw new Error(`Failed to add evidence to blockchain: ${error.message}`);
    }
  }

  async transferOwnership(blockchainEvidenceId, toAddress) {
    try {
      await this.initialize();

      const tx = await this.contract.transferOwnership(blockchainEvidenceId, toAddress);
      const receipt = await tx.wait();

      logger.info(`Ownership transferred on blockchain: ${receipt.hash}`);

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      logger.error(`Blockchain transferOwnership error: ${error.message}`);
      throw new Error(`Failed to transfer ownership: ${error.message}`);
    }
  }

  async grantAccess(blockchainEvidenceId, userAddress) {
    try {
      await this.initialize();

      const tx = await this.contract.grantAccess(blockchainEvidenceId, userAddress);
      const receipt = await tx.wait();

      logger.info(`Access granted on blockchain: ${receipt.hash}`);

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      logger.error(`Blockchain grantAccess error: ${error.message}`);
      throw new Error(`Failed to grant access: ${error.message}`);
    }
  }

  async viewEvidence(blockchainEvidenceId) {
    try {
      await this.initialize();

      const tx = await this.contract.viewEvidence(blockchainEvidenceId);
      const receipt = await tx.wait();

      logger.info(`Evidence viewed on blockchain: ${receipt.hash}`);

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error(`Blockchain viewEvidence error: ${error.message}`);
      throw new Error(`Failed to record view on blockchain: ${error.message}`);
    }
  }

  async getEvidenceDetails(blockchainEvidenceId) {
    try {
      await this.initialize();

      const evidence = await this.contract.getEvidence(blockchainEvidenceId);

      return {
        id: evidence.id.toString(),
        ipfsHash: evidence.ipfsHash,
        owner: evidence.owner,
        timestamp: new Date(Number(evidence.timestamp) * 1000),
        isActive: evidence.isActive
      };
    } catch (error) {
      logger.error(`Blockchain getEvidenceDetails error: ${error.message}`);
      throw new Error(`Failed to get evidence details: ${error.message}`);
    }
  }

  async getEvidenceCount() {
    try {
      await this.initialize();
      const count = await this.contract.evidenceCount();
      return Number(count);
    } catch (error) {
      logger.error(`Blockchain getEvidenceCount error: ${error.message}`);
      throw new Error(`Failed to get evidence count: ${error.message}`);
    }
  }
}

module.exports = new BlockchainService();
