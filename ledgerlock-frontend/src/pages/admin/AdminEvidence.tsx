import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Download, Eye, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

type EvidenceItem = {
  _id: string;
  caseNumber: string;
  title?: string;
  status?: string;
  fileSize: number;
  createdAt: string;
  uploadedBy?: { name?: string; email?: string };
  currentOwner?: { name?: string; email?: string };
  blockchainTxHash?: string;
  ipfsHash: string;
};

const formatSize = (bytes: number) => {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)}${sizes[i]}`;
};

const AdminEvidence = () => {
  const { token } = useAuth();
  const [items, setItems] = useState<EvidenceItem[]>([]);
  const [filtered, setFiltered] = useState<EvidenceItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // Load ALL evidence (admin endpoint)
  useEffect(() => {
    if (!token) return;

    const loadEvidence = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('http://localhost:5000/api/admin/evidence', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Failed to load evidence');
        }
        const list: EvidenceItem[] = (json.data || []).map((e: any) => ({
          _id: e._id,
          caseNumber: e.caseNumber,
          title: e.title,
          status: e.status || 'active',
          fileSize: e.fileSize,
          createdAt: e.createdAt,
          uploadedBy: e.uploadedBy,
          currentOwner: e.currentOwner,
          blockchainTxHash: e.blockchainTxHash,
          ipfsHash: e.ipfsHash,
        }));
        setItems(list);
      } catch (err) {
        console.error('Failed to load evidence', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvidence();
  }, [token]);

  // Filters
  useEffect(() => {
    const q = search.toLowerCase();
    const now = new Date();

    const withinDate = (createdAt: string) => {
      const d = new Date(createdAt);
      if (dateFilter === 'today') {
        const today = new Date();
        return (
          d.getFullYear() === today.getFullYear() &&
          d.getMonth() === today.getMonth() &&
          d.getDate() === today.getDate()
        );
      }
      if (dateFilter === 'week') {
        const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
        return diff <= 7;
      }
      if (dateFilter === 'month') {
        const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
        return diff <= 30;
      }
      return true;
    };

    const f = items.filter((item) => {
      const matchesSearch =
        item.caseNumber.toLowerCase().includes(q) ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.uploadedBy?.name || '').toLowerCase().includes(q) ||
        (item.uploadedBy?.email || '').toLowerCase().includes(q);
      const normalizedStatus =
        item.status === 'active' && item.blockchainTxHash
          ? 'verified'
          : (item.status || '').toLowerCase();
      const matchesStatus =
        statusFilter === 'all' || normalizedStatus === statusFilter;
      const matchesDate = withinDate(item.createdAt);
      return matchesSearch && matchesStatus && matchesDate;
    });

    setFiltered(f);
  }, [items, search, statusFilter, dateFilter]);

  const getStatusBadge = (item: EvidenceItem) => {
    const status =
      item.status === 'active' && item.blockchainTxHash
        ? 'VERIFIED'
        : (item.status || 'PENDING').toUpperCase();
    switch (status) {
      case 'VERIFIED':
        return (
          <Badge className="bg-success text-success-foreground">
            ✓ Verified
          </Badge>
        );
      case 'PENDING':
        return <Badge variant="secondary">Pending</Badge>;
      case 'ARCHIVED':
        return <Badge variant="outline">Archived</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleShare = async (item: EvidenceItem) => {
    const url = `${window.location.origin}/evidence/${item._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Share link copied to clipboard');
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleDownload = async (item: EvidenceItem) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/evidence/download/${item._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) {
        throw new Error('Download failed');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.title || item.caseNumber || 'evidence-file';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Evidence List</h1>
            <p className="text-muted-foreground">
              Manage and view all evidence
            </p>
          </div>
          {/* Export buttons removed so export is only in Audit Trail */}
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by case ID, title, or user..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v)}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={dateFilter}
                  onValueChange={(v) => setDateFilter(v)}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case ID</TableHead>
                  <TableHead>Title / Uploader</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Files</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      Loading evidence...
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      No evidence found.
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading &&
                  filtered.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="font-mono font-medium">
                        {item.caseNumber}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{item.title || 'Untitled evidence'}</span>
                          <span className="text-xs text-muted-foreground">
                            {item.uploadedBy?.name ||
                              item.uploadedBy?.email ||
                              'Unknown'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(item)}</TableCell>
                      <TableCell>1</TableCell>
                      <TableCell>{formatSize(item.fileSize)}</TableCell>
                      <TableCell>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" asChild>
                            <Link to={`/evidence/${item._id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownload(item)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleShare(item)}
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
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

export default AdminEvidence;
