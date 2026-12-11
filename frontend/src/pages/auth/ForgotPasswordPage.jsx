import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { forgotPassword } from '../../api/auth';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    try {
      setLoading(true);
      await forgotPassword(email);
      setSubmitted(true);
      toast.success('Reset link dispatched! Check your email or backend console.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-bg overflow-hidden">
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-accent/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md bg-surface border border-border rounded-2xl p-8 shadow-2xl backdrop-blur-sm z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-primary-soft text-primary border border-primary/30 mb-3 shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-text">
            Reset Password
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Enter your student email and we'll send you a 15-minute reset link.
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-xl bg-accent-soft border border-accent/30 text-accent text-sm">
              Password reset link sent! If an account exists for {email}, you will receive instructions shortly. In development, check your terminal console.
            </div>
            <Link to="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="alice@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full font-semibold shadow-md"
              loading={loading}
            >
              <span>Send Reset Link</span>
              <Send className="h-4 w-4 ml-1.5" />
            </Button>

            <div className="text-center pt-2">
              <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
