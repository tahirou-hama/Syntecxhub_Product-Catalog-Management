import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
  Menu,
} from 'lucide-react';

import useAuth from '../../hooks/useAuth';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setError('');

      await logout();
      navigate('/login', { replace: true });
    } catch {
      setError('Unable to log out. Please try again.');
      setLoggingOut(false);
    }
  };

  const displayName = user?.name || 'Administrator';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="relative flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      {/* Page heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Dashboard
          </h2>

          <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm">
            Welcome back, {displayName}
          </p>
        </div>
      </div>

      {/* Header actions */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <Bell size={20} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-50 sm:gap-3 sm:p-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 sm:h-10 sm:w-10">
              {initial}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {displayName}
              </p>

              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>

            <ChevronDown size={16} className="text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <div className="border-b border-slate-100 px-2 pb-3">
                <div className="flex items-center gap-2">
                  <UserRound size={17} className="text-slate-400" />

                  <span className="text-sm font-semibold text-slate-800">
                    {displayName}
                  </span>
                </div>

                <p className="mt-1 break-all pl-6 text-xs text-slate-500">
                  {user?.email}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={17} />

                {loggingOut ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="absolute right-4 top-full z-40 mt-2 max-w-[calc(100vw-2rem)] rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm sm:right-8"
        >
          {error}
        </div>
      )}
    </header>
  );
};

export default Header;