import React from 'react';
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  FileVideo,
  FileAudio,
  FileArchive,
  FileCode,
  Presentation,
  File,
} from 'lucide-react';

function resolveFileConfig(fileType = '', fileName = '') {
  const extSource = (fileType || fileName.split('.').pop() || '').toLowerCase();

  if (extSource.includes('pdf')) {
    return { Icon: FileText, color: 'text-danger bg-danger/10', label: 'PDF' };
  }
  if (
    extSource.includes('doc') ||
    extSource.includes('word') ||
    extSource.includes('txt') ||
    extSource.includes('md')
  ) {
    return { Icon: FileText, color: 'text-info bg-info/10', label: 'DOC' };
  }
  if (
    extSource.includes('ppt') ||
    extSource.includes('presentation') ||
    extSource.includes('key')
  ) {
    return { Icon: Presentation, color: 'text-warning bg-warning/10', label: 'PPT' };
  }
  if (
    extSource.includes('xls') ||
    extSource.includes('csv') ||
    extSource.includes('sheet')
  ) {
    return { Icon: FileSpreadsheet, color: 'text-success bg-success/10', label: 'SHEET' };
  }
  if (
    extSource.includes('png') ||
    extSource.includes('jpg') ||
    extSource.includes('jpeg') ||
    extSource.includes('gif') ||
    extSource.includes('webp') ||
    extSource.includes('image')
  ) {
    return { Icon: FileImage, color: 'text-primary bg-primary/10', label: 'IMG' };
  }
  if (extSource.includes('mp4') || extSource.includes('video')) {
    return { Icon: FileVideo, color: 'text-primary bg-primary/10', label: 'VIDEO' };
  }
  if (extSource.includes('mp3') || extSource.includes('audio')) {
    return { Icon: FileAudio, color: 'text-info bg-info/10', label: 'AUDIO' };
  }
  if (extSource.includes('zip') || extSource.includes('rar') || extSource.includes('tar')) {
    return { Icon: FileArchive, color: 'text-warning bg-warning/10', label: 'ZIP' };
  }
  if (
    extSource.includes('js') ||
    extSource.includes('py') ||
    extSource.includes('java') ||
    extSource.includes('cpp') ||
    extSource.includes('json')
  ) {
    return { Icon: FileCode, color: 'text-success bg-success/10', label: 'CODE' };
  }

  return { Icon: File, color: 'text-text-muted bg-surface-2', label: 'FILE' };
}

/**
 * File type icon badge for study materials and attachments.
 */
export function FileIcon({
  fileType = '',
  fileName = '',
  size = 'md',
  showBadge = true,
  className = '',
}) {
  const { Icon, color, label } = resolveFileConfig(fileType, fileName);

  const boxSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  if (!showBadge) {
    return <Icon className={`${iconSizes[size] || iconSizes.md} ${className}`} />;
  }

  return (
    <div
      title={label}
      className={`flex shrink-0 items-center justify-center rounded-xl ${
        boxSizes[size] || boxSizes.md
      } ${color} ${className}`}
    >
      <Icon className={iconSizes[size] || iconSizes.md} />
    </div>
  );
}

export default FileIcon;
