import { useState, useEffect } from 'react';
import { dashboardApi } from '@/services/apiService';

interface LawyerDashboardData {
  evidence: {
    uploaded: number;
    active: number;
    owned: number;
  };
  accessRequests: {
    pending: number;
    approved: number;
    rejected: number;
    recent: any[];
  };
  accessibleEvidence: any[];
  myCases: Array<{
    _id: string;
    evidenceCount: number;
    lastUpdated: string;
  }>;
  recentActivity: any[];
  activityTrends: any[];
  notifications: {
    unread: number;
    recent: any[];
  };
}

export const useLawyerDashboard = () => {
  const [data, setData] = useState<LawyerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardApi.getLawyerDashboard();
      if (response.success && response.data) {
        setData(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching lawyer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return { data, loading, error, refetch: fetchDashboard };
};
