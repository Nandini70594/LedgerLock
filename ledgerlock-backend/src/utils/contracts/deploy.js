require('dotenv').config();
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

async function deployContract() {
  try {
    console.log('🚀 Starting contract deployment...\n');

    // Connect to network
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    console.log(`📡 Connected to network: ${process.env.BLOCKCHAIN_NETWORK}`);
    console.log(`👛 Deploying from wallet: ${wallet.address}`);

    // Get wallet balance
    const balance = await provider.getBalance(wallet.address);
    console.log(`💰 Wallet balance: ${ethers.formatEther(balance)} ETH\n`);

    if (balance === 0n) {
      throw new Error('Insufficient balance. Please fund your wallet with testnet ETH.');
    }

    // Read compiled contract
    const contractPath = path.join(__dirname, 'EvidenceLocker.json');
    
    if (!fs.existsSync(contractPath)) {
      console.log('⚠️  Contract ABI not found. Please compile the contract first.');
      console.log('\nTo compile using Remix:');
      console.log('1. Go to https://remix.ethereum.org');
      console.log('2. Create a new file: EvidenceLocker.sol');
      console.log('3. Paste the contract code from src/contracts/EvidenceLocker.sol');
      console.log('4. Compile the contract');
      console.log('5. Download the ABI and bytecode');
      console.log('6. Save as src/contracts/EvidenceLocker.json with format:');
      console.log('   { "abi": [...], "bytecode": "0x..." }\n');
      return;
    }

    const contractJSON = JSON.parse(fs.readFileSync(contractPath, 'utf8'));

    // Create contract factory
    const factory = new ethers.ContractFactory(
      contractJSON.abi,
      contractJSON.bytecode,
      wallet
    );

    // Deploy contract
    console.log('📝 Deploying contract...');
    const contract = await factory.deploy();
    
    console.log('⏳ Waiting for deployment confirmation...');
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();

    console.log('\n✅ Contract deployed successfully!');
    console.log(`📍 Contract Address: ${contractAddress}`);
    console.log(`🔗 Transaction Hash: ${contract.deploymentTransaction().hash}`);
    
    // Update .env file
    console.log('\n📝 Updating .env file...');
    const envPath = path.join(__dirname, '../../.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
      if (envContent.includes('CONTRACT_ADDRESS=')) {
        envContent = envContent.replace(
          /CONTRACT_ADDRESS=.*/,
          `CONTRACT_ADDRESS=${contractAddress}`
        );
      } else {
        envContent += `\nCONTRACT_ADDRESS=${contractAddress}\n`;
      }
    } else {
      envContent = `CONTRACT_ADDRESS=${contractAddress}\n`;
    }
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env file updated');

    console.log('\n🎉 Deployment complete!');
    console.log('\nNext steps:');
    console.log('1. Verify the contract on block explorer (optional)');
    console.log('2. Start the backend server: npm start');
    console.log('3. Test the API endpoints\n');

  } catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    
    if (error.message.includes('insufficient funds')) {
      console.log('\n💡 Get testnet ETH:');
      console.log('   Sepolia: https://sepoliafaucet.com');
      console.log('   Mumbai: https://faucet.polygon.technology');
    }
    
    process.exit(1);
  }
}

deployContract();
