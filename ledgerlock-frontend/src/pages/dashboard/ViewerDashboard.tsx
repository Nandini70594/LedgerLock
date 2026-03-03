// import { useEffect, useState } from 'react';
// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
// import { Eye, FileText, Clock, HardDrive, Briefcase } from 'lucide-react';
// import { useAuth } from '@/contexts/AuthContext';

// interface ViewerStats {
//   totalEvidence: number;
//   assignedEvidence: number;
//   pendingReview: number;
//   storageUsedGB: number;
// }

// interface ViewerEvidence {
//   _id: string;
//   caseNumber: string;
//   clientName: string;
//   status: string;
//   assignedAt: string;
// }

// const API_BASE = 'http://localhost:5000/api';

// const ViewerDashboard = () => {
//   const { token } = useAuth();
//   const [stats, setStats] = useState<ViewerStats | null>(null);
//   const [recentEvidence, setRecentEvidence] = useState<ViewerEvidence[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (!token) return;

//     const fetchViewerData = async () => {
//       try {
//         setLoading(true);
//         setError(null);

//         const res = await fetch(`${API_BASE}/evidence/viewer/stats`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });

//         const json = await res.json();
//         if (!res.ok || !json.success) {
//           throw new Error(json.message || 'Failed to load viewer stats');
//         }

//         setStats({
//           totalEvidence: json.data.totalEvidence ?? 0,
//           assignedEvidence: json.data.assignedEvidence ?? 0,
//           pendingReview: json.data.pendingReview ?? 0,
//           storageUsedGB: json.data.storageUsedGB ?? 0,
//         });

//         // Recent assigned evidence for viewer
//         const recentRes = await fetch(`${API_BASE}/evidence/viewer/recent`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         const recentJson = await recentRes.json();
        
//         setRecentEvidence(recentJson.data?.map((e: any) => ({
//           _id: e._id,
//           caseNumber: e.caseNumber || 'EV-UNKNOWN',
//           clientName: e.clientName || e.currentOwner?.name || 'Unknown Client',
//           status: (e.status || 'PENDING').toUpperCase(),
//           assignedAt: new Date(e.assignedAt || e.createdAt).toLocaleString(),
//         })) || []);
//       } catch (err) {
//         setError(err instanceof Error ? err.message : 'Failed to load data');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchViewerData();
//   }, [token]);

//   if (loading || !stats) {
//     return (
//       <DashboardLayout>
//         <div className="space-y-6">
//           <h1 className="text-3xl font-bold tracking-tight">Viewer Dashboard</h1>
//           <p className="text-muted-foreground">Loading your assigned evidence...</p>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   if (error) {
//     return (
//       <DashboardLayout>
//         <div className="space-y-6">
//           <h1 className="text-3xl font-bold tracking-tight">Viewer Dashboard</h1>
//           <div className="p-8 text-center bg-destructive/5 border rounded-lg">
//             <p className="text-destructive font-medium">{error}</p>
//             <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
//               Retry
//             </Button>
//           </div>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout>
//       <div className="space-y-6">
//         <div>
//           <h1 className="text-3xl font-bold tracking-tight">Viewer Dashboard</h1>
//           <p className="text-muted-foreground">Review assigned evidence and cases</p>
//         </div>

//         {/* VIEWER-SPECIFIC Stats Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Total Evidence</CardTitle>
//               <FileText className="h-4 w-4 text-muted-foreground" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{stats.totalEvidence}</div>
//               <p className="text-xs text-muted-foreground">Available to review</p>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Assigned Cases</CardTitle>
//               <Eye className="h-4 w-4 text-primary" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{stats.assignedEvidence}</div>
//               <p className="text-xs text-muted-foreground">Directly assigned to you</p>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
//               <Clock className="h-4 w-4 text-warning" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{stats.pendingReview}</div>
//               <p className="text-xs text-muted-foreground">Needs your review</p>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Storage Viewed</CardTitle>
//               <HardDrive className="h-4 w-4 text-muted-foreground" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{stats.storageUsedGB.toFixed(1)}GB</div>
//               <p className="text-xs text-muted-foreground">Files you've accessed</p>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Viewer Recent Evidence - Read Only */}
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between">
//             <CardTitle>Recently Assigned Evidence</CardTitle>
//             <Badge variant="outline" className="text-xs">
//               {recentEvidence.length} items
//             </Badge>
//           </CardHeader>
//           <CardContent className="p-0">
//             {recentEvidence.length === 0 ? (
//               <div className="p-12 text-center">
//                 <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//                 <h3 className="text-lg font-medium mb-2">No evidence assigned</h3>
//                 <p className="text-muted-foreground">
//                   Check back later for new assignments.
//                 </p>
//               </div>
//             ) : (
//               <div className="divide-y divide-border">
//                 {recentEvidence.map((evidence) => (
//                   <div key={evidence._id} className="p-6 hover:bg-accent hover:cursor-pointer transition-colors">
//                     <div className="flex items-start justify-between gap-4">
//                       <div className="space-y-2 flex-1">
//                         <div className="flex items-center gap-2">
//                           <span className="font-mono font-semibold text-lg bg-muted px-2 py-1 rounded-md">
//                             {evidence.caseNumber}
//                           </span>
//                           <Badge variant={evidence.status === 'VERIFIED' ? 'default' : 'secondary'}>
//                             {evidence.status}
//                           </Badge>
//                         </div>
//                         <p className="text-sm font-medium text-foreground">
//                           Client: <span className="font-normal">{evidence.clientName}</span>
//                         </p>
//                         <p className="text-xs text-muted-foreground">
//                           Assigned {evidence.assignedAt}
//                         </p>
//                       </div>
//                       <div className="flex flex-col items-end gap-1">
//                         <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
//                           <Eye className="h-4 w-4" />
//                         </Button>
//                         <span className="text-xs text-muted-foreground">View</span>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default ViewerDashboard;


import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, FileText, Briefcase, ChevronRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5000/api';

type ViewerCase = {
  _id: string;
  caseNumber: string;
  evidenceCount: number;
  status: string;
  createdAt: string;
};

const ViewerDashboard = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [cases, setCases] = useState<ViewerCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalEvidence = cases.reduce(
    (sum, c) => sum + (c.evidenceCount || 0),
    0
  );

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/cases/viewer`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message);
        setCases(json.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load dashboard data'
        );
        setCases([]);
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
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-6 max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold">Viewer Dashboard</h1>
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">{error}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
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
          <h1 className="text-3xl font-bold">Viewer Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of evidence in your assigned cases
          </p>
        </div>

        {/* Two main cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Evidence in assigned cases */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Evidence in Assigned Cases
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
<CardContent>
  <div className="text-3xl font-bold">{totalEvidence}</div>
  <p className="text-xs text-muted-foreground mt-1">
    Total evidence items across all cases you are part of
  </p>
</CardContent>
          </Card>

          {/* Assigned cases */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assigned Cases</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{cases.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Cases where you are a lead or team member
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Next steps / small list so page isn’t empty */}
        <Card>
          <CardHeader>
            <CardTitle>Next steps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {cases.length === 0 ? (
              <p className="text-muted-foreground">
                You do not have any assigned cases yet. Check back later when a lawyer
                or admin assigns you to a case.
              </p>
            ) : (
              <>
                <p className="text-muted-foreground">
                  Start by opening one of your active cases and reviewing its evidence.
                </p>
                <div className="space-y-2">
                  {cases.slice(0, 3).map((c) => (
                    <div
                      key={c._id}
                      className="flex items-center justify-between border rounded-md px-3 py-2"
                    >
                      <div>
                        <p className="font-mono text-sm break-all">{c.caseNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.evidenceCount} evidence item
                          {c.evidenceCount !== 1 ? 's' : ''} ·{' '}
                          {new Date(c.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant="secondary" className="mr-2">
                        {c.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={() => navigate('/viewer/cases')}
                >
                  Open My Cases <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ViewerDashboard;
