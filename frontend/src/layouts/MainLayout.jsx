import React, { useState, useEffect, useMemo } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Plus, Users, BookOpen, CheckSquare, MessageSquarePlus } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';

const ROUTE_TITLES = [
  { pattern: /^\/dashboard$/, title: 'Dashboard' },
  { pattern: /^\/groups\/create$/, title: 'Create Study Group' },
  { pattern: /^\/groups\/[^/]+\/edit$/, title: 'Edit Group' },
  { pattern: /^\/groups\/[^/]+$/, title: 'Group Details' },
  { pattern: /^\/groups$/, title: 'Study Groups' },
  { pattern: /^\/materials\/upload$/, title: 'Upload Material' },
  { pattern: /^\/materials\/[^/]+$/, title: 'Material Details' },
  { pattern: /^\/materials$/, title: 'Study Materials' },
  { pattern: /^\/discussions\/create$/, title: 'New Discussion' },
  { pattern: /^\/discussions\/[^/]+\/edit$/, title: 'Edit Discussion' },
  { pattern: /^\/discussions\/[^/]+$/, title: 'Discussion' },
  { pattern: /^\/discussions$/, title: 'Discussions' },
  { pattern: /^\/partners\/requests$/, title: 'Partner Requests' },
  { pattern: /^\/partners$/, title: 'Study Partners' },
  { pattern: /^\/users\/[^/]+$/, title: 'Student Profile' },
  { pattern: /^\/tasks\/calendar$/, title: 'Task Calendar' },
  { pattern: /^\/tasks$/, title: 'Tasks' },
  { pattern: /^\/messages/, title: 'Messages' },
  { pattern: /^\/notifications$/, title: 'Notifications' },
  { pattern: /^\/profile-setup$/, title: 'Profile Setup' },
  { pattern: /^\/profile$/, title: 'My Profile' },
  { pattern: /^\/settings$/, title: 'Settings' },
  { pattern: /^\/admin\/users$/, title: 'Manage Users' },
  { pattern: /^\/admin\/groups$/, title: 'Manage Groups' },
  { pattern: /^\/admin\/content$/, title: 'Content Moderation' },
  { pattern: /^\/admin\/reports$/, title: 'Reports' },
  { pattern: /^\/admin$/, title: 'Admin Dashboard' },
];

function resolvePageTitle(pathname) {
  const matched = ROUTE_TITLES.find((entry) => entry.pattern.test(pathname));
  return matched ? matched.title : 'LockIn';
}

/**
 * 3-column authenticated shell:
 * - Left: Responsive Sidebar (drawer on mobile, icon rail on tablet, full on desktop)
 * - Center: Sticky Navbar + Main content Outlet
 * - Right: Contextual quick-panel rail on xl screens (customizable via Outlet context)
 */
export function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rightPanel, setRightPanel] = useState(null);
  const location = useLocation();
  const { user } = useAuth();
  const { isConnected, onlineUsers } = useSocket();

  const pageTitle = useMemo(
    () => resolvePageTitle(location.pathname),
    [location.pathname]
  );

  useEffect(() => {
    document.title = `${pageTitle} · LockIn`;
  }, [pageTitle]);

  // Reset custom right panel when navigating between top-level sections
  useEffect(() => {
    setRightPanel(null);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const onlineCount =
    onlineUsers instanceof Set
      ? onlineUsers.size
      : Array.isArray(onlineUsers)
      ? onlineUsers.length
      : 0;

  return (
    <div className="flex min-h-screen bg-bg text-text">
      {/* Left Column: Sidebar */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Center + Right Columns */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          pageTitle={pageTitle}
          onMenuClick={() => setMobileMenuOpen(true)}
        />

        <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6">
          {/* Center Column: Primary Route Content */}
          <main className="min-w-0 flex-1">
            <Outlet context={{ setRightPanel }} />
          </main>

          {/* Right Column: Contextual Rail on XL screens */}
          <aside className="hidden xl:block w-76 shrink-0">
            <div className="sticky top-22 space-y-4">
              {rightPanel || (
                <>
                  <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-text">
                        Quick Actions
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          isConnected ? 'text-success' : 'text-text-muted'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isConnected ? 'bg-success' : 'bg-text-muted/50'
                          }`}
                        />
                        {isConnected ? `${onlineCount} online` : 'Offline'}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2">
                      <Link
                        to="/groups/create"
                        className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-xs font-medium text-text transition-colors hover:border-primary/40 hover:bg-surface-2"
                      >
                        <Users className="h-4 w-4 text-primary" />
                        <span>Create Study Group</span>
                      </Link>
                      <Link
                        to="/materials/upload"
                        className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-xs font-medium text-text transition-colors hover:border-primary/40 hover:bg-surface-2"
                      >
                        <BookOpen className="h-4 w-4 text-primary" />
                        <span>Upload Study Material</span>
                      </Link>
                      <Link
                        to="/discussions/create"
                        className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-xs font-medium text-text transition-colors hover:border-primary/40 hover:bg-surface-2"
                      >
                        <MessageSquarePlus className="h-4 w-4 text-primary" />
                        <span>Start a Discussion</span>
                      </Link>
                      <Link
                        to="/tasks"
                        className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-xs font-medium text-text transition-colors hover:border-primary/40 hover:bg-surface-2"
                      >
                        <CheckSquare className="h-4 w-4 text-primary" />
                        <span>Manage Tasks</span>
                      </Link>
                    </div>
                  </div>

                  {user?.subjects?.length > 0 && (
                    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-text">
                          Your Subjects
                        </h2>
                        <Link
                          to="/profile"
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Edit
                        </Link>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {user.subjects.slice(0, 8).map((subject) => (
                          <span
                            key={subject}
                            className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-text-muted"
                          >
                            #{subject}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default MainLayout;
