# LedgerLock Backend - Blockchain-Powered Digital Evidence Locker

A production-ready backend system for managing digital evidence with blockchain verification and IPFS storage.

## 🚀 Features

- **JWT Authentication** with access and refresh tokens
- **Role-Based Access Control** (Admin, Officer, Investigator)
- **IPFS Storage** via Pinata for decentralized file storage
- **Ethereum Smart Contract** integration for immutable evidence tracking
- **Complete Audit Trail** with blockchain verification
- **Chain of Custody** tracking
- **Access Request System** with admin approval workflow
- **MongoDB** for metadata and relational data
- **Production-ready** error handling, logging, and validation

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- Ethereum wallet with testnet ETH (Sepolia or Mumbai)
- Pinata account for IPFS storage

## 🛠️ Installation

1. **Clone and navigate to the backend directory:**
   ```bash
   cd ledgerlock-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and fill in your credentials:
   - MongoDB connection string
   - JWT secrets (generate strong random strings)
   - Ethereum RPC URL (get from Infura/Alchemy)
   - Wallet private key
   - Pinata API credentials

4. **Get Testnet ETH:**
   - **Sepolia:** https://sepoliafaucet.com
   - **Mumbai:** https://faucet.polygon.technology

5. **Get Pinata API Keys:**
   - Sign up at https://pinata.cloud
   - Go to API Keys section
   - Create new key with pinning permissions
   - Copy API Key, Secret, and JWT to `.env`

## 📝 Smart Contract Deployment

### Option 1: Using Remix (Recommended for beginners)

1. Go to https://remix.ethereum.org
2. Create new file: `EvidenceLocker.sol`
3. Copy content from `src/contracts/EvidenceLocker.sol`
4. Compile with Solidity 0.8.19+
5. Deploy to Sepolia/Mumbai testnet
6. Copy deployed contract address to `.env`
7. Download ABI and save as `src/contracts/EvidenceLocker.json`:
   ```json
   {
     "abi": [...paste ABI here...],
     "bytecode": "0x...paste bytecode here..."
   }
   ```

### Option 2: Using Hardhat (Advanced)

1. Install Hardhat:
   ```bash
   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
   ```

2. Initialize Hardhat:
   ```bash
   npx hardhat init
   ```

3. Copy `EvidenceLocker.sol` to `contracts/` folder

4. Compile:
   ```bash
   npx hardhat compile
   ```

5. Deploy:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

### Option 3: Using deployment script

1. Compile contract using Remix and save ABI/bytecode
2. Run deployment script:
   ```bash
   npm run deploy-contract
   ```

## 🗄️ Database Setup

1. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

2. **Seed the database** with sample users:
   ```bash
   npm run seed
   ```

   This creates three test users:
   - **Admin:** admin@ledgerlock.com / admin123
   - **Officer:** officer@ledgerlock.com / officer123
   - **Investigator:** investigator@ledgerlock.com / investigator123

## 🚀 Running the Server

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

Server will start on `http://localhost:5000`

## 📡 API Endpoints

### Authentication APIs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| POST | `/api/auth/refresh` | Refresh access token | Public |
| POST | `/api/auth/logout` | Logout user | Private |
| GET | `/api/auth/me` | Get current user | Private |

### Evidence APIs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/evidence/upload` | Upload evidence | Officer, Admin |
| GET | `/api/evidence/:id` | Get evidence by ID | Private |
| GET | `/api/evidence/user/:id` | Get user's evidence | Private |
| POST | `/api/evidence/transfer` | Transfer ownership | Owner, Admin |
| POST | `/api/evidence/request-access` | Request access | Private |
| GET | `/api/evidence/audit/:id` | Get audit trail | Private |

### Admin APIs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin/requests` | Get all access requests | Admin |
| POST | `/api/admin/approve-request` | Approve access request | Admin |
| POST | `/api/admin/reject-request` | Reject access request | Admin |
| GET | `/api/admin/users` | Get all users | Admin |
| GET | `/api/admin/evidence` | Get all evidence | Admin |
| GET | `/api/admin/stats` | Get dashboard stats | Admin |

## 🧪 Testing the API

### 1. Register a user:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Officer",
    "email": "test@example.com",
    "password": "password123",
    "role": "officer",
    "badgeNumber": "TEST001",
    "department": "Testing"
  }'
```

### 2. Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 3. Upload evidence (use the accessToken from login):
```bash
curl -X POST http://localhost:5000/api/evidence/upload \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/path/to/evidence.jpg" \
  -F "caseNumber=CASE-2024-001" \
  -F "title=Crime Scene Photo" \
  -F "description=Photo of evidence at scene" \
  -F "category=image" \
  -F "location=123 Main St" \
  -F "collectionDate=2024-01-15"
```

## 🏗️ Project Structure

```
ledgerlock-backend/
├── src/
│   ├── config/
│   │   ├── blockchain.js      # Blockchain configuration
│   │   └── database.js        # MongoDB connection
│   ├── contracts/
│   │   ├── EvidenceLocker.sol # Smart contract
│   │   ├── EvidenceLocker.json # Compiled contract ABI
│   │   └── deploy.js          # Deployment script
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   └── evidenceController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   ├── errorHandler.js    # Global error handler
│   │   ├── upload.js          # File upload config
│   │   └── validation.js      # Request validation
│   ├── models/
│   │   ├── AccessRequest.js
│   │   ├── AuditTrail.js
│   │   ├── Evidence.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   └── evidenceRoutes.js
│   ├── services/
│   │   ├── auditService.js    # Audit trail management
│   │   ├── blockchainService.js # Blockchain interactions
│   │   └── ipfsService.js     # IPFS file storage
│   ├── utils/
│   │   ├── logger.js          # Winston logger
│   │   └── seed.js            # Database seeding
│   └── app.js                 # Express app setup
├── logs/                      # Application logs
├── .env                       # Environment variables
├── .env.example              # Environment template
├── .gitignore
├── package.json
├── README.md
└── server.js                 # Entry point
```

## 🔒 Security Features

- **JWT Authentication** with separate access and refresh tokens
- **Password hashing** using bcrypt
- **Role-based authorization** middleware
- **Rate limiting** to prevent abuse
- **Helmet.js** for security headers
- **Input validation** using express-validator
- **CORS** configuration
- **File type validation** for uploads
- **Blockchain verification** for evidence integrity

## 📊 Logging

Logs are stored in the `logs/` directory:
- `error.log` - Error level logs
- `combined.log` - All logs

Winston logger is configured with:
- Timestamp
- Log rotation (5MB max, 5 files)
- Console output in development
- JSON format for production

## 🔧 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| NODE_ENV | Environment | development/production |
| MONGODB_URI | MongoDB connection | mongodb://localhost:27017/ledgerlock |
| JWT_ACCESS_SECRET | Access token secret | random_string_here |
| JWT_REFRESH_SECRET | Refresh token secret | random_string_here |
| JWT_ACCESS_EXPIRY | Access token expiry | 15m |
| JWT_REFRESH_EXPIRY | Refresh token expiry | 7d |
| BLOCKCHAIN_NETWORK | Network name | sepolia |
| RPC_URL | Ethereum RPC URL | https://sepolia.infura.io/v3/... |
| PRIVATE_KEY | Wallet private key | 0x... |
| CONTRACT_ADDRESS | Deployed contract | 0x... |
| PINATA_API_KEY | Pinata API key | ... |
| PINATA_SECRET_KEY | Pinata secret | ... |
| PINATA_JWT | Pinata JWT token | ... |

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network access if using MongoDB Atlas

### Blockchain Transaction Fails
- Ensure wallet has sufficient testnet ETH
- Check RPC URL is correct
- Verify contract address is deployed

### IPFS Upload Fails
- Verify Pinata API credentials
- Check file size (max 100MB)
- Ensure file type is allowed

### Authentication Issues
- Check JWT secrets are set
- Verify token hasn't expired
- Ensure Authorization header format: `Bearer <token>`

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [Pinata Documentation](https://docs.pinata.cloud/)
- [Solidity Documentation](https://docs.soliditylang.org/)

## 📄 License

MIT License - feel free to use this project for your needs.

## 🤝 Support

For issues or questions, please create an issue in the repository.
