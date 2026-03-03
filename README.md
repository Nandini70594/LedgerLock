# 🔐 LedgerLock  
### Blockchain-Powered Digital Evidence Management System
LedgerLock is a full-stack web application designed to securely manage digital evidence using blockchain verification and decentralized storage.
The system ensures tamper-proof record keeping, transparent audit trails, and secure chain-of-custody tracking for digital evidence.

## 🚀 Key Features

### 🔑 Authentication & Authorization
- JWT-based authentication (Access + Refresh Tokens)
- Role-Based Access Control (Admin, Officer, Investigator)
- Secure password hashing using bcrypt

### 📦 Evidence Management
- Upload digital evidence files
- IPFS decentralized file storage via Pinata
- Blockchain hash verification for integrity
- Chain-of-custody tracking
- Evidence ownership transfer
- Access request & approval workflow

### 📊 Dashboard & Admin Controls
- Admin dashboard statistics
- View all users and evidence
- Approve / reject access requests
- Complete audit trail visibility

---

## 🏗 System Architecture

Frontend (React + Vite + Tailwind)  
↓  
Express API (Node.js)  
↓  
MongoDB (Metadata Storage)  
IPFS (File Storage)  
Ethereum Smart Contract (Integrity Verification)

---

## 🛠 Tech Stack

### 💻 Frontend
- React
- Vite
- TypeScript
- Tailwind CSS
- shadcn-ui

### ⚙ Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### ⛓ Blockchain
- Solidity Smart Contract
- Ethereum (Sepolia / Mumbai Testnet)
- Ethers.js

### 📦 Storage
- IPFS via Pinata

---

## 📂 Project Structure

```
ledgerlock/
├── frontend/              # React + Vite frontend
├── backend/               # Express backend
│   ├── src/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── services/
│   └── contracts/
├── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/ledgerlock.git
cd ledgerlock
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Configure `.env` with:

- MongoDB URI
- JWT secrets
- Ethereum RPC URL
- Wallet private key
- Smart contract address
- Pinata API credentials

Backend runs at:
```
http://localhost:5000
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:
```
http://localhost:5173
```

---

## ⛓ Smart Contract Deployment

1. Deploy `EvidenceLocker.sol` using Remix or Hardhat  
2. Copy deployed contract address  
3. Add it to backend `.env`  
4. Save ABI inside `contracts/` folder  

---

## 🔒 Security Features

- JWT Access & Refresh Tokens
- Role-based authorization middleware
- bcrypt password hashing
- Input validation using express-validator
- Secure headers with Helmet
- CORS configuration
- Rate limiting
- Blockchain-based integrity verification
- Audit logging with Winston

---

## 📊 Logging

Logs stored in:

```
backend/logs/
```

Includes:
- Error logs
- Combined logs
- Timestamped structured logging

---

## 🎯 Use Case

LedgerLock can be used for:

- Law enforcement evidence management
- Legal documentation verification
- Secure forensic data storage
- Research projects on blockchain integrity systems

---

## 🧠 Learning Outcomes

- Full-stack system architecture design
- Smart contract integration with backend APIs
- Decentralized file storage using IPFS
- Secure authentication and role-based systems
- Designing scalable RESTful APIs
- Building production-level backend security

---

## 📌 Future Improvements

- Zero-Knowledge Proof integration
- Multi-chain support
- Automated periodic integrity verification
- Cloud deployment (AWS / GCP)
- Advanced analytics dashboard

---

## 👩‍💻 Author

**Nandini Rahane**  
Computer Engineering Student  
Vishwakarma Institute of Technology, Pune  

Interested in backend systems, blockchain, and secure digital infrastructure.

---

## 📄 License

MIT License