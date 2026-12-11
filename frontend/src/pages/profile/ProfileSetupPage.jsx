import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Camera, X, Plus, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { setupProfile } from '../../api/users';
import { Button } from '../../components/ui/Button';
import { Textarea } from '../../components/ui/Textarea';
import { Avatar } from '../../components/ui/Avatar';

export function ProfileSetupPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [bio, setBio] = useState(user?.bio || '');
  const [academicGoals, setAcademicGoals] = useState(user?.academicGoals || '');
  const [skills, setSkills] = useState(user?.skills || []);
  const [interests, setInterests] = useState(user?.interests || []);
  const [subjects, setSubjects] = useState(user?.subjects || []);

  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('');

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.profilePicture || '');
  const [loading, setLoading] = useState(false);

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

  const addTag = (type, val, setVal, list, setList) => {
    const trimmed = val.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
      setVal('');
    }
  };

  const removeTag = (list, setList, idx) => {
    setList(list.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append('bio', bio);
      fd.append('academicGoals', academicGoals);
      fd.append('skills', JSON.stringify(skills));
      fd.append('interests', JSON.stringify(interests));
      fd.append('subjects', JSON.stringify(subjects));
      if (avatarFile) {
        fd.append('profilePicture', avatarFile);
      }

      const res = await setupProfile(fd);
      const updated = res.data?.user || res.data;
      updateUser(updated);
      toast.success('Profile setup complete! Welcome to LockIn.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to setup profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text py-12 px-4 flex justify-center">
      <div className="w-full max-w-2xl bg-surface border border-border rounded-2xl p-6 sm:p-10 shadow-xl">
        <div className="flex items-center gap-3 mb-6 border-b border-border pb-5">
          <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display">Student Profile Setup</h1>
            <p className="text-xs text-text-muted">
              Personalize your profile so study partners and groups can find you.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Upload */}
          <div className="flex items-center gap-5">
            <div className="relative group">
              <Avatar src={avatarPreview} name={user?.name} size="xl" />
              <label
                htmlFor="avatar-upload"
                className="absolute inset-0 bg-black/50 text-white rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="h-5 w-5" />
                <span className="text-[10px] mt-0.5">Upload</span>
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <h3 className="text-sm font-semibold">{user?.name}</h3>
              <p className="text-xs text-text-muted">{user?.college} • {user?.course}</p>
              <label
                htmlFor="avatar-upload"
                className="mt-2 inline-block text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Change photo
              </label>
            </div>
          </div>

          {/* Bio */}
          <Textarea
            label="About Me (Bio)"
            placeholder="Share a short summary about your studies, passions, or what you're working on..."
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />

          {/* Subjects Currently Studying */}
          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">
              Subjects Currently Studying
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Data Structures, React, Calculus (Press Enter)"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('subject', subjectInput, setSubjectInput, subjects, setSubjects);
                  }
                }}
                className="flex-1 rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => addTag('subject', subjectInput, setSubjectInput, subjects, setSubjects)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {subjects.map((sub, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary-soft text-primary border border-primary/20"
                >
                  {sub}
                  <button type="button" onClick={() => removeTag(subjects, setSubjects, i)}>
                    <X className="h-3 w-3 hover:text-danger cursor-pointer" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">
              Skills & Expertise
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Python, UI Design, Public Speaking"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('skill', skillInput, setSkillInput, skills, setSkills);
                  }
                }}
                className="flex-1 rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => addTag('skill', skillInput, setSkillInput, skills, setSkills)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {skills.map((skill, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-accent-soft text-accent border border-accent/20"
                >
                  {skill}
                  <button type="button" onClick={() => removeTag(skills, setSkills, i)}>
                    <X className="h-3 w-3 hover:text-danger cursor-pointer" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">
              Interests & Hobbies
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. AI Research, Hackathons, Open Source, Gaming"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag('interest', interestInput, setInterestInput, interests, setInterests);
                  }
                }}
                className="flex-1 rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => addTag('interest', interestInput, setInterestInput, interests, setInterests)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {interests.map((interest, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-pink/15 text-pink border border-pink/20"
                >
                  {interest}
                  <button type="button" onClick={() => removeTag(interests, setInterests, i)}>
                    <X className="h-3 w-3 hover:text-danger cursor-pointer" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Academic Goals */}
          <Textarea
            label="Academic & Career Goals"
            placeholder="e.g. Master React & Node.js, publish a research paper in NLP, prepare for SWE internships..."
            rows={2}
            value={academicGoals}
            onChange={(e) => setAcademicGoals(e.target.value)}
          />

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button
              type="submit"
              variant="primary"
              className="px-6 font-semibold shadow-md"
              loading={loading}
            >
              <span>Complete Setup & Enter LockIn</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileSetupPage;
