// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
// import { TrendingUp, TrendingDown, Users, FileText, HardDrive, Activity } from 'lucide-react';

// const Analytics = () => {
//   const overviewStats = {
//     totalUsers: 24,
//     totalEvidence: 156,
//     storageUsed: 48.7,
//     activeToday: 18,
//     changeUsers: '+12%',
//     changeEvidence: '+18%',
//     changeStorage: '+8%',
//     changeActive: '+5%',
//   };

//   const monthlyData = [
//     { month: 'Jan', users: 18, evidence: 98, storage: 32.4 },
//     { month: 'Feb', users: 20, evidence: 112, storage: 36.8 },
//     { month: 'Mar', users: 19, evidence: 105, storage: 38.2 },
//     { month: 'Apr', users: 22, evidence: 128, storage: 42.1 },
//     { month: 'May', users: 23, evidence: 145, storage: 46.3 },
//     { month: 'Jun', users: 24, evidence: 156, storage: 48.7 },
//   ];

//   const userActivityData = [
//     { hour: '00:00', activity: 2 },
//     { hour: '04:00', activity: 1 },
//     { hour: '08:00', activity: 12 },
//     { hour: '12:00', activity: 18 },
//     { hour: '16:00', activity: 15 },
//     { hour: '20:00', activity: 8 },
//   ];

//   const evidenceTypeData = [
//     { name: 'Documents', value: 45, color: 'hsl(var(--primary))' },
//     { name: 'Images', value: 30, color: 'hsl(var(--success))' },
//     { name: 'Videos', value: 15, color: 'hsl(var(--warning))' },
//     { name: 'Audio', value: 10, color: 'hsl(var(--danger))' },
//   ];

//   const roleDistribution = [
//     { name: 'Lawyers', value: 15, color: 'hsl(var(--primary))' },
//     { name: 'Admins', value: 3, color: 'hsl(var(--danger))' },
//     { name: 'Viewers', value: 6, color: 'hsl(var(--muted))' },
//   ];

//   return (
//     <DashboardLayout>
//       <div className="space-y-6">
//         <div>
//           <h1 className="text-3xl font-bold">Analytics</h1>
//           <p className="text-muted-foreground">Comprehensive system analytics and insights</p>
//         </div>

//         {/* Overview Stats */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Total Users</CardTitle>
//               <Users className="h-4 w-4 text-muted-foreground" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{overviewStats.totalUsers}</div>
//               <p className="text-xs text-success flex items-center mt-1">
//                 <TrendingUp className="h-3 w-3 mr-1" />
//                 {overviewStats.changeUsers} from last month
//               </p>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Total Evidence</CardTitle>
//               <FileText className="h-4 w-4 text-muted-foreground" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{overviewStats.totalEvidence}</div>
//               <p className="text-xs text-success flex items-center mt-1">
//                 <TrendingUp className="h-3 w-3 mr-1" />
//                 {overviewStats.changeEvidence} from last month
//               </p>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
//               <HardDrive className="h-4 w-4 text-muted-foreground" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{overviewStats.storageUsed}GB</div>
//               <p className="text-xs text-success flex items-center mt-1">
//                 <TrendingUp className="h-3 w-3 mr-1" />
//                 {overviewStats.changeStorage} from last month
//               </p>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium">Active Today</CardTitle>
//               <Activity className="h-4 w-4 text-success" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{overviewStats.activeToday}</div>
//               <p className="text-xs text-success flex items-center mt-1">
//                 <TrendingUp className="h-3 w-3 mr-1" />
//                 {overviewStats.changeActive} from yesterday
//               </p>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Detailed Analytics Tabs */}
//         <Tabs defaultValue="growth" className="space-y-6">
//           <TabsList>
//             <TabsTrigger value="growth">Growth Metrics</TabsTrigger>
//             <TabsTrigger value="activity">User Activity</TabsTrigger>
//             <TabsTrigger value="distribution">Distribution</TabsTrigger>
//           </TabsList>

//           {/* Growth Metrics */}
//           <TabsContent value="growth" className="space-y-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle>Monthly Growth Trends</CardTitle>
//                 <CardDescription>Track users, evidence, and storage growth over time</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <ResponsiveContainer width="100%" height={400}>
//                   <LineChart data={monthlyData}>
//                     <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
//                     <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
//                     <YAxis stroke="hsl(var(--muted-foreground))" />
//                     <Tooltip 
//                       contentStyle={{ 
//                         backgroundColor: 'hsl(var(--card))',
//                         border: '1px solid hsl(var(--border))',
//                         borderRadius: '0.5rem'
//                       }}
//                     />
//                     <Legend />
//                     <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" strokeWidth={2} name="Users" />
//                     <Line type="monotone" dataKey="evidence" stroke="hsl(var(--success))" strokeWidth={2} name="Evidence" />
//                     <Line type="monotone" dataKey="storage" stroke="hsl(var(--warning))" strokeWidth={2} name="Storage (GB)" />
//                   </LineChart>
//                 </ResponsiveContainer>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* User Activity */}
//           <TabsContent value="activity" className="space-y-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle>User Activity Patterns</CardTitle>
//                 <CardDescription>Hourly user activity throughout the day</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <ResponsiveContainer width="100%" height={400}>
//                   <BarChart data={userActivityData}>
//                     <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
//                     <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" />
//                     <YAxis stroke="hsl(var(--muted-foreground))" />
//                     <Tooltip 
//                       contentStyle={{ 
//                         backgroundColor: 'hsl(var(--card))',
//                         border: '1px solid hsl(var(--border))',
//                         borderRadius: '0.5rem'
//                       }}
//                     />
//                     <Bar dataKey="activity" fill="hsl(var(--primary))" name="Active Users" />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Distribution */}
//           <TabsContent value="distribution" className="space-y-6">
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//               <Card>
//                 <CardHeader>
//                   <CardTitle>Evidence Type Distribution</CardTitle>
//                   <CardDescription>Breakdown by file type</CardDescription>
//                 </CardHeader>
//                 <CardContent>
//                   <ResponsiveContainer width="100%" height={300}>
//                     <PieChart>
//                       <Pie
//                         data={evidenceTypeData}
//                         cx="50%"
//                         cy="50%"
//                         labelLine={false}
//                         label={({ name, value }) => `${name}: ${value}%`}
//                         outerRadius={100}
//                         fill="hsl(var(--primary))"
//                         dataKey="value"
//                       >
//                         {evidenceTypeData.map((entry, index) => (
//                           <Cell key={`cell-${index}`} fill={entry.color} />
//                         ))}
//                       </Pie>
//                       <Tooltip />
//                     </PieChart>
//                   </ResponsiveContainer>
//                 </CardContent>
//               </Card>

//               <Card>
//                 <CardHeader>
//                   <CardTitle>User Role Distribution</CardTitle>
//                   <CardDescription>Breakdown by user role</CardDescription>
//                 </CardHeader>
//                 <CardContent>
//                   <ResponsiveContainer width="100%" height={300}>
//                     <PieChart>
//                       <Pie
//                         data={roleDistribution}
//                         cx="50%"
//                         cy="50%"
//                         labelLine={false}
//                         label={({ name, value }) => `${name}: ${value}`}
//                         outerRadius={100}
//                         fill="hsl(var(--primary))"
//                         dataKey="value"
//                       >
//                         {roleDistribution.map((entry, index) => (
//                           <Cell key={`cell-${index}`} fill={entry.color} />
//                         ))}
//                       </Pie>
//                       <Tooltip />
//                     </PieChart>
//                   </ResponsiveContainer>
//                 </CardContent>
//               </Card>
//             </div>
//           </TabsContent>
//         </Tabs>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default Analytics;


import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';

interface StatsData {
  totalCases?: number;
  totalUsers?: number;
  totalEvidence?: number;
  openCases?: number;
  blockchainTxCount?: number;
  uploadsTrend?: Array<{ month: string; uploads: number }>;
  hourlyActivity?: Array<{ hour: string; uploads: number }>;
  evidenceTypes?: Array<{ name: string; count: number; color?: string }>;
  roleDistribution?: Array<{ name: string; count: number; color?: string }>;
  changeCases?: string;
  changeEvidence?: string;
  changeUsers?: string;
  changeOpenCases?: string;
  changeBlockchain?: string;
}

export default function Analytics() {
  const { token } = useAuth(); // <- uses ledgerlock_token from AuthContext
  const [stats, setStats] = useState<StatsData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch('http://localhost:5000/api/admin/stats', {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch stats: ${res.status}`);
        }

        const json = await res.json();
        console.log('Admin stats data:', json.data);
        setStats(json.data || {});
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load stats');
        console.error('Stats fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchStats();
    } else {
      setLoading(false);
      setError('Missing auth token. Please log in again as admin.');
    }
  }, [token]);

  const uploadsTrend = stats.uploadsTrend || [];
  const hourlyActivity = stats.hourlyActivity || [];
  const evidenceTypes = stats.evidenceTypes || [];
  const roleDistribution = stats.roleDistribution || [];
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Real-time system metrics and evidence insights
          </p>
        </div>

        {loading && (
          <div className="text-center py-12 text-muted-foreground">
            Loading analytics...
          </div>
        )}

        {!loading && error && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-destructive">{error}</p>
            </CardContent>
          </Card>
        )}

        {!loading && !error && (
          <>
            {/* Metric cards */}
            <div className="grid gap-4 md:grid-cols-5">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Cases</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalCases || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.changeCases || 'No recent change'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Open Cases</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.openCases || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.changeOpenCases || 'Current open workload'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.changeUsers || 'Recent user activity'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Evidence Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalEvidence || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.changeEvidence || 'New evidence this period'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Blockchain Secured</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.blockchainTxCount || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.changeBlockchain || 'On-chain proofs'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <Tabs defaultValue="growth" className="space-y-4">
              <TabsList>
                <TabsTrigger value="growth">Growth Trends</TabsTrigger>
                <TabsTrigger value="distribution">Distribution</TabsTrigger>
              </TabsList>

              {/* Growth tab */}
              <TabsContent value="growth" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Uploads</CardTitle>
                    <CardDescription>Evidence uploads over recent months</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {uploadsTrend.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={uploadsTrend}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="uploads"
                            stroke="#10b981"
                            strokeWidth={2}
                            name="Uploads"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No upload history available
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Today&apos;s Activity</CardTitle>
                    <CardDescription>Hourly evidence uploads</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {hourlyActivity.length > 0 ? (
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={hourlyActivity}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="hour" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="uploads" fill="#3b82f6" name="Uploads" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No activity recorded today
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Distribution tab */}
              <TabsContent value="distribution" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>File Type Distribution</CardTitle>
                      <CardDescription>
                        Documents, images, videos, audio breakdown
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {evidenceTypes.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                          <PieChart>
                            <Pie
                              data={evidenceTypes}
                              cx="50%"
                              cy="50%"
                              outerRadius={80}
                              dataKey="count"
                              nameKey="name"
                            >
                              {evidenceTypes.map((entry, index) => (
                                <Cell
                                  key={`ev-${index}`}
                                  fill={entry.color || colors[index % colors.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No evidence distribution data
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>User Role Distribution</CardTitle>
                      <CardDescription>
                        Admin, investigators, viewers breakdown
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {roleDistribution.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                          <PieChart>
                            <Pie
                              data={roleDistribution}
                              cx="50%"
                              cy="50%"
                              outerRadius={80}
                              dataKey="count"
                              nameKey="name"
                            >
                              {roleDistribution.map((entry, index) => (
                                <Cell
                                  key={`role-${index}`}
                                  fill={entry.color || colors[index % colors.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No user distribution data
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

