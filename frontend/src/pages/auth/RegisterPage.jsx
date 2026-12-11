import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    course: '',
    yearOfStudy: '1',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters with upper, lower, and number');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        college: formData.college,
        course: formData.course,
        yearOfStudy: Number(formData.yearOfStudy),
      };

      const res = await register(payload);
      toast.success('Registration successful! Please setup your student profile.');
      navigate('/profile-setup');
    } catch (err) {
      const firstErr = err.response?.data?.errors?.[0];
      const msg =
        firstErr?.message ||
        firstErr?.msg ||
        err.response?.data?.message ||
        'Registration failed — check that the backend server is reachable';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-bg overflow-hidden py-10">
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-accent/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-lg bg-surface border border-border rounded-2xl p-8 shadow-2xl backdrop-blur-sm z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-primary-soft text-primary border border-primary/30 mb-3 shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-text">
            Join Lock<span className="text-primary">In</span>
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Connect with peers, share resources & stay on top of your studies.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input
            label="Full Name"
            name="name"
            placeholder="Alice Chen"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="alice@university.edu"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="College / University"
              name="college"
              placeholder="Stanford University"
              value={formData.college}
              onChange={handleChange}
              required
            />
            <Input
              label="Department / Course"
              name="course"
              placeholder="Computer Science"
              value={formData.course}
              onChange={handleChange}
              required
            />
          </div>

          <Select
            label="Current Year of Study"
            name="yearOfStudy"
            value={formData.yearOfStudy}
            onChange={handleChange}
            options={[
              { value: '1', label: '1st Year (Freshman)' },
              { value: '2', label: '2nd Year (Sophomore)' },
              { value: '3', label: '3rd Year (Junior)' },
              { value: '4', label: '4th Year (Senior)' },
              { value: '5', label: 'Graduate / Master' },
              { value: '6', label: 'PhD' },
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-text mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Min. 8 chars"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text placeholder-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Repeat password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-4 font-semibold shadow-md"
            loading={loading}
          >
            <span>Create Student Account</span>
            <ArrowRight className="h-4 w-4 ml-1.5" />
          </Button>
        </form>

        <div className="text-center mt-5 text-xs text-text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:text-primary-hover underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
