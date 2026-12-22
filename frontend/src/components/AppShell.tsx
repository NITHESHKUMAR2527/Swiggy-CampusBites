import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserPlus, Store, Receipt, Gift, User,
  Sparkles, BarChart3, LogOut, Menu, X, ChevronRight
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/groups/create', label: 'Create Group', icon: Users },
  { to: '/groups/join', label: 'Join Group', icon: UserPlus },
  { to: '/restaurants', label: 'Restaurants', icon: Store },
  { to: '/ai', label: 'SmartBite AI', icon: Sparkles },
  { to: '/orders', label: 'My Orders', icon: Receipt },
  { to: '/rewards', label: 'Rewards', icon: Gift },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/admin', label: 'Admin Analytics', icon: BarChart3 },
];

export const AppShell: React.FC = () => {
  const { student, isDemoAuth, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderLinks = () => (
    <nav className="flex flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setDrawerOpen(false)}
          className={({ isActive }) =>
            `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              isActive
                ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200/70'
                : 'text-charcoal-600 hover:bg-surface-warm hover:text-charcoal-900'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-brand-600' : 'text-charcoal-400 group-hover:text-charcoal-700'}`} />
                {label}
              </span>
              {label === 'SmartBite AI' && (
                <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">AI</span>
              )}
              {isActive && label !== 'SmartBite AI' && <ChevronRight className="h-3.5 w-3.5 text-brand-500" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-surface-warm">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[#EAE6E0] bg-white lg:flex">
        <div className="border-b border-[#EAE6E0] px-5 py-4">
          <NavLink to="/">
            <Logo />
          </NavLink>
        </div>
        <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
        <div className="border-t border-[#EAE6E0] p-4">
          {student ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 rounded-xl bg-surface-warm p-2.5">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: student.avatarColor }}
                >
                  {student.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-charcoal-900">{student.name}</div>
                  <div className="truncate text-[11px] text-charcoal-400">{student.collegeName}</div>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-secondary w-full !py-2 text-xs">
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          ) : (
            <NavLink to="/auth" className="btn-primary w-full text-xs">
              Sign In / Demo Login
            </NavLink>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-charcoal-900/40 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EAE6E0] px-5 py-4">
              <Logo />
              <button onClick={() => setDrawerOpen(false)} aria-label="Close navigation menu" className="rounded-lg p-1.5 text-charcoal-500 hover:bg-surface-warm">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
            {student && (
              <div className="border-t border-[#EAE6E0] p-4">
                <button onClick={handleLogout} className="btn-secondary w-full text-xs">
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#EAE6E0] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-[#EAE6E0] p-2 text-charcoal-700 hover:bg-surface-warm lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="badge-demo">Hackathon Prototype</span>
              {isDemoAuth && student && (
                <span className="hidden rounded-full bg-surface-warm px-2.5 py-0.5 text-[11px] font-medium text-charcoal-500 xl:inline">
                  Demo Auth Active ({student.email})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {student ? (
              <>
                <NavLink to="/rewards" className="hidden items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200 sm:inline-flex">
                  <Gift className="h-3.5 w-3.5" /> {student.rewardPoints} pts
                </NavLink>
                <NavLink to="/groups/create" className="btn-primary !px-3.5 !py-2 text-xs">
                  <Users className="h-3.5 w-3.5" /> New Group
                </NavLink>
              </>
            ) : (
              <NavLink to="/auth" className="btn-primary !px-4 !py-2 text-xs">
                Login / Demo
              </NavLink>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
