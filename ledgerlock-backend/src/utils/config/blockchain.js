const { ethers } = require('ethers');
const logger = require('../utils/logger');

class BlockchainConfig {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.contract = null;
  }

  async initialize() {
    try {
      // Connect to Ethereum network
      this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
      
      // Create wallet instance
      this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
      
      // Load contract ABI
      const contractABI = require('../contracts/EvidenceLocker.json').abi;
      
      // Initialize contract
      this.contract = new ethers.Contract(
        process.env.CONTRACT_ADDRESS,
        contractABI,
        this.wallet
      );

      logger.info('Blockchain configuration initialized successfully');
      return true;
    } catch (error) {
      logger.error(`Blockchain initialization error: ${error.message}`);
      throw error;
    }
  }

  getProvider() {
    return this.provider;
  }

  getWallet() {
    return this.wallet;
  }

  getContract() {
    return this.contract;
  }
}

module.exports = new BlockchainConfig();
