import React, { useState, useEffect } from 'react';
import { Search, Ban, CheckCircle, Trash2, Shield, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { getUsers, blockUser, deleteUser } from '../../api/admin';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { Spinner } from '../../components/ui/Spinner';
import { useDebounce } from '../../hooks/useDebounce';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 12 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (role !== 'all') params.role = role;

      const res = await getUsers(params);
      const data = res.data?.data ?? res.data?.users ?? res.data ?? [];
      setUsers(Array.isArray(data) ? data : []);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [debouncedSearch, role, page]);

  const handleToggleBlock = async (userId) => {
    try {
      const res = await blockUser(userId);
      toast.success(res.data?.message || 'User status updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to change user status');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Permanently delete this user and all their platform content?')) return;
    try {
      await deleteUser(userId);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Manage Users</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Search, block/unblock, and manage student accounts across the platform.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-2.5 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
        >
          <option value="all">All Roles</option>
          <option value="student">Student</option>
          <option value="admin">Platform Admin</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 border-b border-border text-text-muted uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-surface-2/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.profilePicture} name={u.name} size="sm" />
                      <div>
                        <p className="font-semibold text-text">{u.name}</p>
                        <p className="text-[11px] text-text-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-text-secondary">
                    <p>{u.college || '—'}</p>
                    <p className="text-[11px] text-text-muted">{u.course || '—'}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={u.role === 'admin' ? 'primary' : 'muted'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    {u.isBlocked ? (
                      <span className="inline-flex items-center gap-1 text-danger font-semibold">
                        <Ban className="h-3.5 w-3.5" /> Blocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-accent font-semibold">
                        <CheckCircle className="h-3.5 w-3.5" /> Active
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant={u.isBlocked ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => handleToggleBlock(u._id)}
                        className={u.isBlocked ? 'text-accent' : 'text-warning'}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(u._id)}
                        className="text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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

export default AdminUsersPage;
