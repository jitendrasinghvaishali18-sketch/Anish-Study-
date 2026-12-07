import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AppView } from '../types/study';

interface NavbarProps {
  currentView: AppView;
  siteName: string;
  onNavigate: (view: AppView) => void;
}

export function Navbar({ currentView, siteName, onNavigate }: NavbarProps) {
  const { user, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
      active
        ? 'text-slate-950 border-b-2 border-amber-600'
        : 'text-slate-600 hover:text-slate-950'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-xl font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
        >
          {siteName || 'Anish Study'}
        </button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={navLinkClass(currentView === 'home')}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('courses')}
            className={navLinkClass(currentView === 'courses' || currentView === 'course-detail')}
          >
            Courses
          </button>
          <button
            type="button"
            onClick={() => handleNav('iti-trades')}
            className={navLinkClass(currentView === 'iti-trades')}
          >
            ITI Trades
          </button>
          <button
            type="button"
            onClick={() => handleNav('quizzes')}
            className={navLinkClass(currentView === 'quizzes')}
          >
            Quizzes
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => handleNav(isAdmin ? 'admin-panel' : 'student-dashboard')}
              className={navLinkClass(
                currentView === 'student-dashboard' || currentView === 'admin-panel',
              )}
            >
              {isAdmin ? 'Admin Panel' : 'Dashboard'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('student-signup')}
              className={navLinkClass(currentView === 'student-signup')}
            >
              Sign Up
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => {
                void logout().then(() => handleNav('home'));
              }}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-amber-600"
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('student-login')}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-amber-600"
            >
              Student Login
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('courses')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Courses (Class 9 to UPSC)
          </button>
          <button
            type="button"
            onClick={() => handleNav('iti-trades')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            ITI All Trades
          </button>
          <button
            type="button"
            onClick={() => handleNav('quizzes')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Practice Quizzes
          </button>
          {user ? (
            <>
              <button
                type="button"
                onClick={() => handleNav(isAdmin ? 'admin-panel' : 'student-dashboard')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-900 bg-slate-100"
              >
                {isAdmin ? 'Admin Panel' : 'Student Dashboard'}
              </button>
              <button
                type="button"
                onClick={() => {
                  void logout().then(() => handleNav('home'));
                }}
                className="block w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleNav('student-login')}
                className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900"
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('student-signup')}
                className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-800 border border-slate-300"
              >
                Create Student Account
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
