// import { useEffect, useState } from 'react';
// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { FileText, Users, Loader2 } from 'lucide-react';
// import { useAuth } from '@/contexts/AuthContext';

// type AdminCase = {
//   _id: string;
//   caseNumber: string;
//   status: string;
//   createdAt: string;
//   evidenceCount: number;
//   lead?: {
//     _id: string;
//     name: string;
//     email: string;
//   };
//   team?: {
//     _id: string;
//     name: string;
//     email: string;
//   }[];
// };


// type CaseEvidence = {
//   _id: string;
//   title: string;
//   category: string;
//   status: string;
//   fileSize: number;
//   ipfsHash: string;
//   blockchainHash: string;
//   uploadedAt: string;
// };

// type UserOption = {
//   _id: string;
//   name: string;
//   email: string;
// };

// const API_BASE = 'http://localhost:5000/api';

// const AdminCasesPage = () => {
//   const { token } = useAuth();
//   const [cases, setCases] = useState<AdminCase[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   // evidence modal
//   const [selectedCase, setSelectedCase] = useState<AdminCase | null>(null);
//   const [caseEvidences, setCaseEvidences] = useState<CaseEvidence[]>([]);
//   const [loadingEvidence, setLoadingEvidence] = useState(false);

//   // assign dialog
//   const [assignOpen, setAssignOpen] = useState(false);
//   const [users, setUsers] = useState<UserOption[]>([]);
//   const [selectedUserId, setSelectedUserId] = useState<string>('');
//   const [assigning, setAssigning] = useState(false);

//   // load all cases (admin)
//   useEffect(() => {
//     if (!token) return;
//     const loadCases = async () => {
//       try {
//         setLoading(true);
//         const res = await fetch(`${API_BASE}/cases/admin`, {
//   headers: { Authorization: `Bearer ${token}` },
// });
//         const json = await res.json();
//         if (!res.ok || !json.success) throw new Error(json.message);
//         setCases(json.data);
//       } catch (err) {
//         setError(err instanceof Error ? err.message : 'Failed to load cases');
//       } finally {
//         setLoading(false);
//       }
//     };
//     loadCases();
//   }, [token]);

//   // load evidence for a case
//   const openCase = async (c: AdminCase) => {
//     setSelectedCase(c);
//     setLoadingEvidence(true);
//     try {
//       const res = await fetch(`${API_BASE}/cases/${c._id}/evidence`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const json = await res.json();
//       if (!res.ok || !json.success) throw new Error(json.message);
//       setCaseEvidences(json.data);
//     } catch {
//       setCaseEvidences([]);
//     } finally {
//       setLoadingEvidence(false);
//     }
//   };

//   // open assign dialog (load investigators/viewers)
//   const openAssign = async () => {
//     if (!selectedCase) return;
//     setAssignOpen(true);
//     if (users.length > 0) return;
//     try {
//       const res = await fetch(`${API_BASE}/admin/users?role=investigator,viewer`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const json = await res.json();
//       if (!res.ok || !json.success) throw new Error(json.message);
//       setUsers(json.data);
//     } catch {
//       setUsers([]);
//     }
//   };

//   const handleAssign = async () => {
//     if (!selectedCase || !selectedUserId) return;
//     try {
//       setAssigning(true);
//       const res = await fetch(`${API_BASE}/cases/${selectedCase._id}/team`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({ userId: selectedUserId }),
//       });
//       const json = await res.json();
//       if (!res.ok || !json.success) throw new Error(json.message);
//       setAssignOpen(false);
//       setSelectedUserId('');
//       // no need to reload everything; team logic is backend-side
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setAssigning(false);
//     }
//   };

//   if (loading) {
//     return (
//       <DashboardLayout>
//         <div className="flex items-center justify-center h-64">
//           <Loader2 className="h-8 w-8 animate-spin text-primary" />
//         </div>
//       </DashboardLayout>
//     );
//   }

//   if (error) {
//     return (
//       <DashboardLayout>
//         <div className="space-y-6">
//           <h1 className="text-3xl font-bold">Cases</h1>
//           <Card className="bg-destructive/5 border-destructive/20">
//             <CardContent className="pt-6">
//               <p className="text-sm text-destructive">{error}</p>
//             </CardContent>
//           </Card>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout>
//       <div className="space-y-6">
//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="text-3xl font-bold">Cases</h1>
//             <p className="text-muted-foreground">
//               Manage cases, view evidence, and assign investigators
//             </p>
//           </div>
//         </div>

//         {cases.length === 0 ? (
//           <Card>
//             <CardContent className="py-12 text-center">
//               <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//               <h3 className="text-lg font-medium mb-2">No cases yet</h3>
//               <p className="text-muted-foreground">Upload evidence to create cases.</p>
//             </CardContent>
//           </Card>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             {cases.map((c) => (
//               <Card
//                 key={c._id}
//                 className="hover:shadow-md transition-shadow cursor-pointer"
//                 onClick={() => openCase(c)}
//               >
//                 <CardHeader>
//                   <div className="flex items-start justify-between gap-2">
//                     <div className="space-y-1">
//                       <CardTitle className="font-mono text-base break-all">
//                         {c.caseNumber}
//                       </CardTitle>
//                     </div>
//                     <Badge variant={c.status === 'OPEN' ? 'default' : 'secondary'}>
//                       {c.status}
//                     </Badge>
//                   </div>
//                 </CardHeader>
//                 <CardContent>
//                   <p className="text-xs text-muted-foreground">
//                     Created {new Date(c.createdAt).toLocaleDateString()}
//                   </p>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* Case details + evidence + assign */}
//       <Dialog open={!!selectedCase} onOpenChange={(o) => !o && setSelectedCase(null)}>
//         <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle>
//               Case {selectedCase?.caseNumber} 
//             </DialogTitle>
//           </DialogHeader>

//           <div className="flex justify-between items-center mb-4">
//             <h3 className="font-semibold">Evidence</h3>
//             <Button size="sm" variant="outline" onClick={openAssign}>
//               <Users className="h-4 w-4 mr-2" />
//               Assign Investigator
//             </Button>
//           </div>

//           {loadingEvidence ? (
//             <div className="flex items-center justify-center h-32">
//               <Loader2 className="h-6 w-6 animate-spin text-primary" />
//             </div>
//           ) : caseEvidences.length === 0 ? (
//             <p className="text-sm text-muted-foreground">No evidence in this case yet.</p>
//           ) : (
//             <div className="space-y-4">
//               {caseEvidences.map((e) => (
//                 <Card key={e._id}>
//                   <CardContent className="pt-4 pb-4">
//                     <div className="flex items-start justify-between">
//                       <div>
//                         <h4 className="font-semibold text-sm">{e.title}</h4>
//                         <p className="text-xs text-muted-foreground">{e.category}</p>
//                         <p className="text-xs text-muted-foreground">
//                           Size: {(e.fileSize / (1024 * 1024)).toFixed(2)} MB · Uploaded{' '}
//                           {new Date(e.uploadedAt).toLocaleDateString()}
//                         </p>
//                         <p className="text-[11px] text-muted-foreground break-all mt-1">
//                           IPFS: {e.ipfsHash}
//                         </p>
//                         <p className="text-[11px] text-muted-foreground break-all">
//                           TX: {e.blockchainHash}
//                         </p>
//                       </div>
//                       <Badge variant={e.status === 'VERIFIED' ? 'default' : 'secondary'}>
//                         {e.status}
//                       </Badge>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))}
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>

//       {/* Assign dialog */}
//       <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Assign investigator to this case</DialogTitle>
//           </DialogHeader>
//           {users.length === 0 ? (
//             <p className="text-sm text-muted-foreground">
//               No investigators/viewers loaded or available.
//             </p>
//           ) : (
//             <div className="space-y-4">
//               <Select value={selectedUserId} onValueChange={setSelectedUserId}>
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select investigator or viewer" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {users.map((u) => (
//                     <SelectItem key={u._id} value={u._id}>
//                       {u.name} ({u.email})
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <Button
//                 disabled={!selectedUserId || assigning}
//                 onClick={handleAssign}
//                 className="w-full"
//               >
//                 {assigning ? 'Assigning…' : 'Assign to Case'}
//               </Button>
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>
//     </DashboardLayout>
//   );
// };

// export default AdminCasesPage;


import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Users, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type AdminCase = {
  _id: string;
  caseNumber: string;
  status: string;
  createdAt: string;
  evidenceCount: number;
  lead?: {
    _id: string;
    name: string;
    email: string;
  };
  team?: {
    _id: string;
    name: string;
    email: string;
  }[];
};

type CaseEvidence = {
  _id: string;
  title: string;
  category: string;
  status: string;
  fileSize: number;
  ipfsHash: string;
  blockchainHash: string;
  uploadedAt: string;
};

type UserOption = {
  _id: string;
  name: string;
  email: string;
};

const API_BASE = 'http://localhost:5000/api';

const AdminCasesPage = () => {
  const { token } = useAuth();
  const [cases, setCases] = useState<AdminCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // evidence modal
  const [selectedCase, setSelectedCase] = useState<AdminCase | null>(null);
  const [caseEvidences, setCaseEvidences] = useState<CaseEvidence[]>([]);
  const [loadingEvidence, setLoadingEvidence] = useState(false);

  // assign dialog
  const [assignOpen, setAssignOpen] = useState(false);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [assigning, setAssigning] = useState(false);

  // load all cases (admin)
  useEffect(() => {
    if (!token) return;
    const loadCases = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/cases/admin`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message);
        setCases(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load cases');
      } finally {
        setLoading(false);
      }
    };
    loadCases();
  }, [token]);

  // load evidence for a case
  const openCase = async (c: AdminCase) => {
    setSelectedCase(c);
    setLoadingEvidence(true);
    try {
      const res = await fetch(`${API_BASE}/cases/${c._id}/evidence`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setCaseEvidences(json.data);
    } catch {
      setCaseEvidences([]);
    } finally {
      setLoadingEvidence(false);
    }
  };

  // open assign dialog (load investigators/viewers)
  const openAssign = async () => {
    if (!selectedCase) return;
    setAssignOpen(true);
    if (users.length > 0) return;
    try {
      const res = await fetch(`${API_BASE}/admin/users?role=investigator,viewer`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setUsers(json.data);
    } catch {
      setUsers([]);
    }
  };

  const handleAssign = async () => {
    if (!selectedCase || !selectedUserId) return;
    try {
      setAssigning(true);
      const res = await fetch(`${API_BASE}/cases/${selectedCase._id}/team`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId: selectedUserId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setAssignOpen(false);
      setSelectedUserId('');
      // Update selectedCase.team locally
      if (selectedCase) {
        const added = users.find((u) => u._id === selectedUserId);
        if (added) {
          setSelectedCase({
            ...selectedCase,
            team: [...(selectedCase.team || []), added],
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAssigning(false);
    }
  };

  const removeMember = async (caseId: string, userId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/cases/${caseId}/team/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);

      if (selectedCase && selectedCase._id === caseId) {
        setSelectedCase({
          ...selectedCase,
          team: (selectedCase.team || []).filter((m) => m._id !== userId),
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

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
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Cases</h1>
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">{error}</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Cases</h1>
            <p className="text-muted-foreground">
              Manage cases, view evidence, and assign investigators
            </p>
          </div>
        </div>

        {cases.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No cases yet</h3>
              <p className="text-muted-foreground">Upload evidence to create cases.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cases.map((c) => (
              <Card
                key={c._id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openCase(c)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <CardTitle className="font-mono text-base break-all">
                        {c.caseNumber}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {c.evidenceCount} evidence item
                        {c.evidenceCount !== 1 ? 's' : ''}
                      </p>
                      {c.lead && (
                        <p className="text-xs text-muted-foreground">
                          Lead: {c.lead.name} ({c.lead.email})
                        </p>
                      )}
                    </div>
                    <Badge variant={c.status === 'OPEN' ? 'default' : 'secondary'}>
                      {c.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    Created {new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Case details + evidence + assign */}
      <Dialog open={!!selectedCase} onOpenChange={(o) => !o && setSelectedCase(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Case {selectedCase?.caseNumber}
            </DialogTitle>
          </DialogHeader>

          {/* Team section */}
          {selectedCase && (
            <div className="mb-4 space-y-2">
              <h3 className="font-semibold text-sm">Team Members</h3>
              <div className="space-y-1">
                {(selectedCase.team || []).map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between text-sm border rounded px-2 py-1"
                  >
                    <span>
                      {m.name || 'Unnamed'}{' '}
                      <span className="text-xs text-muted-foreground">({m.email})</span>
                    </span>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => removeMember(selectedCase._id, m._id)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                {(selectedCase.team || []).length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No team members assigned yet.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Evidence</h3>
            <Button size="sm" variant="outline" onClick={openAssign}>
              <Users className="h-4 w-4 mr-2" />
              Assign Investigator
            </Button>
          </div>

          {loadingEvidence ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : caseEvidences.length === 0 ? (
            <p className="text-sm text-muted-foreground">No evidence in this case yet.</p>
          ) : (
            <div className="space-y-4">
              {caseEvidences.map((e) => (
                <Card key={e._id}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-sm">{e.title}</h4>
                        <p className="text-xs text-muted-foreground">{e.category}</p>
                        <p className="text-xs text-muted-foreground">
                          Size: {(e.fileSize / (1024 * 1024)).toFixed(2)} MB · Uploaded{' '}
                          {new Date(e.uploadedAt).toLocaleDateString()}
                        </p>
                        <p className="text-[11px] text-muted-foreground break-all mt-1">
                          IPFS: {e.ipfsHash}
                        </p>
                        <p className="text-[11px] text-muted-foreground break-all">
                          TX: {e.blockchainHash}
                        </p>
                      </div>
                      <Badge variant={e.status === 'VERIFIED' ? 'default' : 'secondary'}>
                        {e.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Assign dialog */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign investigator to this case</DialogTitle>
          </DialogHeader>
          {users.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No investigators/viewers loaded or available.
            </p>
          ) : (
            <div className="space-y-4">
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select investigator or viewer" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                disabled={!selectedUserId || assigning}
                onClick={handleAssign}
                className="w-full"
              >
                {assigning ? 'Assigning…' : 'Assign to Case'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminCasesPage;
