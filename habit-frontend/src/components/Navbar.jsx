import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const Navbar = ({ onMenuClick }) => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const getTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

  const toggleTheme = () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', next);
  };

  useEffect(() => {
    const onDocMouseDown = (e) => {
      if (!menuRef.current) return;
      if (menuRef.current.contains(e.target)) return;
      setIsMenuOpen(false);
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', onDocMouseDown);
    }
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
    };
  }, [isMenuOpen]);

  return (
    <div className="sticky top-0 z-10 bg-white/70 dark:bg-gray-950/70 backdrop-blur border-b border-gray-100 dark:border-gray-800">
      <div className="px-4 md:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="md:hidden h-10 w-10 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all flex items-center justify-center"
            aria-label="Open menu"
          >
            <span className="text-xl leading-none">☰</span>
          </button>

          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-600 to-primary-500" />
          <div>
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Dashboard</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Habit Tracker</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              className="h-9 w-9 rounded-full bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-sm font-semibold text-gray-700 dark:text-gray-200 border border-transparent hover:border-gray-200 dark:hover:border-gray-800 transition-all"
              aria-label="Settings menu"
            >
              ⚙
            </button>

            {isMenuOpen ? (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setIsMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all"
                >
                  {getTheme() === 'dark' ? 'Light theme' : 'Dark theme'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all border-t border-gray-100 dark:border-gray-800"
                >
                  Log out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
