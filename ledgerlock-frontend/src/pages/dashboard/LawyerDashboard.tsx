import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { FileText, HardDrive, Briefcase, Loader2, AlertCircle } from 'lucide-react';
import { useLawyerDashboard } from '@/hooks/useLawyerDashboard';
import { useAuth } from '@/contexts/AuthContext';

const LawyerDashboard = () => {
  const { data: dashboardData, loading, error, refetch } = useLawyerDashboard();
  const { user, token } = useAuth();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <p className="text-lg text-muted-foreground">{error}</p>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (!dashboardData) return null;

  const formatFileSize = (bytes: number) => {
    if (bytes <= 0) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024)
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your evidence management
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">My Evidence</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboardData.evidence.uploaded}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.evidence.active} active items
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Accessible Evidence
              </CardTitle>
              <HardDrive className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboardData.evidence.uploaded}
              </div>
              <p className="text-xs text-muted-foreground">Can access</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">My Cases</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboardData.myCases.length}
              </div>
              <p className="text-xs text-muted-foreground">Active cases</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Evidence - Active only, no actions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Evidence</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="active">
              <TabsList>
                <TabsTrigger value="active">Active</TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="space-y-4 mt-4">
                {dashboardData.recentActivity.length > 0 ? (
                  dashboardData.recentActivity.slice(0, 5).map((activity: any) => {
                    const ev = activity.evidenceId || {};
                    const sizeLabel = formatFileSize(ev.fileSize || 0);
                    const meta =
                      (ev.category ? ev.category : '') +
                      (sizeLabel ? (ev.category ? ' • ' : '') + sizeLabel : '');

                    return (
                      <Card key={activity._id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-medium">
                                  {ev.caseNumber || ''}
                                </span>
                                <Badge variant="default">{activity.action}</Badge>
                              </div>
                              <p className="text-sm font-medium">
                                {ev.title ||
                                  ev.fileName ||
                                  ev.originalName ||
                                  'Evidence'}
                              </p>
                              {meta && (
                                <p className="text-sm text-muted-foreground">
                                  {meta}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                {formatTimeAgo(activity.createdAt)}
                              </p>
                            </div>
                            <div />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No recent activity
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default LawyerDashboard;
