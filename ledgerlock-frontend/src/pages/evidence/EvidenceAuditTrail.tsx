import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type EvidenceAuditEntry = {
  _id: string;
  action: string;
  actorName: string;
  actorEmail: string;
  createdAt: string;
  ipAddress?: string;
  details?: string;
};

const API_BASE = 'http://localhost:5000/api';

const EvidenceAuditTrail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [entries, setEntries] = useState<EvidenceAuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !id) return;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/evidence/audit/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message);
        setEntries(json.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load audit trail');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token, id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Evidence Audit Trail</h1>
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            ← Back
          </Button>
        </div>

        {error && (
          <Card className="bg-destructive/5 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">{error}</p>
            </CardContent>
          </Card>
        )}

        {!error && (
          <Card>
            <CardHeader>
              <CardTitle>Activity for this evidence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {entries.length === 0 ? (
                <p className="text-muted-foreground">
                  No audit entries for this evidence yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {entries.map((e) => (
                    <div
                      key={e._id}
                      className="flex items-start justify-between border-b pb-2 last:border-b-0"
                    >
                      <div>
                        <p className="font-medium">{e.action}</p>
                        <p className="text-xs text-muted-foreground">
                          {e.actorName} ({e.actorEmail})
                        </p>
                        {e.details && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {e.details}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(e.createdAt).toLocaleString()}
                        </p>
                        {e.ipAddress && (
                          <p className="text-[11px] text-muted-foreground font-mono">
                            {e.ipAddress}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EvidenceAuditTrail;
