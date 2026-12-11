import React from 'react';
import { Calendar, Users, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { PriorityBadge } from '../ui/PriorityBadge';
import { StatusBadge } from '../ui/StatusBadge';
import { Avatar } from '../ui/Avatar';

function formatDeadline(dateInput) {
  if (!dateInput) return null;
  const date = new Date(dateInput);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Study task card with priority, status, deadline warning, and quick actions.
 */
export function TaskCard({
  task,
  onToggleComplete,
  onStatusChange,
  onEdit,
  onDelete,
  className = '',
}) {
  if (!task) return null;

  const isCompleted = task.status === 'Completed';
  const deadlineDate = task.deadline ? new Date(task.deadline) : null;
  const isOverdue =
    Boolean(deadlineDate) && !isCompleted && deadlineDate.getTime() < Date.now();

  return (
    <Card
      hoverable
      className={`flex flex-col gap-3 ${isCompleted ? 'opacity-75' : ''} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {onToggleComplete && (
            <button
              type="button"
              onClick={() => onToggleComplete(task)}
              aria-label={
                isCompleted ? 'Mark task as pending' : 'Mark task as completed'
              }
              className={`mt-0.5 shrink-0 transition-colors cursor-pointer ${
                isCompleted
                  ? 'text-success'
                  : 'text-text-muted hover:text-primary'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Circle className="h-5 w-5" />
              )}
            </button>
          )}

          <div className="min-w-0">
            <h3
              className={`text-sm sm:text-base font-semibold text-text leading-snug ${
                isCompleted ? 'line-through text-text-muted' : ''
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p className="mt-1 text-xs sm:text-sm text-text-muted line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label="Edit task"
              className="rounded-lg p-1.5 text-text-muted hover:bg-surface-2 hover:text-text cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label="Delete task"
              className="rounded-lg p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
        {task.isGroupTask && task.group && (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] text-text-muted">
            <Users className="h-3 w-3" />
            {task.group.name || 'Group Task'}
          </span>
        )}
      </div>

      {/* Footer: Deadline & Assignees / Quick status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs">
        <div className="flex items-center gap-3">
          {deadlineDate && (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                isOverdue ? 'text-danger' : 'text-text-muted'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {formatDeadline(task.deadline)}
              {isOverdue && ' (Overdue)'}
            </span>
          )}

          {Array.isArray(task.assignedTo) && task.assignedTo.length > 0 && (
            <div className="flex -space-x-1.5">
              {task.assignedTo.slice(0, 3).map((assignee) => (
                <Avatar
                  key={assignee._id || assignee}
                  src={assignee.profilePicture}
                  name={assignee.name}
                  size="xs"
                  className="ring-2 ring-surface"
                />
              ))}
            </div>
          )}
        </div>

        {onStatusChange && (
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            aria-label="Change task status"
            className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        )}
      </div>
    </Card>
  );
}

export default TaskCard;
