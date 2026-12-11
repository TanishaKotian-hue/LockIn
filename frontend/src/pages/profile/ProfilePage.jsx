import React, { useState, useEffect } from 'react';
import {
  Camera,
  Edit3,
  BookOpen,
  MessageSquare,
  Users,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { updateProfile } from '../../api/users';
import { getPosts } from '../../api/posts';
import { getTaskStats } from '../../api/tasks';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { SubjectTag } from '../../components/ui/SubjectTag';
import { PostCard } from '../../components/posts/PostCard';

export function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ postsCount: 0, uploadsCount: 0, completed: 0 });
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Edit Form State
  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [course, setCourse] = useState(user?.course || '');
  const [yearOfStudy, setYearOfStudy] = useState(user?.yearOfStudy || 1);
  const [bio, setBio] = useState(user?.bio || '');
  const [academicGoals, setAcademicGoals] = useState(user?.academicGoals || '');

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.profilePicture || '');

  useEffect(() => {
    if (user?._id) {
      getPosts({ author: user._id, limit: 3 })
        .then((res) => setPosts(res.data?.posts || res.data || []))
        .catch(() => {});

      getTaskStats()
        .then((res) => setStats(res.data || {}))
        .catch(() => {});
    }
  }, [user?._id]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Avatar must be under 5 MB');
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append('name', name);
      fd.append('college', college);
      fd.append('course', course);
      fd.append('yearOfStudy', yearOfStudy);
      fd.append('bio', bio);
      fd.append('academicGoals', academicGoals);
      if (avatarFile) {
        fd.append('profilePicture', avatarFile);
      }

      const res = await updateProfile(fd);
      const updated = res.data?.user || res.data;
      updateUser(updated);
      toast.success('Profile updated successfully!');
      setIsEditOpen(false);
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Profile Card */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
        <div className="h-36 bg-gradient-to-r from-primary-soft via-accent-soft to-sky/20" />

        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-4">
            <div className="relative group">
              <div className="ring-4 ring-surface rounded-full inline-block">
                <Avatar
                  src={user?.profilePicture}
                  name={user?.name}
                  size="xl"
                />
              </div>
            </div>

            <Button variant="secondary" size="sm" onClick={() => setIsEditOpen(true)}>
              <Edit3 className="h-4 w-4 mr-1.5" /> Edit Profile
            </Button>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-display text-text">{user?.name}</h1>
            <p className="text-xs text-text-muted flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-primary" />
              <span>
                {user?.college} • {user?.course} • Year {user?.yearOfStudy || 1}
              </span>
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3 my-5 py-4 border-y border-border text-center">
            <div>
              <p className="text-xl font-bold font-display text-primary">
                {stats.postsCount || 0}
              </p>
              <p className="text-[11px] text-text-muted mt-0.5">Posts Written</p>
            </div>
            <div>
              <p className="text-xl font-bold font-display text-accent">
                {stats.uploadsCount || 0}
              </p>
              <p className="text-[11px] text-text-muted mt-0.5">Materials Uploaded</p>
            </div>
            <div>
              <p className="text-xl font-bold font-display text-butter">
                {stats.completed || 0}
              </p>
              <p className="text-[11px] text-text-muted mt-0.5">Tasks Completed</p>
            </div>
          </div>

          {/* Bio */}
          {user?.bio && (
            <p className="text-sm text-text leading-relaxed">{user.bio}</p>
          )}

          {/* Academic Goals */}
          {user?.academicGoals && (
            <div className="mt-4 p-3.5 rounded-xl bg-surface-2 border border-border">
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1">
                My Academic Goals
              </p>
              <p className="text-xs text-text">{user.academicGoals}</p>
            </div>
          )}

          {/* Subjects */}
          {user?.subjects?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-text mb-2">Subjects Studying</p>
              <div className="flex flex-wrap gap-1.5">
                {user.subjects.map((s, i) => (
                  <SubjectTag key={i} subject={s} />
                ))}
              </div>
            </div>
          )}

          {/* Skills & Interests */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
            {user?.skills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.map((sk, i) => (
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

            {user?.interests?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-text mb-2">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {user.interests.map((it, i) => (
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

      {/* My Recent Posts */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold font-display text-text">My Recent Discussions</h2>
        {posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted p-4 bg-surface rounded-xl border border-border text-center">
            You haven't posted any discussions yet.
          </p>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Student Profile">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar src={avatarPreview} name={name} size="lg" />
            <div>
              <label
                htmlFor="modal-avatar"
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Change Avatar Photo
              </label>
              <input
                id="modal-avatar"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
          </div>

          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="College / University"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
            />
            <Input
              label="Department / Course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            />
          </div>

          <Textarea
            label="Bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />

          <Textarea
            label="Academic Goals"
            rows={2}
            value={academicGoals}
            onChange={(e) => setAcademicGoals(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              Save Profile
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default ProfilePage;
