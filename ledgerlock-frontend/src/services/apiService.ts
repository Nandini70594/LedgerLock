/**
 * API Service for LedgerLock
 * Handles all HTTP requests to the backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

class ApiService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('ledgerlock_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T>(response);
  }
}

export const apiService = new ApiService();

// Dashboard API calls
export const dashboardApi = {
  getAdminDashboard: () => 
    apiService.get<ApiResponse<any>>('/dashboard/admin'),
  
  getLawyerDashboard: () =>
  apiService.get<ApiResponse<any>>('/lawyer/dashboard'),

  getSystemHealth: () => 
    apiService.get<ApiResponse<any>>('/dashboard/system-health'),
  
  getActivityFeed: (params?: { limit?: number; page?: number; userId?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.userId) queryParams.append('userId', params.userId);
    
    const query = queryParams.toString();
    return apiService.get<ApiResponse<any>>(`/dashboard/activity-feed${query ? `?${query}` : ''}`);
  },
};

// Admin API calls
export const adminApi = {
  getAccessRequests: (status?: string) => {
    const query = status ? `?status=${status}` : '';
    return apiService.get<ApiResponse<any>>(`/admin/requests${query}`);
  },
  
  approveRequest: (data: { requestId: string; reviewNotes?: string; expiresInDays?: number }) =>
    apiService.post<ApiResponse<any>>('/admin/approve-request', data),
  
  rejectRequest: (data: { requestId: string; reviewNotes?: string }) =>
    apiService.post<ApiResponse<any>>('/admin/reject-request', data),
  
  getAllUsers: () =>
    apiService.get<ApiResponse<any>>('/admin/users'),
  
  getAllEvidence: () =>
    apiService.get<ApiResponse<any>>('/admin/evidence'),
  
  getStats: () =>
    apiService.get<ApiResponse<any>>('/admin/stats'),
};

export default apiService;
