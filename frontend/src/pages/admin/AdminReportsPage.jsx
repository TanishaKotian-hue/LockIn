import React, { useState, useEffect } from 'react';
import { Flag, CheckCircle, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getReports, resolveReport } from '../../api/admin';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spinner } from '../../components/ui/Spinner';
import { timeAgo } from '../../utils/helpers';

export function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('open');

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = {};
      if (status !== 'all') params.status = status;

      const res = await getReports(params);
      const list = res.data?.data ?? res.data?.reports ?? res.data ?? [];
      setReports(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [status]);

  const handleResolve = async (reportId, action, deleteContent = false) => {
    try {
      await resolveReport(reportId, { action, deleteContent });
      toast.success(deleteContent ? 'Content deleted and report resolved' : 'Report dismissed');
      fetchReports();
    } catch (err) {
      toast.error('Failed to update report');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Reports & Complaints</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Evaluate flagged discussions, materials, and comments from students.
          </p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
        >
          <option value="open">Open Reports</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All Reports</option>
        </select>
      </div>

      {loading ? (
        <Spinner fullScreen label="Loading reports..." />
      ) : reports.length > 0 ? (
        <div className="space-y-3.5">
          {reports.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-border bg-surface p-5 space-y-3 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={r.status === 'open' ? 'danger' : 'accent'}>
                    {r.status.toUpperCase()}
                  </Badge>
                  <span className="text-xs font-semibold text-text">
                    Target: <strong className="capitalize">{r.targetType}</strong>
                  </span>
                </div>
                <span className="text-[11px] text-text-muted">
                  Reported {timeAgo(r.createdAt)} by {r.reporter?.name || 'Anonymous'}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold text-text-muted uppercase">Reason</p>
                <p className="text-sm text-text mt-0.5">{r.reason}</p>
              </div>

              {r.status === 'open' && (
                <div className="pt-2 border-t border-border flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleResolve(r._id, 'dismiss')}
                  >
                    Dismiss Report
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleResolve(r._id, 'resolve', true)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" /> Delete Content & Resolve
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Flag}
          title="No reports to review"
          description="Platform content is clean and no open complaints were found."
        />
      )}
    </div>
  );
}

export default AdminReportsPage;
