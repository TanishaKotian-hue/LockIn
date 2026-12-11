import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadMaterial } from '../../api/materials';
import { getMyGroups } from '../../api/groups';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { formatFileSize } from '../../utils/helpers';

export function UploadMaterialPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    group: '',
  });
  const [file, setFile] = useState(null);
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

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        toast.error('File size cannot exceed 10 MB');
        return;
      }
      setFile(selected);
      if (!formData.title) {
        // Auto-fill title from filename
        const base = selected.name.replace(/\.[^/.]+$/, '');
        setFormData((prev) => ({ ...prev, title: base }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }
    if (!formData.title || !formData.subject) {
      toast.error('Title and Subject are required');
      return;
    }

    try {
      setLoading(true);
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', formData.title);
      fd.append('subject', formData.subject);
      fd.append('description', formData.description);
      if (formData.group) {
        fd.append('group', formData.group);
      }

      const res = await uploadMaterial(fd);
      const created = res.data?.material || res.data;
      toast.success('Study material uploaded successfully!');
      navigate(`/materials/${created._id || ''}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate('/materials')}
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Materials
      </button>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
          <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-text">Upload Study Material</h1>
            <p className="text-xs text-text-muted">
              PDF, DOCX, PPTX, or Image formats up to 10 MB.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Picker */}
          <div>
            <label className="text-xs font-semibold text-text mb-1.5 block">File Attachment</label>
            <div className="relative rounded-2xl border-2 border-dashed border-border bg-surface-2/60 p-6 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors">
              {file ? (
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 rounded-xl bg-accent-soft text-accent flex items-center justify-center mb-2">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-text">{file.name}</p>
                  <p className="text-xs text-text-muted mt-0.5">{formatFileSize(file.size)}</p>
                  <label
                    htmlFor="material-file-upload"
                    className="mt-3 text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Select different file
                  </label>
                </div>
              ) : (
                <label
                  htmlFor="material-file-upload"
                  className="flex flex-col items-center cursor-pointer"
                >
                  <div className="h-12 w-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center mb-2">
                    <Upload className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-text">Click to choose or drag & drop</p>
                  <p className="text-xs text-text-muted mt-1">
                    PDF, DOCX, PPTX, PNG, JPG (Max. 10MB)
                  </p>
                </label>
              )}
              <input
                id="material-file-upload"
                type="file"
                accept=".pdf,.docx,.pptx,.png,.jpg,.jpeg"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <Input
            label="Material Title"
            name="title"
            placeholder="e.g. Data Structures & Algorithms Cheatsheet"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Subject"
              name="subject"
              placeholder="e.g. Algorithms, React, Calculus"
              value={formData.subject}
              onChange={handleChange}
              required
            />

            <Select
              label="Associate with Group (Optional)"
              name="group"
              value={formData.group}
              onChange={handleChange}
              options={[
                { value: '', label: 'None (Publicly accessible)' },
                ...groups.map((g) => ({ value: g._id, label: g.name })),
              ]}
            />
          </div>

          <Textarea
            label="Description (Optional)"
            name="description"
            placeholder="Key topics covered, semester, textbook references..."
            rows={3}
            value={formData.description}
            onChange={handleChange}
          />

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/materials')}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              Upload Material
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UploadMaterialPage;
