import React from 'react';

const Sidebar = ({ active, onChange, className = 'hidden' }) => {
  const items = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'habits', label: 'My Habits' },
    { key: 'stats', label: 'Statistics' },
  ];

  return (
    <aside className={`${className} md:flex md:flex-col w-64 bg-white dark:bg-gray-950 border-r border-gray-100 dark:border-gray-800 min-h-screen`}>
      <div className="px-6 py-6">
        <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Habit Builder</div>
        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">Minimal dashboard</div>
      </div>

      <nav className="px-3 space-y-1 flex-1">
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={
                `w-full text-left px-4 py-3 rounded-xl transition-all ` +
                (isActive
                  ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-sm'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900')
              }
            >
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
