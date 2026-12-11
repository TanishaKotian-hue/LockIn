import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Download,
  ThumbsUp,
  Trash2,
  Flag,
  Calendar,
  User,
  ArrowLeft,
  Share2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getMaterialById, toggleHelpful, deleteMaterial, reportMaterial } from '../../api/materials';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { FileIcon } from '../../components/ui/FileIcon';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { Spinner } from '../../components/ui/Spinner';
import { getAssetUrl, timeAgo, formatFileSize } from '../../utils/helpers';

export function MaterialDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [helpfulCount, setHelpfulCount] = useState(0);
  const [isHelpful, setIsHelpful] = useState(false);

  // Report modal
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const fetchMaterial = async () => {
    try {
      setLoading(true);
      const res = await getMaterialById(id);
      const mat = res.data?.material || res.data;
      setMaterial(mat);
      setHelpfulCount(mat.helpfulCount || 0);
      setIsHelpful(Boolean(mat.isHelpful));
    } catch (err) {
      toast.error('Failed to load study material');
      navigate('/materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterial();
  }, [id]);

  const handleToggleHelpful = async () => {
    try {
      const res = await toggleHelpful(id);
      const nextHelpful = !isHelpful;
      setIsHelpful(nextHelpful);
      setHelpfulCount((prev) => (nextHelpful ? prev + 1 : Math.max(0, prev - 1)));
      toast.success(nextHelpful ? 'Marked as helpful!' : 'Removed helpful mark');
    } catch (err) {
      toast.error('Failed to update helpful status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this study material?')) return;
    try {
      await deleteMaterial(id);
      toast.success('Material deleted');
      navigate('/materials');
    } catch (err) {
      toast.error('Failed to delete material');
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    try {
      await reportMaterial(id, reportReason.trim());
      toast.success('Report submitted to platform moderators');
      setReportReason('');
      setShowReportModal(false);
    } catch (err) {
      toast.error('Failed to submit report');
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading material..." />;
  }

  if (!material) return null;

  const isOwner = material.uploader?._id === user?._id || material.uploader === user?._id;
  const isAdmin = user?.role === 'admin';
  const downloadUrl = getAssetUrl(material.fileUrl);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/materials"
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Materials
      </Link>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
        {/* Header File Info */}
        <div className="flex items-start gap-4">
          <FileIcon
            fileName={material.fileName || material.title}
            fileType={material.fileType}
            size="xl"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="primary">{material.subject}</Badge>
              {material.fileType && (
                <span className="text-[11px] font-bold uppercase text-text-muted">
                  {material.fileType.toUpperCase()}
                </span>
              )}
              {material.fileSize && (
                <span className="text-[11px] text-text-muted">
                  • {formatFileSize(material.fileSize)}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-text">
              {material.title}
            </h1>
          </div>
        </div>

        {/* Uploader & Date */}
        <div className="flex items-center justify-between border-y border-border py-3 text-xs text-text-secondary">
          <div className="flex items-center gap-2.5">
            <Avatar
              src={material.uploader?.profilePicture}
              name={material.uploader?.name}
              size="sm"
            />
            <div>
              <p className="font-semibold text-text">{material.uploader?.name || 'Student'}</p>
              <p className="text-[11px] text-text-muted">
                {material.uploader?.course || 'LockIn Scholar'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-text-muted">
            <Calendar className="h-3.5 w-3.5" />
            <span>Uploaded {timeAgo(material.createdAt)}</span>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
            Description & Notes
          </h3>
          <p className="text-sm text-text leading-relaxed whitespace-pre-line">
            {material.description || 'No description provided by uploader.'}
          </p>
        </div>

        {/* Actions Bar */}
        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleHelpful}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isHelpful
                  ? 'border-accent bg-accent text-on-accent'
                  : 'border-border bg-surface-2 text-text hover:border-accent/40'
              }`}
            >
              <ThumbsUp className="h-4 w-4" />
              <span>Helpful ({helpfulCount})</span>
            </button>

            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover transition-colors shadow-sm cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download File</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            {(isOwner || isAdmin) && (
              <Button variant="danger" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            )}
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="text-xs text-text-muted hover:text-danger flex items-center gap-1 p-2 rounded-lg cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" /> Report
            </button>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        title="Report Material"
      >
        <form onSubmit={handleReport} className="space-y-4">
          <p className="text-xs text-text-muted">
            Please describe why this study material violates platform guidelines (copyright, inappropriate content, misleading title, etc.).
          </p>
          <Textarea
            label="Reason for Report"
            placeholder="Explain the issue..."
            rows={4}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setShowReportModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default MaterialDetailPage;
