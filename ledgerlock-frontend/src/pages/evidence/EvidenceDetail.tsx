import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type Evidence = {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  fileSize: number;
  mimeType: string;
  ipfsHash: string;
  blockchainTxHash: string;
  caseNumber: string;
  createdAt: string;
};

const API_BASE = 'http://localhost:5000/api';

const EvidenceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [ipfsUrl, setIpfsUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !id) return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/evidence/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message);
        setEvidence(json.data.evidence);
        setIpfsUrl(json.data.ipfsUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load evidence');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token, id]);

  const handleDownload = async () => {
    if (!token || !id || !evidence) return;
    try {
      const res = await fetch(`${API_BASE}/evidence/download/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = evidence.title || 'evidence-file';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAuditTrail = () => {
    if (!id) return;
    navigate(`/evidence/audit/${id}`);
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

  if (error || !evidence) {
    return (
      <DashboardLayout>
        <div className="space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Evidence Detail</h1>
            <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
              ← Back
            </Button>
          </div>
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">{error || 'Evidence not found'}</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{evidence.title}</h1>
            <p className="text-sm text-muted-foreground">
              Case {evidence.caseNumber} ·{' '}
              {new Date(evidence.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
              ← Back
            </Button>
            <Badge variant={evidence.status === 'VERIFIED' ? 'default' : 'secondary'}>
              {evidence.status}
            </Badge>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{evidence.description}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-muted-foreground text-xs">Category</span>
                <p className="font-medium">{evidence.category}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">File Size</span>
                <p className="font-mono">
                  {(evidence.fileSize / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">MIME Type</span>
                <p className="font-mono text-xs">{evidence.mimeType}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integrity & Blockchain</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground text-xs">IPFS Hash</span>
              <p className="font-mono text-xs break-all mt-1">{evidence.ipfsHash}</p>
              {ipfsUrl && (
                <a
                  href={ipfsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs underline text-primary"
                >
                  Open on IPFS gateway
                </a>
              )}
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Blockchain TX</span>
              <p className="font-mono text-xs break-all mt-1">
                {evidence.blockchainTxHash}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button onClick={handleDownload}>Download</Button>
          <Button variant="outline" onClick={handleAuditTrail}>
            View Audit Trail
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EvidenceDetail;
