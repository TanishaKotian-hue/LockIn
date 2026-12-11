import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  MessageSquareText,
  UserPlus,
  CheckSquare,
  Mail,
  Bell,
  ShieldCheck,
  Settings,
  X,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/groups', label: 'Study Groups', icon: Users },
  { to: '/materials', label: 'Materials', icon: BookOpen },
  { to: '/discussions', label: 'Discussions', icon: MessageSquareText },
  { to: '/partners', label: 'Study Partners', icon: UserPlus },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/messages', label: 'Messages', icon: Mail },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

/**
 * Responsive navigation sidebar:
 * - Mobile (< md): slide-over drawer
 * - Tablet (md..lg): compact icon rail
 * - Desktop (lg+): full sidebar with labels
 */
export function Sidebar({ mobileOpen = false, onClose }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const renderNavLink = ({ to, label, icon: Icon }) => (
    <NavLink
      key={to}
      to={to}
      onClick={onClose}
      title={label}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors md:justify-center lg:justify-start ${
          isActive
            ? 'bg-primary text-on-primary shadow-sm'
            : 'text-text-muted hover:bg-surface-2 hover:text-text'
        }`
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className="truncate md:hidden lg:inline">{label}</span>
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-border bg-sidebar">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-border px-4 md:justify-center lg:justify-between">
        <Link
          to="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 font-bold text-text"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm">
            <Lock className="h-4.5 w-4.5" />
          </span>
          <span className="text-lg tracking-tight md:hidden lg:inline">
            LockIn
          </span>
        </Link>

        {mobileOpen && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-2 hover:text-text md:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Main navigation */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {NAV_ITEMS.map(renderNavLink)}

        {isAdmin && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted md:hidden lg:block">
              Administration
            </p>
            {renderNavLink({
              to: '/admin',
              label: 'Admin Panel',
              icon: ShieldCheck,
            })}
          </div>
        )}
      </nav>

      {/* Bottom settings link */}
      <div className="border-t border-border p-3">
        {renderNavLink({
          to: '/settings',
          label: 'Settings',
          icon: Settings,
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet static rail */}
      <aside className="hidden md:block md:w-20 lg:w-64 shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
