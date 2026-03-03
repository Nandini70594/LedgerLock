import { useState, useEffect } from 'react';
import { dashboardApi } from '@/services/apiService';

interface AdminDashboardData {
  users: {
    total: number;
    active: number;
    newToday: number;
    byRole: Array<{ _id: string; count: number }>;
  };
  evidence: {
    total: number;
    uploadedToday: number;
    uploadedThisWeek: number;
    byCategory: Array<{ _id: string; count: number }>;
    byStatus: Array<{ _id: string; count: number }>;
  };
  accessRequests: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    requestsToday: number;
  };
  storage: {
    totalSize: number;
    avgSize: number;
  };
  recentActivity: any[];
  activityTrends: any[];
  topActiveUsers: any[];
}

export const useAdminDashboard = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardApi.getAdminDashboard();
      if (response.success && response.data) {
        setData(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return { data, loading, error, refetch: fetchDashboard };
};
