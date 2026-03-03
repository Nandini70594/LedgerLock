export type Role = 'LAWYER' | 'ADMIN' | 'VIEWER';

export type EvidenceStatus = 'PENDING' | 'VERIFIED' | 'ARCHIVED' | 'REJECTED';

export type EvidenceSensitivity = 'PUBLIC' | 'INTERNAL' | 'CLASSIFIED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  casesAssigned?: number;
  lastLogin?: string;
  createdAt: string;
}

export interface Evidence {
  id: string;
  caseId: string;
  caseNumber: string;
  clientName: string;
  description: string;
  tags: string[];
  sensitivity: EvidenceSensitivity;
  status: EvidenceStatus;
  files: EvidenceFile[];
  totalSize: number;
  uploadedBy: string;
  uploadedAt: string;
  ipfsHash?: string;
  txHash?: string;
  blockNumber?: number;
  verifiedAt?: string;
}

export interface EvidenceFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnail?: string;
  uploadProgress?: number;
}

export interface AuditEvent {
  id: string;
  evidenceId: string;
  userId: string;
  userName: string;
  action: 'UPLOAD' | 'VIEW' | 'DOWNLOAD' | 'SHARE' | 'DELETE' | 'VERIFY';
  ipAddress: string;
  timestamp: string;
  details?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'EVIDENCE_VERIFIED' | 'EVIDENCE_SHARED' | 'CASE_ASSIGNED' | 'SYSTEM';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface SecurityQuestion {
  id: string;
  question: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface DashboardStats {
  totalEvidence: number;
  pendingReview: number;
  storageUsed: number;
  totalCases: number;
  activeUsers?: number;
  blockchainTxCount?: number;
}
