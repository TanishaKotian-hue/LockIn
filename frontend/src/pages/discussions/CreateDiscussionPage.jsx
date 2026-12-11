import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowLeft, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { createPost } from '../../api/posts';
import { getMyGroups } from '../../api/groups';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';

export function CreateDiscussionPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    group: '',
  });
  const [subjects, setSubjects] = useState([]);
  const [subjectInput, setSubjectInput] = useState('');
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMyGroups()
      .then((res) => {
        const grps = res.data?.groups || res.data || [];
        setGroups(grps);
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addSubject = () => {
    const val = subjectInput.trim();
    if (val && !subjects.includes(val)) {
      setSubjects([...subjects, val]);
      setSubjectInput('');
    }
  };

  const removeSubject = (idx) => {
    setSubjects(subjects.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Please enter both title and description');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        subject: subjects,
      };
      if (formData.group) payload.group = formData.group;

      const res = await createPost(payload);
      const post = res.data?.post || res.data;
      toast.success('Discussion posted successfully!');
      navigate(`/discussions/${post._id || ''}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create discussion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate('/discussions')}
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Discussions
      </button>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
          <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-text">Start a Discussion</h1>
            <p className="text-xs text-text-muted">
              Get answers, discuss course topics, or share interesting academic insights.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Discussion Title"
            name="title"
            placeholder="e.g. Best resources for learning React and Redux in 2024?"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <Textarea
            label="Details & Description"
            name="description"
            placeholder="Provide context, problem description, what you've tried so far..."
            rows={6}
            value={formData.description}
            onChange={handleChange}
            required
          />

          <Select
            label="Post to a Specific Study Group (Optional)"
            name="group"
            value={formData.group}
            onChange={handleChange}
            options={[
              { value: '', label: 'General / Public Discussion' },
              ...groups.map((g) => ({ value: g._id, label: g.name })),
            ]}
          />

          {/* Subject Tags */}
          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">
              Subject Tags (Press Enter)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. React, Algorithms, Web Dev"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubject();
                  }
                }}
                className="flex-1 rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
              />
              <Button type="button" variant="secondary" size="sm" onClick={addSubject}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {subjects.map((sub, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium bg-primary-soft text-primary border border-primary/20"
                >
                  #{sub}
                  <button type="button" onClick={() => removeSubject(i)}>
                    <X className="h-3 w-3 hover:text-danger cursor-pointer" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/discussions')}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              Publish Discussion
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateDiscussionPage;
