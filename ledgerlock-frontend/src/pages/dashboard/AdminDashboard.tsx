import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Activity, Briefcase, FileText } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const API_BASE = 'http://localhost:5000/api';

type AdminStats = {
  totalUsers: number;
  totalEvidence: number;
  totalCases: number;
};

type RecentEvidenceItem = {
  id: string;
  title: string;
  caseNumber: string;
  category: string;
  status: string;
  fileSize?: number;
  createdAt: string;
  uploadedBy?: {
    name?: string;
    email?: string;
  };
};

const AdminDashboard = () => {
  const { token } = useAuth();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recent, setRecent] = useState<RecentEvidenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1) core stats
        const resStats = await fetch(`${API_BASE}/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const jsonStats = await resStats.json();
        if (!resStats.ok || !jsonStats.success) throw new Error(jsonStats.message);
        const { totalUsers, totalEvidence, totalCases } = jsonStats.data;
        setStats({ totalUsers, totalEvidence, totalCases });

        // 2) recent evidence
        const resRecent = await fetch(`${API_BASE}/admin/recent-evidence`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const jsonRecent = await resRecent.json();
        if (resRecent.ok && jsonRecent.success) {
          setRecent(jsonRecent.data);
        } else {
          setRecent([]);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load admin dashboard'
        );
        setStats(null);
        setRecent([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !stats) {
    return (
      <DashboardLayout>
        <div className="space-y-6 max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">
                {error || 'Unable to load stats'}
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and analytics</p>
        </div>

        {/* 3 stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Total users registered
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Evidence</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalEvidence}</div>
              <p className="text-xs text-muted-foreground">
                Evidence records stored
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cases</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCases}</div>
              <p className="text-xs text-muted-foreground">
                Cases being tracked
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent evidence list instead of trend line */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Evidence Uploads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No evidence has been uploaded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {recent.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between border rounded-md px-3 py-2"
                  >
                    <div className="flex items-start gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{e.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Case {e.caseNumber} · {e.category} ·{' '}
                          {new Date(e.createdAt).toLocaleString()}
                        </p>
                        {e.uploadedBy && (
                          <p className="text-xs text-muted-foreground">
                            Uploaded by {e.uploadedBy.name || e.uploadedBy.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-semibold uppercase text-muted-foreground">
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
