import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ThumbsUp,
  MessageSquare,
  Trash2,
  Edit3,
  Flag,
  Reply,
  Send,
  Calendar,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getPostById, toggleUpvote, deletePost, reportPost } from '../../api/posts';
import {
  getComments,
  createComment,
  deleteComment,
  toggleCommentUpvote,
  reportComment,
} from '../../api/comments';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { Spinner } from '../../components/ui/Spinner';
import { SubjectTag } from '../../components/ui/SubjectTag';
import { timeAgo } from '../../utils/helpers';

export function DiscussionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upvotes, setUpvotes] = useState(0);
  const [isUpvoted, setIsUpvoted] = useState(false);

  // Comments
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyParentId, setReplyParentId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Report Modal
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTarget, setReportTarget] = useState({ type: 'post', id: null });
  const [reportReason, setReportReason] = useState('');

  const fetchPostAndComments = async () => {
    try {
      setLoading(true);
      const [pRes, cRes] = await Promise.all([getPostById(id), getComments(id)]);
      const postData = pRes.data?.post || pRes.data;
      setPost(postData);
      setUpvotes(postData.upvoteCount || postData.upvotes?.length || 0);
      setIsUpvoted(Boolean(postData.isUpvoted));

      const commentList = cRes.data?.comments || cRes.data || [];
      setComments(commentList);
    } catch (err) {
      toast.error('Failed to load discussion');
      navigate('/discussions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostAndComments();
  }, [id]);

  const handleVotePost = async () => {
    try {
      await toggleUpvote(id);
      const nextVoted = !isUpvoted;
      setIsUpvoted(nextVoted);
      setUpvotes((prev) => (nextVoted ? prev + 1 : Math.max(0, prev - 1)));
    } catch (err) {
      toast.error('Failed to register upvote');
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this discussion thread?')) return;
    try {
      await deletePost(id);
      toast.success('Discussion deleted');
      navigate('/discussions');
    } catch (err) {
      toast.error('Failed to delete post');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmittingComment(true);
      await createComment(id, { content: newComment.trim() });
      setNewComment('');
      toast.success('Comment posted');
      const cRes = await getComments(id);
      setComments(cRes.data?.comments || cRes.data || []);
    } catch (err) {
      toast.error('Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleAddReply = async (parentId) => {
    if (!replyText.trim()) return;

    try {
      await createComment(id, { content: replyText.trim(), parentComment: parentId });
      setReplyParentId(null);
      setReplyText('');
      toast.success('Reply posted');
      const cRes = await getComments(id);
      setComments(cRes.data?.comments || cRes.data || []);
    } catch (err) {
      toast.error('Failed to post reply');
    }
  };

  const handleVoteComment = async (commentId) => {
    try {
      await toggleCommentUpvote(commentId);
      const cRes = await getComments(id);
      setComments(cRes.data?.comments || cRes.data || []);
    } catch (err) {
      toast.error('Failed to upvote comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(commentId);
      toast.success('Comment deleted');
      const cRes = await getComments(id);
      setComments(cRes.data?.comments || cRes.data || []);
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;

    try {
      if (reportTarget.type === 'post') {
        await reportPost(reportTarget.id, { reason: reportReason.trim() });
      } else {
        await reportComment(reportTarget.id, { reason: reportReason.trim() });
      }
      toast.success('Report submitted for review');
      setReportReason('');
      setShowReportModal(false);
    } catch (err) {
      toast.error('Failed to submit report');
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading discussion..." />;
  }

  if (!post) return null;

  const isAuthor = post.author?._id === user?._id || post.author === user?._id;
  const isAdmin = user?.role === 'admin';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/discussions"
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Discussions
      </Link>

      {/* Main Post Card */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-5">
        {/* Author row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar src={post.author?.profilePicture} name={post.author?.name} size="md" />
            <div>
              <p className="text-sm font-semibold text-text">{post.author?.name || 'Student'}</p>
              <p className="text-xs text-text-muted">
                {post.author?.course || 'Scholar'} • {timeAgo(post.createdAt)}
                {post.isEdited && <span className="ml-1 text-[10px] text-text-muted">(edited)</span>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthor && (
              <Link to={`/discussions/${id}/edit`}>
                <Button variant="ghost" size="sm">
                  <Edit3 className="h-4 w-4" />
                </Button>
              </Link>
            )}
            {(isAuthor || isAdmin) && (
              <Button variant="ghost" size="sm" onClick={handleDeletePost} className="text-danger">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <button
              type="button"
              onClick={() => {
                setReportTarget({ type: 'post', id });
                setShowReportModal(true);
              }}
              className="text-text-muted hover:text-danger p-1.5 rounded-lg cursor-pointer"
              title="Report post"
            >
              <Flag className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subjects */}
        {post.subject?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.subject.map((s, i) => (
              <SubjectTag key={i} subject={s} />
            ))}
          </div>
        )}

        {/* Post Title & Content */}
        <h1 className="text-xl sm:text-2xl font-bold font-display text-text">{post.title}</h1>
        <p className="text-sm text-text leading-relaxed whitespace-pre-line">{post.description}</p>

        {/* Post Footer Votes */}
        <div className="pt-4 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleVotePost}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isUpvoted
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border bg-surface-2 text-text hover:border-primary/40'
              }`}
            >
              <ThumbsUp className="h-4 w-4" />
              <span>{upvotes}</span>
            </button>

            <span className="text-xs text-text-muted flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              <span>{comments.length} comments</span>
            </span>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
        <h2 className="text-lg font-bold font-display text-text">
          Comments ({comments.length})
        </h2>

        {/* New Comment Input */}
        <form onSubmit={handleAddComment} className="space-y-3">
          <Textarea
            placeholder="Write a constructive response or answer..."
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submittingComment}
              disabled={!newComment.trim()}
            >
              <Send className="h-4 w-4 mr-1.5" />
              Post Comment
            </Button>
          </div>
        </form>

        {/* Threaded Comments List */}
        <div className="space-y-4 pt-2">
          {comments.map((comment) => {
            const isCommentAuthor =
              comment.author?._id === user?._id || comment.author === user?._id;

            return (
              <div
                key={comment._id}
                className="rounded-xl border border-border bg-surface-2/40 p-4 space-y-3"
              >
                {/* Comment Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={comment.author?.profilePicture}
                      name={comment.author?.name}
                      size="sm"
                    />
                    <div>
                      <p className="text-xs font-semibold text-text">
                        {comment.author?.name || 'Student'}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {timeAgo(comment.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {(isCommentAuthor || isAdmin) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment._id)}
                        className="text-text-muted hover:text-danger p-1 rounded-lg cursor-pointer"
                        title="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReportTarget({ type: 'comment', id: comment._id });
                        setShowReportModal(true);
                      }}
                      className="text-text-muted hover:text-danger p-1 rounded-lg cursor-pointer"
                      title="Report comment"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <p className="text-xs text-text leading-relaxed whitespace-pre-line">
                  {comment.content}
                </p>

                {/* Actions: Upvote & Reply */}
                <div className="flex items-center gap-3 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleVoteComment(comment._id)}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                      comment.isUpvoted ? 'text-primary' : 'text-text-muted hover:text-text'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{comment.upvoteCount || comment.upvotes?.length || 0}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setReplyParentId(replyParentId === comment._id ? null : comment._id)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-muted hover:text-primary cursor-pointer"
                  >
                    <Reply className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </button>
                </div>

                {/* Inline Reply Form */}
                {replyParentId === comment._id && (
                  <div className="pl-4 pt-2 border-l-2 border-primary-soft space-y-2">
                    <input
                      type="text"
                      placeholder="Write your reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full rounded-xl border border-border bg-input px-3 py-1.5 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setReplyParentId(null);
                          setReplyText('');
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleAddReply(comment._id)}
                      >
                        Post Reply
                      </Button>
                    </div>
                  </div>
                )}

                {/* Nested Replies */}
                {comment.replies?.length > 0 && (
                  <div className="pl-4 space-y-2.5 border-l-2 border-primary-soft/50 mt-3">
                    {comment.replies.map((reply) => {
                      const isReplyAuthor =
                        reply.author?._id === user?._id || reply.author === user?._id;
                      return (
                        <div key={reply._id} className="p-3 rounded-xl bg-surface border border-border/80 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar
                                src={reply.author?.profilePicture}
                                name={reply.author?.name}
                                size="sm"
                              />
                              <div>
                                <p className="text-xs font-semibold text-text">
                                  {reply.author?.name || 'Student'}
                                </p>
                                <p className="text-[10px] text-text-muted">
                                  {timeAgo(reply.createdAt)}
                                </p>
                              </div>
                            </div>
                            {(isReplyAuthor || isAdmin) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(reply._id)}
                                className="text-text-muted hover:text-danger p-1 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-text">{reply.content}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        title={`Report ${reportTarget.type === 'post' ? 'Discussion Post' : 'Comment'}`}
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <p className="text-xs text-text-muted">
            Tell us why this content is inappropriate or breaks LockIn community standards.
          </p>
          <Textarea
            label="Reason"
            placeholder="Explain the violation..."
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

export default DiscussionDetailPage;
