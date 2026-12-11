import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  MessageCircle,
  BookOpen,
  Calendar,
  Check,
  Clock,
  ArrowLeft,
  GraduationCap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getUserById, sendConnectionRequest } from '../../api/users';
import { getPosts } from '../../api/posts';
import { getOrCreatePrivateConversation } from '../../api/messages';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { SubjectTag } from '../../components/ui/SubjectTag';
import { PostCard } from '../../components/posts/PostCard';
import { Spinner } from '../../components/ui/Spinner';

export function UserProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const [uRes, pRes] = await Promise.all([
          getUserById(id),
          getPosts({ author: id, limit: 3 }),
        ]);

        const uData = uRes.data?.user || uRes.data;
        setStudent(uData);

        const pData = pRes.data?.posts || pRes.data || [];
        setPosts(pData);
      } catch (err) {
        toast.error('Student profile not found');
        navigate('/partners');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, navigate]);

  const handleConnect = async () => {
    try {
      setConnecting(true);
      await sendConnectionRequest(id);
      toast.success('Connection request sent!');
      setStudent((prev) => ({ ...prev, connectionStatus: 'pending' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setConnecting(false);
    }
  };

  const handleStartChat = async () => {
    try {
      const res = await getOrCreatePrivateConversation(id);
      const conv = res.data?.conversation || res.data;
      navigate(`/messages/${conv._id}`);
    } catch (err) {
      toast.error('You must be connected to exchange private messages.');
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading student profile..." />;
  }

  if (!student) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/partners"
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Partners
      </Link>

      {/* Profile Card */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
        {/* Cover gradient banner */}
        <div className="h-32 bg-gradient-to-r from-primary-soft via-accent-soft to-pink/20" />

        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-4">
            <div className="ring-4 ring-surface rounded-full inline-block">
              <Avatar
                src={student.profilePicture}
                name={student.name}
                size="xl"
              />
            </div>

            {/* Connect / Message Button */}
            <div className="flex items-center gap-2">
              {student.connectionStatus === 'connected' || student.isConnected ? (
                <Button variant="primary" size="sm" onClick={handleStartChat}>
                  <MessageCircle className="h-4 w-4 mr-1.5" /> Message
                </Button>
              ) : student.connectionStatus === 'pending' ? (
                <Button variant="secondary" size="sm" disabled>
                  <Clock className="h-4 w-4 mr-1.5" /> Request Pending
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleConnect}
                  loading={connecting}
                >
                  <UserPlus className="h-4 w-4 mr-1.5" /> Connect
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-display text-text">{student.name}</h1>
            <p className="text-xs text-text-muted flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-primary" />
              <span>
                {student.college} • {student.course} • Year {student.yearOfStudy || 1}
              </span>
            </p>
          </div>

          {/* Bio */}
          {student.bio && (
            <p className="text-sm text-text leading-relaxed mt-4 pt-4 border-t border-border">
              {student.bio}
            </p>
          )}

          {/* Academic Goals */}
          {student.academicGoals && (
            <div className="mt-4 p-3.5 rounded-xl bg-surface-2 border border-border">
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1">
                Academic & Career Goals
              </p>
              <p className="text-xs text-text">{student.academicGoals}</p>
            </div>
          )}

          {/* Subjects */}
          {student.subjects?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-text mb-2">Subjects Studying</p>
              <div className="flex flex-wrap gap-1.5">
                {student.subjects.map((sub, i) => (
                  <SubjectTag key={i} subject={sub} />
                ))}
              </div>
            </div>
          )}

          {/* Skills & Interests */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
            {student.skills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {student.skills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-accent-soft text-accent border border-accent/20"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {student.interests?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text mb-2">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {student.interests.map((it, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-pink/15 text-pink border border-pink/20"
                    >
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Posts */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold font-display text-text">
          Recent Discussions by {student.name.split(' ')[0]}
        </h2>
        {posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted p-4 bg-surface rounded-xl border border-border text-center">
            No discussions posted yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default UserProfilePage;
