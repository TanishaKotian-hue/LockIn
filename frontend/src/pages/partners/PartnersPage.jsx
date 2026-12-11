import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Search, Filter, Users, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { getStudentPartners, sendConnectionRequest, respondToConnection } from '../../api/users';
import { getOrCreatePrivateConversation } from '../../api/messages';
import { PartnerCard } from '../../components/partners/PartnerCard';
import { Button } from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { useDebounce } from '../../hooks/useDebounce';

export function PartnersPage() {
  const navigate = useNavigate();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [subject, setSubject] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 9,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (department) params.department = department;
      if (year) params.year = year;
      if (subject) params.subject = subject;

      const res = await getStudentPartners(params);
      const data = res.data?.users || res.data?.partners || res.data || [];
      setPartners(data);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      console.error('Failed to load study partners', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, [debouncedSearch, department, year, subject, page]);

  const handleConnect = async (partner) => {
    try {
      await sendConnectionRequest(partner._id);
      toast.success(`Connection request sent to ${partner.name}`);
      fetchPartners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    }
  };

  const handleAccept = async (partner) => {
    if (!partner.connectionId) return;
    try {
      await respondToConnection(partner.connectionId, 'accepted');
      toast.success(`Connected with ${partner.name}!`);
      fetchPartners();
    } catch (err) {
      toast.error('Failed to accept request');
    }
  };

  const handleReject = async (partner) => {
    if (!partner.connectionId) return;
    try {
      await respondToConnection(partner.connectionId, 'rejected');
      toast.success('Request declined');
      fetchPartners();
    } catch (err) {
      toast.error('Failed to decline request');
    }
  };

  const handleMessage = async (partner) => {
    try {
      const res = await getOrCreatePrivateConversation(partner._id);
      const conv = res.data?.data || res.data?.conversation || res.data;
      navigate(`/messages/${conv._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start chat');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Study Partner Finder</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Discover peer scholars matched by course, shared subjects, and academic interests.
          </p>
        </div>
        <Link to="/partners/requests">
          <Button variant="secondary">
            <UserCheck className="h-4 w-4 mr-1.5" />
            My Connections & Requests
          </Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search by student name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-2.5 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <input
            type="text"
            placeholder="Filter by subject or interest..."
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-border bg-input px-3.5 py-2.5 text-xs text-text placeholder-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="">All Academic Years</option>
            <option value="1">Year 1 (Freshman)</option>
            <option value="2">Year 2 (Sophomore)</option>
            <option value="3">Year 3 (Junior)</option>
            <option value="4">Year 4 (Senior)</option>
            <option value="5">Grad / Master</option>
          </select>
        </div>
      </div>

      {/* Partners Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : partners.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {partners.map((partner) => (
              <PartnerCard
                key={partner._id}
                partner={partner}
                matchScore={partner.matchScore}
                connectionStatus={partner.connectionStatus || 'none'}
                onConnect={handleConnect}
                onAccept={handleAccept}
                onReject={handleReject}
                onMessage={handleMessage}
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
          icon={Users}
          title="No study partners found"
          description={
            search || subject || year
              ? 'Try widening your filter criteria.'
              : 'Keep studying! More students will join LockIn soon.'
          }
        />
      )}
    </div>
  );
}

export default PartnersPage;
