import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Plus, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { getPosts, toggleUpvote } from '../../api/posts';
import { useAuth } from '../../context/AuthContext';
import { PostCard } from '../../components/posts/PostCard';
import { Button } from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { useDebounce } from '../../hooks/useDebounce';

export function DiscussionsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        sort,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (subject !== 'All') params.subject = subject;

      const res = await getPosts(params);
      const data = res.data?.posts || res.data || [];
      setPosts(data);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      console.error('Failed to load discussions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [debouncedSearch, subject, sort, page]);

  const handleUpvote = async (post) => {
    try {
      const res = await toggleUpvote(post._id);
      const { isUpvoted, upvoteCount } = res.data;
      setPosts((prev) =>
        prev.map((p) =>
          p._id === post._id ? { ...p, isUpvoted, upvoteCount } : p
        )
      );
    } catch (err) {
      toast.error('Failed to upvote post');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Discussions</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Ask technical questions, share study strategies & debate concepts.
          </p>
        </div>
        <Link to="/discussions/create">
          <Button variant="primary">
            <Plus className="h-4 w-4 mr-1.5" />
            Start Discussion
          </Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search discussions by title, question or keywords..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-2.5 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="upvoted">Most Upvoted</option>
          </select>
        </div>
      </div>

      {/* Posts Feed */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUserId={user?._id || user?.id}
                isUpvoted={post.isUpvoted}
                onUpvote={handleUpvote}
              />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pt-4 flex justify-center">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title="No discussions found"
          description={
            search
              ? 'No posts matched your search keywords.'
              : 'Be the first student to start a forum discussion!'
          }
          action={{
            label: 'Start Discussion',
            onClick: () => (window.location.href = '/discussions/create'),
          }}
        />
      )}
    </div>
  );
}

export default DiscussionsPage;
