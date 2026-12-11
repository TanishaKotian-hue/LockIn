import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getPostById, updatePost } from '../../api/posts';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Spinner } from '../../components/ui/Spinner';

export function EditDiscussionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [subjectInput, setSubjectInput] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const res = await getPostById(id);
        const post = res.data?.post || res.data;
        setTitle(post.title || '');
        setDescription(post.description || '');
        setSubjects(post.subject || []);
      } catch (err) {
        toast.error('Failed to load post');
        navigate('/discussions');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, navigate]);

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
    try {
      setSubmitting(true);
      await updatePost(id, {
        title: title.trim(),
        description: description.trim(),
        subject: subjects,
      });
      toast.success('Discussion updated successfully!');
      navigate(`/discussions/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update discussion');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading post..." />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate(`/discussions/${id}`)}
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Discussion
      </button>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <h1 className="text-xl font-bold font-display text-text mb-6">Edit Discussion</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Textarea
            label="Content"
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">Subject Tags</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add tag and press Enter"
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
            <Button type="button" variant="ghost" onClick={() => navigate(`/discussions/${id}`)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditDiscussionPage;
