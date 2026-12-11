import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Upload, Search, Filter, ArrowUpDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { getMaterials, toggleHelpful } from '../../api/materials';
import { useAuth } from '../../context/AuthContext';
import { MaterialCard } from '../../components/materials/MaterialCard';
import { Button } from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { useDebounce } from '../../hooks/useDebounce';

const FILE_TYPES = [
  { value: 'all', label: 'All File Types' },
  { value: 'pdf', label: 'PDF Documents' },
  { value: 'doc', label: 'Word Docs (DOCX)' },
  { value: 'ppt', label: 'Presentations (PPTX)' },
  { value: 'image', label: 'Images (PNG/JPG)' },
];

export function MaterialsPage() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [fileType, setFileType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 9,
        sort,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (fileType !== 'all') params.fileType = fileType;

      const res = await getMaterials(params);
      const data = res.data?.materials || res.data || [];
      setMaterials(data);
      setTotalPages(res.data?.pages || 1);
    } catch (err) {
      console.error('Failed to load materials', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [debouncedSearch, fileType, sort, page]);

  const handleToggleHelpful = async (material) => {
    try {
      const res = await toggleHelpful(material._id);
      const { isHelpful, helpfulCount } = res.data;
      setMaterials((prev) =>
        prev.map((m) =>
          m._id === material._id ? { ...m, isHelpful, helpfulCount } : m
        )
      );
    } catch (err) {
      toast.error('Failed to update helpful status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Study Materials</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Community-contributed lecture slides, notes, formulas & guides.
          </p>
        </div>
        <Link to="/materials/upload">
          <Button variant="primary">
            <Upload className="h-4 w-4 mr-1.5" />
            Upload Material
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search materials by title or subject..."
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
            value={fileType}
            onChange={(e) => {
              setFileType(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            {FILE_TYPES.map((ft) => (
              <option key={ft.value} value={ft.value}>
                {ft.label}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="helpful">Most Helpful</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : materials.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {materials.map((mat) => (
              <MaterialCard
                key={mat._id}
                material={mat}
                currentUserId={user?._id || user?.id}
                isHelpful={mat.isHelpful}
                onToggleHelpful={handleToggleHelpful}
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
          icon={BookOpen}
          title="No materials found"
          description={
            search || fileType !== 'all'
              ? 'No study materials matched your search filters.'
              : 'Be the first student to upload and share study resources!'
          }
          action={{
            label: 'Upload Material',
            onClick: () => (window.location.href = '/materials/upload'),
          }}
        />
      )}
    </div>
  );
}

export default MaterialsPage;
