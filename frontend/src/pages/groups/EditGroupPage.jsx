import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Upload, Plus, X, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { getGroupById, updateGroup } from '../../api/groups';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Spinner';
import { getAssetUrl } from '../../utils/helpers';

export function EditGroupPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Computer Science',
    semester: '',
    type: 'Public',
  });
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        setLoading(true);
        const res = await getGroupById(id);
        const group = res.data?.group || res.data;
        setFormData({
          name: group.name || '',
          description: group.description || '',
          category: group.category || 'Computer Science',
          semester: group.semester || '',
          type: group.type || 'Public',
        });
        setTags(group.tags || []);
        if (group.coverImage) {
          setCoverPreview(getAssetUrl(group.coverImage));
        }
      } catch (err) {
        toast.error('Failed to load group details');
        navigate('/groups');
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [id, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Cover image must be under 10 MB');
        return;
      }
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const addTag = () => {
    const trimmed = tagInput.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const removeTag = (idx) => {
    setTags(tags.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append('name', formData.name);
      fd.append('description', formData.description);
      fd.append('category', formData.category);
      fd.append('semester', formData.semester);
      fd.append('type', formData.type);
      fd.append('tags', JSON.stringify(tags));
      if (coverFile) {
        fd.append('coverImage', coverFile);
      }

      await updateGroup(id, fd);
      toast.success('Group updated successfully!');
      navigate(`/groups/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update group');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading group..." />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate(`/groups/${id}`)}
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Group
      </button>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <h1 className="text-xl font-bold font-display text-text mb-6">Edit Group Settings</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">
              Group Cover Image
            </label>
            <div className="relative h-36 rounded-xl border border-dashed border-border bg-surface-2 flex items-center justify-center overflow-hidden group">
              {coverPreview ? (
                <>
                  <img src={coverPreview} alt="Cover Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <label htmlFor="cover-upload" className="text-xs font-semibold text-white cursor-pointer px-3 py-1.5 rounded-lg bg-surface/80 border border-border">
                      Change Cover
                    </label>
                  </div>
                </>
              ) : (
                <label htmlFor="cover-upload" className="flex flex-col items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer">
                  <Upload className="h-6 w-6 text-primary" />
                  <span>Upload cover banner</span>
                </label>
              )}
              <input
                id="cover-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverChange}
              />
            </div>
          </div>

          <Input
            label="Group Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Textarea
            label="Description"
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              options={[
                { value: 'Computer Science', label: 'Computer Science' },
                { value: 'Programming', label: 'Programming' },
                { value: 'Engineering', label: 'Engineering' },
                { value: 'Mathematics', label: 'Mathematics' },
                { value: 'Artificial Intelligence', label: 'Artificial Intelligence' },
                { value: 'Design', label: 'Design' },
                { value: 'Business', label: 'Business' },
                { value: 'Physics', label: 'Physics' },
                { value: 'Psychology', label: 'Psychology' },
              ]}
            />

            <Input
              label="Semester"
              name="semester"
              value={formData.semester}
              onChange={handleChange}
            />

            <Select
              label="Privacy"
              name="type"
              value={formData.type}
              onChange={handleChange}
              options={[
                { value: 'Public', label: 'Public' },
                { value: 'Private', label: 'Private' },
              ]}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">Topic Tags</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add tag and press Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                className="flex-1 rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none"
              />
              <Button type="button" variant="secondary" size="sm" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {tags.map((t, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium bg-primary-soft text-primary border border-primary/20"
                >
                  #{t}
                  <button type="button" onClick={() => removeTag(i)}>
                    <X className="h-3 w-3 hover:text-danger cursor-pointer" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate(`/groups/${id}`)}>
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

export default EditGroupPage;
