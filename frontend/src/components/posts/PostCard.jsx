import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowBigUp, MessageSquare, Users } from 'lucide-react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { SubjectTag } from '../ui/SubjectTag';

function formatDate(dateInput) {
  if (!dateInput) return '';
  return new Date(dateInput).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Discussion post card with author header, subject tags, upvote toggle, and comment count.
 */
export function PostCard({
  post,
  currentUserId,
  isUpvoted: isUpvotedProp,
  onUpvote,
  className = '',
}) {
  if (!post) return null;

  const isUpvoted =
    typeof isUpvotedProp === 'boolean'
      ? isUpvotedProp
      : Array.isArray(post.upvotes) &&
        Boolean(currentUserId) &&
        post.upvotes.some((id) => String(id?._id || id) === String(currentUserId));

  const upvoteCount = post.upvoteCount ?? post.upvotes?.length ?? 0;
  const commentCount = post.commentCount ?? 0;
  const subjects = Array.isArray(post.subject)
    ? post.subject
    : post.subject
    ? [post.subject]
    : [];

  return (
    <Card hoverable className={`flex flex-col ${className}`}>
      {/* Author row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link to={post.author?._id ? `/users/${post.author._id}` : '#'}>
            <Avatar
              src={post.author?.profilePicture}
              name={post.author?.name}
              size="sm"
            />
          </Link>
          <div className="min-w-0">
            <Link
              to={post.author?._id ? `/users/${post.author._id}` : '#'}
              className="block truncate text-sm font-medium text-text hover:text-primary"
            >
              {post.author?.name || 'Anonymous'}
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <span>{formatDate(post.createdAt)}</span>
              {post.isEdited && <span>· edited</span>}
            </div>
          </div>
        </div>

        {post.group && (
          <Link to={`/groups/${post.group._id || post.group}`}>
            <Badge variant="default" size="sm">
              <Users className="h-3 w-3" />
              <span className="max-w-28 truncate">{post.group.name || 'Group'}</span>
            </Badge>
          </Link>
        )}
      </div>

      {/* Content */}
      <Link to={`/discussions/${post._id}`} className="mt-3 block group">
        <h3 className="text-base font-semibold text-text group-hover:text-primary transition-colors line-clamp-2">
          {post.title}
        </h3>
        {post.description && (
          <p className="mt-1.5 text-sm text-text-muted line-clamp-3 leading-relaxed">
            {post.description}
          </p>
        )}
      </Link>

      {/* Subject tags */}
      {subjects.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {subjects.slice(0, 4).map((subj) => (
            <SubjectTag key={subj} subject={subj} />
          ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpvote?.(post)}
            aria-pressed={isUpvoted}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              isUpvoted
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-surface text-text-muted hover:bg-surface-2 hover:text-text'
            }`}
          >
            <ArrowBigUp className={`h-4 w-4 ${isUpvoted ? 'fill-current' : ''}`} />
            <span>{upvoteCount}</span>
          </button>

          <Link
            to={`/discussions/${post._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{commentCount}</span>
          </Link>
        </div>

        <Link
          to={`/discussions/${post._id}`}
          className="text-xs font-medium text-primary hover:underline"
        >
          Read thread
        </Link>
      </div>
    </Card>
  );
}

export default PostCard;
