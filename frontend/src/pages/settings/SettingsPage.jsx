import React, { useState } from 'react';
import { Moon, Sun, Lock, Shield, User, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { changePassword } from '../../api/users';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function SettingsPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    try {
      setPasswordLoading(true);
      await changePassword({ currentPassword, newPassword });
      toast.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-text">Account Settings</h1>
        <p className="text-xs sm:text-sm text-text-muted mt-0.5">
          Manage your account preferences, theme, and security credentials.
        </p>
      </div>

      {/* Account Info */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-text flex items-center gap-2">
          <User className="h-4 w-4 text-primary" /> Account Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-text-muted">Full Name</span>
            <p className="font-semibold text-text mt-0.5">{user?.name}</p>
          </div>
          <div>
            <span className="text-text-muted">Email Address (Read-Only)</span>
            <p className="font-semibold text-text mt-0.5">{user?.email}</p>
          </div>
          <div>
            <span className="text-text-muted">Role</span>
            <p className="font-semibold text-text mt-0.5 capitalize">{user?.role || 'student'}</p>
          </div>
          <div>
            <span className="text-text-muted">Institution</span>
            <p className="font-semibold text-text mt-0.5">{user?.college || 'University'}</p>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-text flex items-center gap-2">
              {theme === 'dark' ? <Moon className="h-4 w-4 text-primary" /> : <Sun className="h-4 w-4 text-warning" />}
              Appearance Theme
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Toggle between Pastel Midnight (Dark) and Crisp Lavender (Light) modes.
            </p>
          </div>

          <Button variant="secondary" size="sm" onClick={toggleTheme}>
            {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          </Button>
        </div>
      </div>

      {/* Change Password */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-text flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-accent" /> Change Password
        </h2>

        <form onSubmit={handlePasswordChange} className="space-y-3.5">
          <Input
            label="Current Password"
            type="password"
            placeholder="Enter existing password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="New Password"
              type="password"
              placeholder="Min. 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" loading={passwordLoading}>
              Update Password
            </Button>
          </div>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-danger/30 bg-danger/5 p-6 space-y-2">
        <h3 className="text-sm font-bold text-danger">Account Status</h3>
        <p className="text-xs text-text-muted">
          Your account is registered as a verified academic scholar. To request account deletion or data export, contact admin@lockin.com.
        </p>
      </div>
    </div>
  );
}

export default SettingsPage;
