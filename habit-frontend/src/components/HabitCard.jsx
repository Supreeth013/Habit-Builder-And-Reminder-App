import React, { useState } from 'react';
import { habitsAPI } from '../api/api';

const HabitCard = ({ habit, onHabitUpdate, onHabitDelete }) => {
  const [isCompleting, setIsCompleting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleComplete = async () => {
    try {
      setIsCompleting(true);
      const response = await habitsAPI.completeHabit(habit._id);
      onHabitUpdate(response.data.habit);
    } catch (error) {
      console.error('Error completing habit:', error);
      alert('Failed to complete habit. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      try {
        setIsDeleting(true);
        await habitsAPI.deleteHabit(habit._id);
        onHabitDelete(habit._id);
      } catch (error) {
        console.error('Error deleting habit:', error);
        alert('Failed to delete habit. Please try again.');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
  };

  const pill = (value) => (
    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-50 dark:bg-gray-950 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-gray-800">
      {value}
    </span>
  );

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">{habit.name}</h3>
              {pill((habit.frequency || 'daily').toUpperCase())}
            </div>
            {habit.description ? (
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{habit.description}</p>
            ) : null}
          </div>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-3 py-2 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-all"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 p-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">Streak</div>
            <div className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">{habit.streak ?? 0}</div>
          </div>
          <div className="rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 p-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">Completions</div>
            <div className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">{habit.completionCount ?? 0}</div>
          </div>
          <div className="rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 p-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">Last done</div>
            <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">{formatDate(habit.lastCompletedDate)}</div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5">
        <button
          onClick={handleComplete}
          disabled={isCompleting}
          className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-success-600 to-emerald-500 hover:opacity-95 shadow-sm transition-all"
        >
          {isCompleting ? 'Completing...' : 'Mark Complete'}
        </button>
      </div>
    </div>
  );
};

export default HabitCard;
