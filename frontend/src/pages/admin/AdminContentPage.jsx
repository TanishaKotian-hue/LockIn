import React, { useState, useEffect } from 'react';
import { Trash2, MessageSquare, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { getPosts, deletePost, getMaterials, deleteMaterial } from '../../api/admin';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { Spinner } from '../../components/ui/Spinner';
import { timeAgo } from '../../utils/helpers';

export function AdminContentPage() {
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchContent = async () => {
    try {
      setLoading(true);
      if (activeTab === 'posts') {
        const res = await getPosts();
        const data = res.data?.data ?? res.data?.posts ?? res.data ?? [];
        setPosts(Array.isArray(data) ? data : []);
      } else {
        const res = await getMaterials();
        const data = res.data?.data ?? res.data?.materials ?? res.data ?? [];
        setMaterials(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      toast.error('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [activeTab]);

  const handleDeletePost = async (id) => {
    if (!window.confirm('Delete this discussion thread?')) return;
    try {
      await deletePost(id);
      toast.success('Post removed');
      fetchContent();
    } catch (err) {
      toast.error('Failed to delete post');
    }
  };

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Delete this study material file?')) return;
    try {
      await deleteMaterial(id);
      toast.success('Material removed');
      fetchContent();
    } catch (err) {
      toast.error('Failed to delete material');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-text">Content Moderation</h1>
        <p className="text-xs sm:text-sm text-text-muted mt-0.5">
          Review and remove discussions or shared materials that violate community guidelines.
        </p>
      </div>

      <div className="flex border-b border-border gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('posts')}
          className={`py-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'posts'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          <span>Discussions ({posts.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('materials')}
          className={`py-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'materials'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Study Materials ({materials.length})</span>
        </button>
      </div>

      {activeTab === 'posts' ? (
        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 border-b border-border text-text-muted uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Author</th>
                <th className="py-3 px-4">Upvotes</th>
                <th className="py-3 px-4">Comments</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((p) => (
                <tr key={p._id} className="hover:bg-surface-2/40">
                  <td className="py-3.5 px-4 font-semibold text-text max-w-xs truncate">{p.title}</td>
                  <td className="py-3.5 px-4 text-text-secondary">{p.author?.name || 'Student'}</td>
                  <td className="py-3.5 px-4 text-text-muted">{p.upvoteCount || 0}</td>
                  <td className="py-3.5 px-4 text-text-muted">{p.commentCount || 0}</td>
                  <td className="py-3.5 px-4 text-text-muted">{timeAgo(p.createdAt)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleDeletePost(p._id)} className="text-danger">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 border-b border-border text-text-muted uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Uploader</th>
                <th className="py-3 px-4">Helpful</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {materials.map((m) => (
                <tr key={m._id} className="hover:bg-surface-2/40">
                  <td className="py-3.5 px-4 font-semibold text-text max-w-xs truncate">{m.title}</td>
                  <td className="py-3.5 px-4 text-text-secondary">{m.subject}</td>
                  <td className="py-3.5 px-4 text-text-secondary">{m.uploader?.name || 'Student'}</td>
                  <td className="py-3.5 px-4 text-text-muted">{m.helpfulCount || 0}</td>
                  <td className="py-3.5 px-4 text-text-muted">{timeAgo(m.createdAt)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteMaterial(m._id)} className="text-danger">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminContentPage;
