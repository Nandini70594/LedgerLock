import { useAuth } from '@/contexts/AuthContext';
import { NavLink } from '@/components/NavLink';
import { cn } from '@/lib/utils';
import { Briefcase } from 'lucide-react';  // ← ADD THIS if missing

import {
  LayoutDashboard,
  Upload,
  FileText,
  Search,
  BarChart3,
  Settings,
  Users,
  PieChart,
  Eye,
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  const backendRole = user?.role?.toLowerCase();

  // ✅ Role-based links matching backend roles
  const getRoleLinks = () => {
    switch (backendRole) {
      case 'admin':
        return [
          { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { to: '/admin/users', icon: Users, label: 'Users' },
                    { to: '/admin/cases', icon: Briefcase, label: 'Cases' },
          { to: '/admin/analytics', icon: PieChart, label: 'Analytics' },
          { to: '/admin/evidence', icon: FileText, label: 'All Evidence' },
          { to: '/evidence/audit', icon: Search, label: 'Audit Trail' },
          { to: '/settings', icon: Settings, label: 'Settings' },
        ];
      
      case 'officer':
      case 'lawyer':
        return [
          { to: '/lawyer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { to: '/evidence/upload', icon: Upload, label: 'Upload Evidence' },
          { to: '/evidence/list', icon: FileText, label: 'My Evidence' },
          { to: '/settings', icon: Settings, label: 'Settings' },
        ];
      
      case 'investigator':
case 'viewer':
  return [
    { to: '/viewer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/viewer/cases', icon: Briefcase, label: 'My Cases' },  // ← NEW
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

      
      default:
        return [];
    }
  };

  const links = getRoleLinks();

  return (
    <aside className="w-64 border-r border-border bg-sidebar h-[calc(100vh-4rem)] sticky top-16">
      <nav className="p-4 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent transition-colors'
            )}
            activeClassName="bg-sidebar-accent font-medium"
          >
            <link.icon className="h-5 w-5" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};



