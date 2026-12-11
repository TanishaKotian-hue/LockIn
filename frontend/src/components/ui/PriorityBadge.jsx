import React from 'react';
import { Flag } from 'lucide-react';
import { Badge } from './Badge';

const PRIORITY_MAP = {
  high: { variant: 'danger', label: 'High' },
  medium: { variant: 'warning', label: 'Medium' },
  low: { variant: 'info', label: 'Low' },
};

/**
 * Displays task priority (Low, Medium, High) with semantic styling.
 */
export function PriorityBadge({ priority = 'Medium', size = 'sm', className = '' }) {
  const key = String(priority || 'Medium').toLowerCase();
  const config = PRIORITY_MAP[key] || { variant: 'default', label: priority };

  return (
    <Badge variant={config.variant} size={size} className={className}>
      <Flag className="h-3 w-3 shrink-0" />
      <span>{config.label}</span>
    </Badge>
  );
}

export default PriorityBadge;
