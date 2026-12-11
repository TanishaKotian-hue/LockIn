import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  UserPlus,
  UserCheck,
  Clock,
  MessageSquare,
  Check,
  X,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { SubjectTag } from '../ui/SubjectTag';
import { useSocket } from '../../hooks/useSocket';

/**
 * Study partner discovery & connection card.
 * connectionStatus: 'none' | 'pending_sent' | 'pending_received' | 'accepted'
 */
export function PartnerCard({
  partner,
  connectionStatus = 'none',
  matchScore,
  onConnect,
  onAccept,
  onReject,
  onCancel,
  onMessage,
  loading = false,
  className = '',
}) {
  const { isUserOnline } = useSocket();

  if (!partner) return null;

  const isOnline = isUserOnline(partner._id);
  const subjects = partner.subjects || partner.skills || [];

  return (
    <Card hoverable className={`flex flex-col ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/users/${partner._id}`}>
            <Avatar
              src={partner.profilePicture}
              name={partner.name}
              size="lg"
              online={isOnline}
            />
          </Link>
          <div className="min-w-0">
            <Link
              to={`/users/${partner._id}`}
              className="block truncate text-base font-semibold text-text hover:text-primary transition-colors"
            >
              {partner.name}
            </Link>
            {(partner.course || partner.college) && (
              <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-text-muted">
                <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {[partner.course, partner.yearOfStudy ? `Year ${partner.yearOfStudy}` : null]
                    .filter(Boolean)
                    .join(' · ')}
                  {partner.college ? ` — ${partner.college}` : ''}
                </span>
              </p>
            )}
          </div>
        </div>

        {typeof matchScore === 'number' && (
          <Badge
            variant={matchScore >= 80 ? 'success' : matchScore >= 50 ? 'primary' : 'default'}
            size="sm"
          >
            {Math.round(matchScore)}% match
          </Badge>
        )}
      </div>

      {partner.bio && (
        <p className="mt-3 text-sm text-text-muted line-clamp-2 leading-relaxed">
          {partner.bio}
        </p>
      )}

      {subjects.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {subjects.slice(0, 4).map((item) => (
            <SubjectTag key={item} subject={item} />
          ))}
          {subjects.length > 4 && (
            <span className="self-center text-[11px] text-text-muted">
              +{subjects.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-border/70 mt-4">
        <Link
          to={`/users/${partner._id}`}
          className="text-xs font-medium text-text-muted hover:text-primary"
        >
          View Profile
        </Link>

        <div className="flex items-center gap-2">
          {connectionStatus === 'none' && onConnect && (
            <Button
              variant="primary"
              size="xs"
              loading={loading}
              onClick={() => onConnect(partner)}
              leftIcon={<UserPlus className="h-3.5 w-3.5" />}
            >
              Connect
            </Button>
          )}

          {connectionStatus === 'pending_sent' && (
            <Button
              variant="outline"
              size="xs"
              loading={loading}
              onClick={() => onCancel?.(partner)}
              leftIcon={<Clock className="h-3.5 w-3.5" />}
            >
              {onCancel ? 'Cancel' : 'Pending'}
            </Button>
          )}

          {connectionStatus === 'pending_received' && (
            <>
              <Button
                variant="primary"
                size="xs"
                loading={loading}
                onClick={() => onAccept?.(partner)}
                leftIcon={<Check className="h-3.5 w-3.5" />}
              >
                Accept
              </Button>
              <Button
                variant="ghost"
                size="xs"
                loading={loading}
                onClick={() => onReject?.(partner)}
                aria-label="Decline request"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </>
          )}

          {connectionStatus === 'accepted' && (
            <>
              <Badge variant="success" size="sm">
                <UserCheck className="h-3 w-3" />
                Connected
              </Badge>
              {onMessage && (
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => onMessage(partner)}
                  leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
                >
                  Message
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

export default PartnerCard;
