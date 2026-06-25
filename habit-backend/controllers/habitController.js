const { body, validationResult } = require('express-validator');
const prisma = require('../config/prisma');

const mapHabit = (habit) => {
  if (!habit) return habit;
  return { ...habit, _id: habit.id };
};

const mapCompletion = (completion) => {
  if (!completion) return completion;
  return { ...completion, _id: completion.id };
};

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// Get stats for the logged-in user
const getStats = async (req, res) => {
  try {
    const today = startOfToday();

    const [totalHabits, completedToday, longestStreakHabit] = await Promise.all([
      prisma.habit.count({
        where: { userId: req.user._id, isActive: true }
      }),
      prisma.completion.count({
        where: {
          userId: req.user._id,
          date: today,
          habit: { isActive: true }
        }
      }),
      prisma.habit.findFirst({
        where: { userId: req.user._id, isActive: true },
        orderBy: { longestStreak: 'desc' },
        select: { longestStreak: true }
      })
    ]);

    const longestStreak = longestStreakHabit?.longestStreak || 0;
    const completionRate = totalHabits === 0 ? 0 : Math.round((completedToday / totalHabits) * 100);

    res.json({
      totalHabits,
      completedToday,
      longestStreak,
      completionRate
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error while fetching stats' });
  }
};

// Create a new habit
const createHabit = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { name, description, frequency } = req.body;

    const habit = await prisma.habit.create({
      data: {
        name,
        description: description || null,
        frequency: frequency || 'daily',
        userId: req.user._id,
        isActive: true
      }
    });

    res.status(201).json({
      message: 'Habit created successfully',
      habit: mapHabit(habit)
    });
  } catch (error) {
    console.error('Create habit error:', error);
    res.status(500).json({ message: 'Server error while creating habit' });
  }
};

// Get all habits for the logged-in user
const getHabits = async (req, res) => {
  try {
    const habits = await prisma.habit.findMany({
      where: {
        userId: req.user._id,
        isActive: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      message: 'Habits retrieved successfully',
      habits: habits.map(mapHabit)
    });
  } catch (error) {
    console.error('Get habits error:', error);
    res.status(500).json({ message: 'Server error while fetching habits' });
  }
};

// Delete a habit
const deleteHabit = async (req, res) => {
  try {
    const habitId = req.params.id;

    const result = await prisma.habit.updateMany({
      where: {
        id: habitId,
        userId: req.user._id,
        isActive: true
      },
      data: { isActive: false }
    });

    if (result.count === 0) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    await prisma.completion.deleteMany({
      where: {
        habitId,
        userId: req.user._id
      }
    });

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    console.error('Delete habit error:', error);
    res.status(500).json({ message: 'Server error while deleting habit' });
  }
};

// Mark habit as completed
const completeHabit = async (req, res) => {
  try {
    const { habitId } = req.params;
    const { completedAt } = req.body; // Optional: custom completion date

    // Find habit
    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId: req.user._id,
        isActive: true
      }
    });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Set completion date (default to now)
    const completionDate = completedAt ? new Date(completedAt) : new Date();
    const dateOnly = new Date(completionDate);
    dateOnly.setHours(0, 0, 0, 0);

    // Check if already completed for this date
    const existingCompletion = await prisma.completion.findFirst({
      where: {
        habitId,
        userId: req.user._id,
        date: dateOnly
      },
      select: { id: true }
    });

    if (existingCompletion) {
      return res.status(400).json({ message: 'Habit already marked as completed for this date' });
    }

    // Create completion record
    const completion = await prisma.completion.create({
      data: {
        habitId,
        userId: req.user._id,
        completedAt: completionDate,
        date: dateOnly
      }
    });

    // Update habit completion metadata
    await prisma.habit.update({
      where: { id: habitId },
      data: {
        completionCount: { increment: 1 },
        lastCompletedDate: completionDate
      }
    });

    // Calculate and update streak
    await updateHabitStreak(habitId);

    // Get updated habit
    const updatedHabit = await prisma.habit.findUnique({
      where: { id: habitId }
    });

    res.status(201).json({
      message: 'Habit marked as completed',
      completion: mapCompletion(completion),
      habit: mapHabit(updatedHabit)
    });
  } catch (error) {
    console.error('Complete habit error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Habit already marked as completed for this date' });
    }
    res.status(500).json({ message: 'Server error while completing habit' });
  }
};

// Update habit streak
const updateHabitStreak = async (habitId) => {
  try {
    const habit = await prisma.habit.findUnique({
      where: { id: habitId }
    });
    if (!habit) return;

    // Get all completions for this habit, sorted by date
    const completions = await prisma.completion.findMany({
      where: { habitId },
      orderBy: { date: 'desc' },
      select: { date: true }
    });

    if (completions.length === 0) {
      await prisma.habit.update({
        where: { id: habitId },
        data: { streak: 0 }
      });
      return;
    }

    let currentStreak = 1;
    let longestStreak = habit.longestStreak || 0;

    // Calculate streak based on frequency
    if (habit.frequency === 'daily') {
      for (let i = 1; i < completions.length; i++) {
        const currentDate = new Date(completions[i - 1].date);
        const previousDate = new Date(completions[i].date);
        const dayDiff = Math.floor((currentDate - previousDate) / (1000 * 60 * 60 * 24));

        if (dayDiff === 1) {
          currentStreak++;
        } else if (dayDiff > 1) {
          break; // Streak broken
        }
      }
    } else if (habit.frequency === 'weekly') {
      for (let i = 1; i < completions.length; i++) {
        const currentDate = new Date(completions[i - 1].date);
        const previousDate = new Date(completions[i].date);
        const weekDiff = Math.floor((currentDate - previousDate) / (1000 * 60 * 60 * 24 * 7));

        if (weekDiff === 1) {
          currentStreak++;
        } else if (weekDiff > 1) {
          break; // Streak broken
        }
      }
    }

    // Update habit streak
    await prisma.habit.update({
      where: { id: habitId },
      data: {
        streak: currentStreak,
        longestStreak: currentStreak > longestStreak ? currentStreak : longestStreak
      }
    });
  } catch (error) {
    console.error('Update streak error:', error);
  }
};

// Validation rules
const validateCreateHabit = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Habit name must be between 1 and 100 characters'),
  body('frequency')
    .optional()
    .isIn(['daily', 'weekly'])
    .withMessage('Frequency must be either daily or weekly'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

module.exports = {
  createHabit,
  getHabits,
  getStats,
  deleteHabit,
  completeHabit,
  validateCreateHabit
};
