// import { useEffect, useState } from 'react';
// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
// import { FileText, ChevronRight, Loader2, Download, Eye, History } from 'lucide-react';
// import { useAuth } from '@/contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';

// type AssignedCase = {
//   _id: string;
//   caseNumber: string;
//   evidenceCount: number;
//   status: string;
//   createdAt: string;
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
//   caseNumber: string;
// };

// const API_BASE = 'http://localhost:5000/api';

// const ViewerCasesPage = () => {
//   const { token } = useAuth();
//   const navigate = useNavigate();
//   const [cases, setCases] = useState<AssignedCase[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   // Modal state
//   const [selectedCase, setSelectedCase] = useState<AssignedCase | null>(null);
//   const [caseEvidences, setCaseEvidences] = useState<CaseEvidence[]>([]);
//   const [loadingEvidence, setLoadingEvidence] = useState(false);

//   // Fetch assigned cases
//   useEffect(() => {
//     if (!token) return;
//     const fetchCases = async () => {
//       try {
//         setLoading(true);
//         // ✅ CHANGED: use /cases/viewer
//         const res = await fetch(`${API_BASE}/cases/viewer`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         const json = await res.json();
//         if (!res.ok || !json.success) throw new Error(json.message);
//         setCases(json.data);
//       } catch (err) {
//         setError(err instanceof Error ? err.message : 'Failed to load cases');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchCases();
//   }, [token]);

//   // Open case and fetch evidence under it
//   const openCaseEvidences = async (caseItem: AssignedCase) => {
//     setSelectedCase(caseItem);
//     setLoadingEvidence(true);
//     try {
//       // ✅ CHANGED: use /cases/:id/evidence
//       const res = await fetch(`${API_BASE}/cases/${caseItem._id}/evidence`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const json = await res.json();
//       if (!res.ok || !json.success) throw new Error(json.message);
//       setCaseEvidences(json.data);
//     } catch (err) {
//       setCaseEvidences([]);
//     } finally {
//       setLoadingEvidence(false);
//     }
//   };

//   if (loading) {
//     return (
//       <DashboardLayout>
//         <div className="space-y-6">
//           <h1 className="text-3xl font-bold">My Cases</h1>
//           <div className="flex items-center justify-center h-64">
//             <Loader2 className="h-8 w-8 animate-spin text-primary" />
//           </div>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   if (error) {
//     return (
//       <DashboardLayout>
//         <div className="space-y-6">
//           <h1 className="text-3xl font-bold">My Cases</h1>
//           <Card className="bg-destructive/5 border-destructive/20">
//             <CardContent className="pt-6">
//               <p className="text-sm text-destructive">{error}</p>
//               <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
//                 Retry
//               </Button>
//             </CardContent>
//           </Card>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout>
//       <div className="space-y-6">
//         <div>
//           <h1 className="text-3xl font-bold">My Cases</h1>
//           <p className="text-muted-foreground">
//             {cases.length} case{cases.length !== 1 ? 's' : ''} assigned to you
//           </p>
//         </div>

//         {/* Cases Grid */}
//         {cases.length === 0 ? (
//           <Card>
//             <CardContent className="py-12 text-center">
//               <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//               <h3 className="text-lg font-medium mb-2">No cases assigned yet</h3>
//               <p className="text-muted-foreground">Check back later for new assignments.</p>
//             </CardContent>
//           </Card>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//             {cases.map((caseItem) => (
//               <Card key={caseItem._id} className="hover:shadow-md transition-shadow">
//                 <CardHeader>
//                   <div className="flex items-start justify-between gap-2">
//                     <div className="flex-1 space-y-1">
//                       <CardTitle className="font-mono text-base break-all">
//                         {caseItem.caseNumber}
//                       </CardTitle>
//                     </div>
//                     <Badge variant="secondary" className="flex-shrink-0">
//                       {caseItem.status}
//                     </Badge>
//                   </div>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div className="flex items-center justify-between text-sm">
//                     <span className="text-muted-foreground">
//                       {caseItem.evidenceCount} evidence item{caseItem.evidenceCount !== 1 ? 's' : ''}
//                     </span>
//                     <span className="text-xs text-muted-foreground">
//                       {new Date(caseItem.createdAt).toLocaleDateString()}
//                     </span>
//                   </div>
//                   <Button
//                     onClick={() => openCaseEvidences(caseItem)}
//                     className="w-full"
//                     variant="outline"
//                   >
//                     View Evidence <ChevronRight className="h-4 w-4 ml-2" />
//                   </Button>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* Evidence Modal */}
//       <Dialog open={!!selectedCase} onOpenChange={(open) => !open && setSelectedCase(null)}>
//         <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle className="text-lg">
//               Evidence: {selectedCase?.caseNumber}
//             </DialogTitle>
//           </DialogHeader>

//           {/* Team section */}
//           {selectedCase && (
//             <div className="mb-4 space-y-2">
//               {selectedCase.lead && (
//                 <p className="text-sm">
//                   <span className="font-semibold">Case Lead:</span>{' '}
//                   {selectedCase.lead.name}{' '}
//                   <span className="text-xs text-muted-foreground">
//                     ({selectedCase.lead.email})
//                   </span>
//                 </p>
//               )}
//               <div>
//                 <p className="font-semibold text-sm mb-1">Team Members</p>
//                 <div className="space-y-1">
//                   {(selectedCase.team || []).map((m) => (
//                     <div
//                       key={m._id}
//                       className="text-sm border rounded px-2 py-1 bg-muted/40"
//                     >
//                       {m.name || 'Unnamed'}{' '}
//                       <span className="text-xs text-muted-foreground">
//                         ({m.email})
//                       </span>
//                     </div>
//                   ))}
//                   {(selectedCase.team || []).length === 0 && (
//                     <p className="text-xs text-muted-foreground">
//                       No other team members assigned yet.
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}

//           {loadingEvidence ? (
//             <div className="flex items-center justify-center h-32">
//               <Loader2 className="h-6 w-6 animate-spin text-primary" />
//             </div>
//           ) : caseEvidences.length === 0 ? (
//             <div className="text-center py-8">
//               <p className="text-muted-foreground">No evidence found for this case.</p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {caseEvidences.map((evidence) => (
//                 <Card key={evidence._id}>
//                   <CardContent className="pt-6">
//                     <div className="space-y-3">
//                       {/* Header */}
//                       <div className="flex items-start justify-between">
//                         <div>
//                           <h4 className="font-semibold text-base">{evidence.title}</h4>
//                           <p className="text-sm text-muted-foreground">{evidence.category}</p>
//                         </div>
//                         <Badge variant={evidence.status === 'VERIFIED' ? 'default' : 'secondary'}>
//                           {evidence.status}
//                         </Badge>
//                       </div>

//                       {/* Metadata */}
//                       <div className="grid grid-cols-2 gap-3 text-sm bg-muted p-3 rounded-md">
//                         <div>
//                           <span className="text-muted-foreground text-xs">File Size</span>
//                           <p className="font-mono font-semibold">
//                             {(evidence.fileSize / (1024 * 1024)).toFixed(2)} MB
//                           </p>
//                         </div>
//                         <div>
//                           <span className="text-muted-foreground text-xs">Uploaded</span>
//                           <p>{new Date(evidence.uploadedAt).toLocaleDateString()}</p>
//                         </div>
//                         <div className="col-span-2">
//                           <span className="text-muted-foreground text-xs">IPFS Hash</span>
//                           <p className="font-mono text-xs break-all mt-1">
//                             {evidence.ipfsHash}
//                           </p>
//                         </div>
//                         <div className="col-span-2">
//                           <span className="text-muted-foreground text-xs">Blockchain TX</span>
//                           <p className="font-mono text-xs break-all mt-1">
//                             {evidence.blockchainHash}
//                           </p>
//                         </div>
//                       </div>

//                       {/* Actions */}
//                       <div className="flex gap-2 pt-2 border-t">
//                         <Button variant="ghost" size="sm" className="flex-1 text-xs">
//                           <Eye className="h-3 w-3 mr-1" /> View Details
//                         </Button>
//                         <Button variant="ghost" size="sm" className="flex-1 text-xs">
//                           <Download className="h-3 w-3 mr-1" /> Download
//                         </Button>
//                         <Button variant="ghost" size="sm" className="flex-1 text-xs">
//                           <History className="h-3 w-3 mr-1" /> Audit Trail
//                         </Button>
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))}
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>
//     </DashboardLayout>
//   );
// };

// export default ViewerCasesPage;


import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileText, ChevronRight, Loader2, Eye } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

type AssignedCase = {
  _id: string;
  caseNumber: string;
  evidenceCount: number;
  status: string;
  createdAt: string;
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
  caseNumber: string;
};

const API_BASE = 'http://localhost:5000/api';

const ViewerCasesPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [cases, setCases] = useState<AssignedCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [selectedCase, setSelectedCase] = useState<AssignedCase | null>(null);
  const [caseEvidences, setCaseEvidences] = useState<CaseEvidence[]>([]);
  const [loadingEvidence, setLoadingEvidence] = useState(false);

  // Fetch assigned cases
  useEffect(() => {
    if (!token) return;
    const fetchCases = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/cases/viewer`, {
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
    fetchCases();
  }, [token]);

  // Open case and fetch evidence under it
  const openCaseEvidences = async (caseItem: AssignedCase) => {
    setSelectedCase(caseItem);
    setLoadingEvidence(true);
    try {
      const res = await fetch(`${API_BASE}/cases/${caseItem._id}/evidence`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setCaseEvidences(json.data);
    } catch (err) {
      setCaseEvidences([]);
    } finally {
      setLoadingEvidence(false);
    }
  };

  const handleViewDetails = (evidenceId: string) => {
    navigate(`/evidence/${evidenceId}`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">My Cases</h1>
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">My Cases</h1>
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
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
          <h1 className="text-3xl font-bold">My Cases</h1>
          <p className="text-muted-foreground">
            {cases.length} case{cases.length !== 1 ? 's' : ''} assigned to you
          </p>
        </div>

        {/* Cases Grid */}
        {cases.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No cases assigned yet</h3>
              <p className="text-muted-foreground">Check back later for new assignments.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cases.map((caseItem) => (
              <Card key={caseItem._id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 space-y-1">
                      <CardTitle className="font-mono text-base break-all">
                        {caseItem.caseNumber}
                      </CardTitle>
                    </div>
                    <Badge variant="secondary" className="flex-shrink-0">
                      {caseItem.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {caseItem.evidenceCount} evidence item
                      {caseItem.evidenceCount !== 1 ? 's' : ''}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(caseItem.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Button
                    onClick={() => openCaseEvidences(caseItem)}
                    className="w-full"
                    variant="outline"
                  >
                    View Evidence <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Evidence Modal */}
      <Dialog open={!!selectedCase} onOpenChange={(open) => !open && setSelectedCase(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">
              Evidence: {selectedCase?.caseNumber}
            </DialogTitle>
          </DialogHeader>

          {/* Team section */}
          {selectedCase && (
            <div className="mb-4 space-y-2">
              {selectedCase.lead && (
                <p className="text-sm">
                  <span className="font-semibold">Case Lead:</span>{' '}
                  {selectedCase.lead.name}{' '}
                  <span className="text-xs text-muted-foreground">
                    ({selectedCase.lead.email})
                  </span>
                </p>
              )}
              <div>
                <p className="font-semibold text-sm mb-1">Team Members</p>
                <div className="space-y-1">
                  {(selectedCase.team || []).map((m) => (
                    <div
                      key={m._id}
                      className="text-sm border rounded px-2 py-1 bg-muted/40"
                    >
                      {m.name || 'Unnamed'}{' '}
                      <span className="text-xs text-muted-foreground">
                        ({m.email})
                      </span>
                    </div>
                  ))}
                  {(selectedCase.team || []).length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No other team members assigned yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {loadingEvidence ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : caseEvidences.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No evidence found for this case.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {caseEvidences.map((evidence) => (
                <Card key={evidence._id}>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-base">{evidence.title}</h4>
                          <p className="text-sm text-muted-foreground">{evidence.category}</p>
                        </div>
                        <Badge variant={evidence.status === 'VERIFIED' ? 'default' : 'secondary'}>
                          {evidence.status}
                        </Badge>
                      </div>

                      {/* Metadata */}
                      <div className="grid grid-cols-2 gap-3 text-sm bg-muted p-3 rounded-md">
                        <div>
                          <span className="text-muted-foreground text-xs">File Size</span>
                          <p className="font-mono font-semibold">
                            {(evidence.fileSize / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-xs">Uploaded</span>
                          <p>{new Date(evidence.uploadedAt).toLocaleDateString()}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground text-xs">IPFS Hash</span>
                          <p className="font-mono text-xs break-all mt-1">
                            {evidence.ipfsHash}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground text-xs">Blockchain TX</span>
                          <p className="font-mono text-xs break-all mt-1">
                            {evidence.blockchainHash}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => handleViewDetails(evidence._id)}
                        >
                          <Eye className="h-3 w-3 mr-1" /> View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default ViewerCasesPage;
