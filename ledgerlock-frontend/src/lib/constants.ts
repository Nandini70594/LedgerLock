import { Role, SecurityQuestion } from '@/types';

export const ROLES = {
  LAWYER: {
    view: true,
    upload: true,
    download: true,
    share: true,
    audit: true,
  },
  ADMIN: {
    all: true,
    manage_users: true,
    analytics: true,
  },
  VIEWER: {
    view: true,
    audit: true,
  },
} as const;

export const EVIDENCE_TYPES = [
  { ext: 'pdf', label: 'PDF Document', mime: 'application/pdf' },
  { ext: 'docx', label: 'Word Document', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  { ext: 'jpg', label: 'JPEG Image', mime: 'image/jpeg' },
  { ext: 'jpeg', label: 'JPEG Image', mime: 'image/jpeg' },
  { ext: 'png', label: 'PNG Image', mime: 'image/png' },
  { ext: 'mp4', label: 'MP4 Video', mime: 'video/mp4' },
  { ext: 'avi', label: 'AVI Video', mime: 'video/x-msvideo' },
  { ext: 'wav', label: 'WAV Audio', mime: 'audio/wav' },
  { ext: 'mp3', label: 'MP3 Audio', mime: 'audio/mpeg' },
  { ext: 'eml', label: 'Email File', mime: 'message/rfc822' },
  { ext: 'xlsx', label: 'Excel Spreadsheet', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  { ext: 'csv', label: 'CSV File', mime: 'text/csv' },
  { ext: 'txt', label: 'Text File', mime: 'text/plain' },
  { ext: 'zip', label: 'ZIP Archive', mime: 'application/zip' },
  { ext: 'e01', label: 'EnCase Image', mime: 'application/octet-stream' },
  { ext: 'msg', label: 'Outlook Message', mime: 'application/vnd.ms-outlook' },
  { ext: 'pst', label: 'Outlook Data', mime: 'application/vnd.ms-outlook-pst' },
  { ext: 'webm', label: 'WebM Video', mime: 'video/webm' },
];

export const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024; // 2GB
export const MAX_TOTAL_UPLOAD = 10 * 1024 * 1024 * 1024; // 10GB

export const SECURITY_QUESTIONS: SecurityQuestion[] = [
  { id: '1', question: 'What was the name of your first pet?' },
  { id: '2', question: 'What city were you born in?' },
  { id: '3', question: 'What is your mother\'s maiden name?' },
  { id: '4', question: 'What was the make of your first car?' },
  { id: '5', question: 'What is your favorite book?' },
];

export const MOCK_BLOCKCHAIN_EXPLORER = 'https://etherscan.io/tx/';

export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  SIGNUP: '/api/auth/signup',
  LOGOUT: '/api/auth/logout',
  EVIDENCE_LIST: '/api/evidence',
  EVIDENCE_UPLOAD: '/api/evidence/upload',
  EVIDENCE_DETAIL: '/api/evidence/:id',
  AUDIT_TRAIL: '/api/audit/:evidenceId',
  NOTIFICATIONS: '/api/notifications',
  USERS: '/api/users',
  ANALYTICS: '/api/analytics',
};

export const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD_LAWYER: '/dashboard/lawyer',
  DASHBOARD_ADMIN: '/dashboard/admin',
  EVIDENCE_LIST: '/evidence/list',
  EVIDENCE_UPLOAD: '/evidence/upload',
  EVIDENCE_DETAIL: '/evidence/:id',
  USERS: '/admin/users',
  ANALYTICS: '/admin/analytics',
  SETTINGS: '/settings',
};

export const getRoleBasedDashboard = (role: Role): string => {
  switch (role) {
    case 'ADMIN':
      return ROUTES.DASHBOARD_ADMIN;
    case 'LAWYER':
    case 'VIEWER':
    default:
      return ROUTES.DASHBOARD_LAWYER;
  }
};
