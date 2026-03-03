const axios = require('axios');
const FormData = require('form-data');
const logger = require('../utils/logger');

class IPFSService {
  constructor() {
    this.pinataApiKey = process.env.PINATA_API_KEY;
    this.pinataSecretKey = process.env.PINATA_SECRET_KEY;
    this.pinataJWT = process.env.PINATA_JWT;
    this.pinataBaseUrl = 'https://api.pinata.cloud';
  }

  async uploadToPinata(fileBuffer, fileName, metadata = {}) {
    try {
      const formData = new FormData();
      formData.append('file', fileBuffer, fileName);

      const pinataMetadata = JSON.stringify({
        name: fileName,
        keyvalues: metadata
      });
      formData.append('pinataMetadata', pinataMetadata);

      const pinataOptions = JSON.stringify({
        cidVersion: 1
      });
      formData.append('pinataOptions', pinataOptions);

      const response = await axios.post(
        `${this.pinataBaseUrl}/pinning/pinFileToIPFS`,
        formData,
        {
          maxBodyLength: Infinity,
          headers: {
            'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
            'Authorization': `Bearer ${this.pinataJWT}`
          }
        }
      );

      logger.info(`File uploaded to IPFS: ${response.data.IpfsHash}`);
      
      return {
        ipfsHash: response.data.IpfsHash,
        pinSize: response.data.PinSize,
        timestamp: response.data.Timestamp
      };
    } catch (error) {
      logger.error(`IPFS upload error: ${error.message}`);
      throw new Error(`Failed to upload to IPFS: ${error.message}`);
    }
  }

  async getFileFromIPFS(ipfsHash) {
    try {
      const url = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
      const response = await axios.get(url, {
        responseType: 'arraybuffer'
      });
      
      return response.data;
    } catch (error) {
      logger.error(`IPFS retrieval error: ${error.message}`);
      throw new Error(`Failed to retrieve from IPFS: ${error.message}`);
    }
  }

  async unpinFile(ipfsHash) {
    try {
      await axios.delete(
        `${this.pinataBaseUrl}/pinning/unpin/${ipfsHash}`,
        {
          headers: {
            'Authorization': `Bearer ${this.pinataJWT}`
          }
        }
      );
      
      logger.info(`File unpinned from IPFS: ${ipfsHash}`);
      return true;
    } catch (error) {
      logger.error(`IPFS unpin error: ${error.message}`);
      throw new Error(`Failed to unpin from IPFS: ${error.message}`);
    }
  }

  getGatewayUrl(ipfsHash) {
    return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  }
}

module.exports = new IPFSService();
