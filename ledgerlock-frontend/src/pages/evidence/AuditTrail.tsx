import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

type UiAuditLog = {
  id: string;
  evidenceId: string;
  user: string;
  action: string;
  timestamp: string;
  ipAddress: string;
  details: string;
};

const AuditTrail = () => {
  const { token } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [logs, setLogs] = useState<UiAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getActionBadgeVariant = (action: string) => {
    switch (action) {
      case 'UPLOADED':
      case 'CREATED':
        return 'default';
      case 'DOWNLOADED':
      case 'TRANSFERRED':
      case 'ACCESSED':
        return 'secondary';
      case 'VERIFIED':
        return 'default';
      case 'SHARED':
      case 'VIEWED':
      default:
        return 'outline';
    }
  };

  useEffect(() => {
    if (!token) return;

    const loadActivity = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('http://localhost:5000/api/admin/activity', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Failed to load audit trail');
        }

        const mapped: UiAuditLog[] = (json.data || []).map((log: any) => ({
          id: log._id,
          evidenceId:
            log.evidenceId?.caseNumber ||
            log.evidenceId?._id ||
            (typeof log.evidenceId === 'string' ? log.evidenceId : 'N/A'),
          user: log.performedBy?.email || log.performedBy?.name || 'Unknown user',
          action: String(log.action || '').toUpperCase(),
          timestamp: log.createdAt
            ? new Date(log.createdAt).toLocaleString()
            : '',
          ipAddress: log.ipAddress || 'N/A',
          details: log.details || '',
        }));

        setLogs(mapped);
      } catch (err) {
        console.error('Failed to load audit activity', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadActivity();
  }, [token]);

  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      log.evidenceId.toLowerCase().includes(q) ||
      log.user.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q);
    const matchesFilter = filterAction === 'all' || log.action === filterAction;
    return matchesSearch && matchesFilter;
  });

  // ---- CSV export helpers ----
  const exportToCsv = (rows: any[], filename = 'audit-trail.csv') => {
    if (!rows.length) return;

    const headers = Object.keys(rows[0]);
    const escape = (v: any) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const csv =
      headers.join(',') +
      '\n' +
      rows
        .map((row) =>
          headers.map((h) => escape((row as any)[h])).join(',')
        )
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    const rows = filteredLogs.map((log) => ({
      EvidenceID: log.evidenceId,
      User: log.user,
      Action: log.action,
      Timestamp: log.timestamp,
      IpAddress: log.ipAddress,
      Details: log.details,
    }));

    exportToCsv(rows, 'audit-trail.csv');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Audit Trail</h1>
          <p className="text-muted-foreground">
            Complete access and activity logs for all evidence
          </p>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by Evidence ID, User, or Details..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="CREATED">Uploaded</SelectItem>
                  <SelectItem value="DOWNLOADED">Downloaded</SelectItem>
                  <SelectItem value="VERIFIED">Verified</SelectItem>
                  <SelectItem value="TRANSFERRED">Transferred</SelectItem>
                  <SelectItem value="ACCESSED">Accessed</SelectItem>
                  <SelectItem value="VIEWED">Viewed</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Audit Logs Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              Activity Logs (
              {isLoading ? 'Loading...' : filteredLogs.length}
              )
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Evidence ID</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      Loading activity...
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && filteredLogs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      No activity found.
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading &&
                  filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono font-medium">
                        {log.evidenceId}
                      </TableCell>
                      <TableCell>{log.user}</TableCell>
                      <TableCell>
                        <Badge variant={getActionBadgeVariant(log.action)}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {log.timestamp}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {log.ipAddress}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {log.details}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AuditTrail;
