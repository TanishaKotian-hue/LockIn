import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Lock, Globe, Calendar, ArrowRight } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { SubjectTag } from '../ui/SubjectTag';
import { StatusBadge } from '../ui/StatusBadge';
import { getAssetUrl } from '../../utils/helpers';

/**
 * Study group summary card with cover/category, tags, member count, and join/view CTA.
 */
export function GroupCard({
  group,
  currentUserId,
  isMember: isMemberProp,
  isPending = false,
  onJoin,
  onLeave,
  loading = false,
  className = '',
}) {
  if (!group) return null;

  const memberCount = Array.isArray(group.members)
    ? group.members.length
    : group.memberCount ?? 0;

  const isMember =
    typeof isMemberProp === 'boolean'
      ? isMemberProp
      : typeof group.isJoined === 'boolean'
      ? group.isJoined
      : Array.isArray(group.members) &&
        Boolean(currentUserId) &&
        group.members.some(
          (m) => String(m.user?._id || m.user || m) === String(currentUserId)
        );

  const isPrivate = group.type === 'Private';

  return (
    <Card hoverable padding="none" className={`flex flex-col overflow-hidden ${className}`}>
      {/* Cover banner */}
      <Link to={`/groups/${group._id}`} className="block relative h-28 bg-surface-2 overflow-hidden">
        {group.coverImage ? (
          <img
            src={getAssetUrl(group.coverImage)}
            alt={group.name}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-primary/10 text-primary">
            <Users className="h-9 w-9 opacity-60" />
          </div>
        )}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {isMember && (
            <Badge variant="success" size="sm">
              Joined
            </Badge>
          )}
          <StatusBadge status={group.type || 'Public'} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Category & semester */}
        <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
          <Badge variant="primary" size="sm">
            {group.category || 'Study Group'}
          </Badge>
          {group.semester && (
            <span className="inline-flex items-center gap-1 truncate">
              <Calendar className="h-3 w-3 shrink-0" />
              {group.semester}
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          to={`/groups/${group._id}`}
          className="mt-2.5 block text-base font-semibold text-text hover:text-primary transition-colors line-clamp-1"
        >
          {group.name}
        </Link>

        {/* Description */}
        {group.description && (
          <p className="mt-1.5 text-sm text-text-muted line-clamp-2 leading-relaxed">
            {group.description}
          </p>
        )}

        {/* Tags */}
        {group.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {group.tags.slice(0, 3).map((tag) => (
              <SubjectTag key={tag} subject={tag} />
            ))}
            {group.tags.length > 3 && (
              <span className="text-[11px] text-text-muted self-center">
                +{group.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-border/70 mt-4">
          <div className="flex items-center gap-2 min-w-0">
            {group.creator && (
              <Avatar
                src={group.creator.profilePicture}
                name={group.creator.name}
                size="xs"
              />
            )}
            <span className="inline-flex items-center gap-1 text-xs text-text-muted truncate">
              {isPrivate ? (
                <Lock className="h-3 w-3 shrink-0" />
              ) : (
                <Globe className="h-3 w-3 shrink-0" />
              )}
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isMember && onLeave ? (
              <Button
                variant="outline"
                size="xs"
                loading={loading}
                onClick={() => onLeave(group)}
              >
                Leave
              </Button>
            ) : !isMember && isPending ? (
              <Badge variant="warning" size="sm">
                Requested
              </Badge>
            ) : !isMember && onJoin ? (
              <Button
                variant="primary"
                size="xs"
                loading={loading}
                onClick={() => onJoin(group)}
              >
                {isPrivate ? 'Request' : 'Join'}
              </Button>
            ) : null}

            <Link
              to={`/groups/${group._id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>View</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default GroupCard;
