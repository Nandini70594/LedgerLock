// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { AuthProvider, useAuth } from "@/contexts/AuthContext";
// import Login from "./pages/Login";
// import Signup from "./pages/Signup";
// import LawyerDashboard from "./pages/dashboard/LawyerDashboard";
// import AdminDashboard from "./pages/dashboard/AdminDashboard";
// import EvidenceList from "./pages/evidence/EvidenceList";
// import EvidenceUpload from "./pages/evidence/EvidenceUpload";
// import AuditTrail from "./pages/evidence/AuditTrail";
// import Reports from "./pages/Reports";
// import Settings from "./pages/Settings";
// import UsersManagement from "./pages/admin/UsersManagement";
// import Analytics from "./pages/admin/Analytics";
// import AdminEvidence from '@/pages/admin/AdminEvidence';
// import NotFound from "./pages/NotFound";
// import EvidenceDetail from "./pages/evidence/EvidenceDetail";

// const queryClient = new QueryClient();

// const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
//   const { isAuthenticated, isLoading } = useAuth();

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
//       </div>
//     );
//   }

//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   return <>{children}</>;
// };

// const AppRoutes = () => {
//   const { isAuthenticated } = useAuth();

//   return (
//     <Routes>
//       <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard/lawyer" /> : <Login />} />
//       <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard/lawyer" /> : <Signup />} />
      
//       <Route path="/dashboard/lawyer" element={<ProtectedRoute><LawyerDashboard /></ProtectedRoute>} />
//       <Route path="/dashboard/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
//       <Route path="/evidence/list" element={<ProtectedRoute><EvidenceList /></ProtectedRoute>} />
//       <Route path="/evidence/upload" element={<ProtectedRoute><EvidenceUpload /></ProtectedRoute>} />
//       <Route path="/evidence/audit" element={<ProtectedRoute><AuditTrail /></ProtectedRoute>} />
//       <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
//       <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
//       <Route path="/admin/users" element={<ProtectedRoute><UsersManagement /></ProtectedRoute>} />
//       <Route path="/admin/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
//       <Route
//   path="/admin/evidence"
//   element={
//     <ProtectedRoute>
//       <AdminEvidence />
//     </ProtectedRoute>
//   }
// />
//       <Route path="/" element={<Navigate to="/login" replace />} />
//       <Route path="*" element={<NotFound />} />
//       <Route
//   path="/evidence/:id"
//   element={
//     <ProtectedRoute>
//       <EvidenceDetail />
//     </ProtectedRoute>
//   }
// />

//     </Routes>
//   );
// };

// const App = () => (
//   <QueryClientProvider client={queryClient}>
//     <TooltipProvider>
//       <Toaster />
//       <Sonner />
//       <BrowserRouter>
//         <AuthProvider>
//           <AppRoutes />
//         </AuthProvider>
//       </BrowserRouter>
//     </TooltipProvider>
//   </QueryClientProvider>
// );

// export default App;


import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LawyerDashboard from "./pages/dashboard/LawyerDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import EvidenceList from "./pages/evidence/EvidenceList";
import EvidenceUpload from "./pages/evidence/EvidenceUpload";
import AuditTrail from "./pages/evidence/AuditTrail";
import Settings from "./pages/Settings";
import UsersManagement from "./pages/admin/UsersManagement";
import Analytics from "./pages/admin/Analytics";
import AdminEvidence from '@/pages/admin/AdminEvidence';
import NotFound from "./pages/NotFound";
import EvidenceDetail from "./pages/evidence/EvidenceDetail";
import ViewerDashboard from "./pages/dashboard/ViewerDashboard"; // ✅ ADD THIS
import ViewerCasesPage from "./pages/dashboard/ViewerCasesPage";  // ← ADD THIS
import AdminCasesPage from '@/pages/admin/AdminCasesPage';
import EvidenceAuditTrail from '@/pages/evidence/EvidenceAuditTrail';

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// ✅ NEW: RoleProtectedRoute
const RoleProtectedRoute = ({ 
  children, 
  allowedRoles = ['officer', 'admin', 'investigator'] 
}: { 
  children: React.ReactNode; 
  allowedRoles?: string[]; 
}) => {
  const { user } = useAuth();
  
  if (!allowedRoles.includes(user?.role?.toLowerCase() || '')) {
    return <Navigate to={getRoleBasedDashboard(user?.role || 'officer')} replace />;
  }
  
  return <>{children}</>;
};

const getRoleBasedDashboard = (role: string): string => {
  switch (role?.toLowerCase()) {
    case 'admin': return '/admin/dashboard';
    case 'officer':
    case 'lawyer': return '/lawyer/dashboard';
    case 'investigator':
    case 'viewer': return '/viewer/dashboard';
    default: return '/lawyer/dashboard';
  }
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      
      {/* ADMIN ROUTES */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['admin']}>
            <UsersManagement />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />
      <Route path="/admin/analytics" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['admin']}>
            <Analytics />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />
      <Route path="/admin/evidence" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['admin']}>
            <AdminEvidence />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />

      {/* LAWYER ROUTES */}
      <Route path="/lawyer/dashboard" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['officer', 'lawyer']}>
            <LawyerDashboard />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />
      <Route path="/evidence/upload" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['officer', 'lawyer']}>
            <EvidenceUpload />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />
      
      {/* VIEWER ROUTES */}
      <Route path="/viewer/dashboard" element={
        <ProtectedRoute>
          <RoleProtectedRoute allowedRoles={['investigator', 'viewer']}>
            <ViewerDashboard />
          </RoleProtectedRoute>
        </ProtectedRoute>
      } />

            {/* COMMON ROUTES */}
      <Route
        path="/evidence/list"
        element={
          <ProtectedRoute>
            <EvidenceList />
          </ProtectedRoute>
        }
      />

      {/* Global audit list (uses old AuditTrail, optional) */}
      <Route
        path="/evidence/audit"
        element={
          <ProtectedRoute>
            <AuditTrail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/evidence/:id"
        element={
          <ProtectedRoute>
            <EvidenceDetail />
          </ProtectedRoute>
        }
      />

      {/* Per-evidence audit trail */}
      <Route
        path="/evidence/audit/:id"
        element={
          <ProtectedRoute>
            <EvidenceAuditTrail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      <Route path="/viewer/cases" element={
  <ProtectedRoute>
    <RoleProtectedRoute allowedRoles={['investigator', 'viewer']}>
      <ViewerCasesPage />
    </RoleProtectedRoute>
  </ProtectedRoute>
} />

<Route
  path="/admin/cases"
  element={
    <ProtectedRoute>
      <RoleProtectedRoute allowedRoles={['admin']}>
        <AdminCasesPage />
      </RoleProtectedRoute>
    </ProtectedRoute>
  }
/>

      <Route path="/" element={<Navigate to={getRoleBasedDashboard('lawyer')} replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
