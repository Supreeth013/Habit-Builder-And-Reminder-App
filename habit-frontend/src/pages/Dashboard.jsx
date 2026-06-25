import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import HabitCard from '../components/HabitCard';
import { habitsAPI } from '../api/api';

const Dashboard = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [stats, setStats] = useState({
    totalHabits: 0,
    completedToday: 0,
    longestStreak: 0,
    completionRate: 0,
  });
  const [formData, setFormData] = useState({
    name: '',
    frequency: 'daily'
  });
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchHabits(), fetchStats()]).finally(() => setLoading(false));
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await habitsAPI.getHabits();
      setHabits(response.data.habits);
    } catch (error) {
      console.error('Error fetching habits:', error);
      setError('Failed to fetch habits. Please try again.');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await habitsAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCreateHabit = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    setError('');

    try {
      const response = await habitsAPI.createHabit({
        name: formData.name,
        frequency: formData.frequency,
      });
      setHabits([response.data.habit, ...habits]);
      setFormData({ name: '', frequency: 'daily' });
      setIsAddModalOpen(false);
      fetchStats();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create habit. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleHabitUpdate = (updatedHabit) => {
    setHabits(habits.map(habit => 
      habit._id === updatedHabit._id ? updatedHabit : habit
    ));
    fetchStats();
  };

  const handleHabitDelete = (habitId) => {
    setHabits(habits.filter(habit => habit._id !== habitId));
    fetchStats();
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSectionChange = (key) => {
    setActiveSection(key);
    setIsMobileSidebarOpen(false);
  };

  const StatCard = ({ title, value, subtitle }) => {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 hover:shadow-md transition-all">
        <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{title}</div>
        <div className="mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">{value}</div>
        {subtitle ? <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">{subtitle}</div> : null}
      </div>
    );
  };

  const sectionMeta = {
    dashboard: {
      title: 'Overview',
      subtitle: 'A clean view of your habits and progress.',
      showAddButton: true,
    },
    habits: {
      title: 'My Habits',
      subtitle: 'Manage your habits and build consistency.',
      showAddButton: true,
    },
    stats: {
      title: 'Statistics',
      subtitle: 'Track your progress at a glance.',
      showAddButton: false,
    },
  };

  const currentSection = sectionMeta[activeSection] || sectionMeta.dashboard;

  const DashboardSection = () => (
    <>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total habits" value={stats.totalHabits} />
        <StatCard title="Completed today" value={stats.completedToday} />
        <StatCard title="Longest streak" value={stats.longestStreak} subtitle="Best ever" />
        <StatCard title="Completion rate" value={`${stats.completionRate}%`} subtitle="Today" />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold text-gray-900">My Habits</div>
          <div className="text-sm text-gray-500">{habits.length} active</div>
        </div>

        <div className="mt-4">
          {habits.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {habits.map((habit) => (
                <HabitCard
                  key={habit._id}
                  habit={habit}
                  onHabitUpdate={handleHabitUpdate}
                  onHabitDelete={handleHabitDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );

  const HabitsSection = () => (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">{habits.length} active</div>
      </div>

      <div className="mt-4">
        {habits.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {habits.map((habit) => (
              <HabitCard
                key={habit._id}
                habit={habit}
                onHabitUpdate={handleHabitUpdate}
                onHabitDelete={handleHabitDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const StatsSection = () => (
    <div className="mt-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total habits" value={stats.totalHabits} />
        <StatCard title="Completed today" value={stats.completedToday} />
        <StatCard title="Longest streak" value={stats.longestStreak} subtitle="Best ever" />
        <StatCard title="Completion rate" value={`${stats.completionRate}%`} subtitle="Today" />
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="text-sm font-semibold text-gray-900">Insights</div>
        <div className="mt-2 text-sm text-gray-600">
          Your completion rate is based on habits marked completed today.
        </div>
      </div>
    </div>
  );

  const MainSection = () => {
    if (activeSection === 'habits') return <HabitsSection />;
    if (activeSection === 'stats') return <StatsSection />;
    return <DashboardSection />;
  };

  const EmptyState = () => (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-10 text-center">
      <div className="mx-auto w-40 h-32 rounded-2xl bg-gradient-to-br from-primary-50 to-white dark:from-gray-900 dark:to-gray-950 border border-primary-100 dark:border-gray-800 flex items-center justify-center">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="#2563eb" strokeWidth="1.6" />
          <path d="M8 8h8" stroke="#2563eb" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 12h6" stroke="#2563eb" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 16h7" stroke="#2563eb" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-6 text-lg font-semibold text-gray-900 dark:text-gray-100">No habits yet</div>
      <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">Create your first habit and start building streaks.</div>
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="mt-6 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:opacity-95 shadow-sm transition-all"
      >
        Add New Habit
      </button>
    </div>
  );

  const AddHabitModal = () => {
    if (!isAddModalOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/40" onClick={() => setIsAddModalOpen(false)} />
        <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Add new habit</div>
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">Keep it simple. You can refine later.</div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="h-10 w-10 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleCreateHabit}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Habit name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="input mt-2"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Drink water"
                />
              </div>

              <div>
                <label htmlFor="frequency" className="block text-sm font-medium text-gray-700">
                  Frequency
                </label>
                <select
                  id="frequency"
                  name="frequency"
                  className="input mt-2"
                  value={formData.frequency}
                  onChange={handleInputChange}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:opacity-95 shadow-sm transition-all disabled:opacity-60"
                >
                  {isCreating ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar onMenuClick={() => setIsMobileSidebarOpen(true)} />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600 dark:text-gray-300">Loading your dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="flex">
        <Sidebar
          active={activeSection}
          onChange={handleSectionChange}
          className="hidden"
        />

        {isMobileSidebarOpen ? (
          <div className="fixed inset-0 z-40 md:hidden">
            <div
              className="absolute inset-0 bg-black/30"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
            <div className="absolute left-0 top-0 h-full shadow-xl">
              <Sidebar
                active={activeSection}
                onChange={handleSectionChange}
                className="flex flex-col"
              />
            </div>
          </div>
        ) : null}

        <main className="flex-1 min-w-0">
          <Navbar onMenuClick={() => setIsMobileSidebarOpen(true)} />

          <div className="px-4 md:px-8 py-8 max-w-7xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{currentSection.title}</div>
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{currentSection.subtitle}</div>
              </div>

              {currentSection.showAddButton ? (
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:opacity-95 shadow-sm transition-all"
                >
                  Add New Habit
                </button>
              ) : null}
            </div>

            {error && (
              <div className="mt-6 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-200 px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <MainSection />
          </div>

          <AddHabitModal />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
