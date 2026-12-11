import React from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, Download, ExternalLink, Users } from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { FileIcon } from '../ui/FileIcon';
import { SubjectTag } from '../ui/SubjectTag';
import { Button } from '../ui/Button';
import { getAssetUrl } from '../../utils/helpers';

function formatFileSize(bytes) {
  if (!bytes || typeof bytes !== 'number') return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Study material card with file icon, subject tag, uploader info, and helpful vote.
 */
export function MaterialCard({
  material,
  currentUserId,
  isHelpful: isHelpfulProp,
  onToggleHelpful,
  loading = false,
  className = '',
}) {
  if (!material) return null;

  const isHelpful =
    typeof isHelpfulProp === 'boolean'
      ? isHelpfulProp
      : Array.isArray(material.helpfulBy) &&
        Boolean(currentUserId) &&
        material.helpfulBy.some((id) => String(id?._id || id) === String(currentUserId));

  const helpfulCount = material.helpfulCount ?? material.helpfulBy?.length ?? 0;

  return (
    <Card hoverable className={`flex flex-col ${className}`}>
      <div className="flex items-start gap-3.5">
        <FileIcon
          fileType={material.fileType}
          fileName={material.fileName}
          size="lg"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {material.subject && <SubjectTag subject={material.subject} />}
            {material.fileSize && (
              <span className="text-[11px] text-text-muted">
                {formatFileSize(material.fileSize)}
              </span>
            )}
          </div>

          <Link
            to={`/materials/${material._id}`}
            className="mt-1.5 block text-base font-semibold text-text hover:text-primary transition-colors line-clamp-1"
          >
            {material.title}
          </Link>

          {material.description && (
            <p className="mt-1 text-sm text-text-muted line-clamp-2">
              {material.description}
            </p>
          )}
        </div>
      </div>

      {material.group && (
        <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-text-muted">
          <Users className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            Shared in <strong className="font-medium text-text">{material.group.name || 'Group'}</strong>
          </span>
        </div>
      )}

      <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-border/70 mt-4">
        <div className="flex items-center gap-2 min-w-0">
          {material.uploader && (
            <>
              <Avatar
                src={material.uploader.profilePicture}
                name={material.uploader.name}
                size="xs"
              />
              <span className="truncate text-xs text-text-muted">
                {material.uploader.name}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant={isHelpful ? 'primary' : 'outline'}
            size="xs"
            loading={loading}
            onClick={() => onToggleHelpful?.(material)}
            leftIcon={<ThumbsUp className="h-3.5 w-3.5" />}
            aria-pressed={isHelpful}
          >
            {helpfulCount}
          </Button>

          {material.fileUrl && (
            <a
              href={getAssetUrl(material.fileUrl)}
              target="_blank"
              rel="noopener noreferrer"
              download={material.fileName || true}
              title="Download material"
              aria-label={`Download ${material.title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          )}

          <Link
            to={`/materials/${material._id}`}
            title="View details"
            aria-label={`View ${material.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-text-muted transition-colors hover:bg-surface-2 hover:text-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default MaterialCard;
