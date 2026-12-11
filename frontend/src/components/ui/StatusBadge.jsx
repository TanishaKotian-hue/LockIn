import React from 'react';
import { Badge } from './Badge';

const STATUS_MAP = {
  completed: { variant: 'success', label: 'Completed' },
  done: { variant: 'success', label: 'Completed' },
  accepted: { variant: 'success', label: 'Accepted' },
  active: { variant: 'success', label: 'Active' },
  resolved: { variant: 'success', label: 'Resolved' },
  public: { variant: 'info', label: 'Public' },
  'in progress': { variant: 'primary', label: 'In Progress' },
  in_progress: { variant: 'primary', label: 'In Progress' },
  pending: { variant: 'warning', label: 'Pending' },
  private: { variant: 'default', label: 'Private' },
  rejected: { variant: 'danger', label: 'Rejected' },
  blocked: { variant: 'danger', label: 'Blocked' },
  dismissed: { variant: 'default', label: 'Dismissed' },
};

/**
 * Semantic status pill for tasks, groups, connections, and moderation states.
 */
export function StatusBadge({ status = 'Pending', size = 'sm', className = '' }) {
  const key = String(status || '').trim().toLowerCase();
  const config = STATUS_MAP[key] || { variant: 'default', label: status };

  return (
    <Badge variant={config.variant} size={size} className={className}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span>{config.label}</span>
    </Badge>
  );
}

export default StatusBadge;
