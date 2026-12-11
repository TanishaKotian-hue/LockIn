import React, { useState, useEffect } from 'react';
import { Search, Trash2, Users, FolderKanban } from 'lucide-react';
import toast from 'react-hot-toast';
import { getGroups, deleteGroup } from '../../api/admin';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { Spinner } from '../../components/ui/Spinner';
import { useDebounce } from '../../hooks/useDebounce';

export function AdminGroupsPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 12 };
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await getGroups(params);
      const data = res.data?.data ?? res.data?.groups ?? res.data ?? [];
      setGroups(Array.isArray(data) ? data : []);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      toast.error('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [debouncedSearch, page]);

  const handleDelete = async (groupId) => {
    if (!window.confirm('Delete this study group and all its materials/posts?')) return;
    try {
      await deleteGroup(groupId);
      toast.success('Group deleted');
      fetchGroups();
    } catch (err) {
      toast.error('Failed to delete group');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Manage Study Groups</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Audit and moderate community study circles.
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search groups by name or category..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-2.5 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
        />
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 border-b border-border text-text-muted uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Group Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Creator</th>
                <th className="py-3 px-4">Members</th>
                <th className="py-3 px-4">Privacy</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {groups.map((g) => (
                <tr key={g._id} className="hover:bg-surface-2/40 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-text">{g.name}</td>
                  <td className="py-3.5 px-4 text-text-secondary">{g.category}</td>
                  <td className="py-3.5 px-4 text-text-muted">{g.creator?.name || 'Student'}</td>
                  <td className="py-3.5 px-4 text-text-secondary">{g.members?.length || 1}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={g.type === 'Private' ? 'peach' : 'accent'}>
                      {g.type}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(g._id)}
                      className="text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="pt-2 flex justify-center">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      )}
    </div>
  );
}

export default AdminGroupsPage;
