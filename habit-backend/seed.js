const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const DEFAULT_USER_ID = 'default-user';

async function seed() {
  console.log('🌱 Seeding database...');

  // 1. Ensure default user exists
  let user = await prisma.user.findUnique({ where: { id: DEFAULT_USER_ID } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        id: DEFAULT_USER_ID,
        username: 'User',
        email: 'user@habittracker.local',
        password: 'not-used',
      },
    });
    console.log('  ✅ Created default user');
  } else {
    console.log('  ✅ Default user already exists');
  }

  // 2. Clear existing data for a clean seed
  await prisma.completion.deleteMany({ where: { userId: DEFAULT_USER_ID } });
  await prisma.habit.deleteMany({ where: { userId: DEFAULT_USER_ID } });
  console.log('  🗑️  Cleared old data');

  // 3. Define sample habits
  const habits = [
    { name: 'Morning Meditation', description: '15 minutes of mindfulness meditation', frequency: 'daily', daysBack: 12 },
    { name: 'Drink 8 Glasses of Water', description: 'Stay hydrated throughout the day', frequency: 'daily', daysBack: 8 },
    { name: 'Read for 30 Minutes', description: 'Read a book before bed', frequency: 'daily', daysBack: 5 },
    { name: 'Exercise', description: '45 minutes of gym or running', frequency: 'daily', daysBack: 15 },
    { name: 'Journal Writing', description: 'Write about the day before sleeping', frequency: 'daily', daysBack: 3 },
    { name: 'Weekly Meal Prep', description: 'Prepare healthy meals for the week', frequency: 'weekly', daysBack: 28 },
    { name: 'Learn a New Skill', description: 'Spend time on an online course', frequency: 'weekly', daysBack: 21 },
    { name: 'No Social Media', description: 'Avoid social media for the whole day', frequency: 'daily', daysBack: 6 },
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const h of habits) {
    // Create the habit
    const habit = await prisma.habit.create({
      data: {
        name: h.name,
        description: h.description,
        frequency: h.frequency,
        userId: DEFAULT_USER_ID,
        isActive: true,
      },
    });

    // Generate completions going back `daysBack` days
    // We'll skip some days randomly to make streaks realistic
    const completions = [];
    let currentStreak = 0;
    let longestStreak = 0;
    let runningStreak = 0;
    let lastCompletedDate = null;

    if (h.frequency === 'daily') {
      // Generate day-by-day completions
      for (let i = h.daysBack; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        // Skip some random days in the earlier part to create broken streaks
        // but keep the recent days mostly completed for a nice current streak
        const recentDays = 5;
        let shouldComplete;
        if (i <= recentDays) {
          // Recent days: high chance of completion (90%)
          shouldComplete = Math.random() < 0.9;
        } else {
          // Older days: moderate chance (65%)
          shouldComplete = Math.random() < 0.65;
        }

        // Always complete today for a few habits to show "completed today"
        if (i === 0 && ['Morning Meditation', 'Drink 8 Glasses of Water', 'Exercise'].includes(h.name)) {
          shouldComplete = true;
        }

        if (shouldComplete) {
          completions.push({
            habitId: habit.id,
            userId: DEFAULT_USER_ID,
            completedAt: date,
            date: date,
          });
          lastCompletedDate = date;
        }
      }
    } else {
      // Weekly: one completion per week
      for (let w = Math.floor(h.daysBack / 7); w >= 0; w--) {
        const date = new Date(today);
        date.setDate(date.getDate() - w * 7);

        const shouldComplete = Math.random() < 0.8;
        if (shouldComplete || w === 0) {
          completions.push({
            habitId: habit.id,
            userId: DEFAULT_USER_ID,
            completedAt: date,
            date: date,
          });
          lastCompletedDate = date;
        }
      }
    }

    // Bulk create completions
    if (completions.length > 0) {
      await prisma.completion.createMany({ data: completions });
    }

    // Calculate streak from completions
    const sortedDates = completions.map(c => c.date.getTime()).sort((a, b) => b - a);

    if (h.frequency === 'daily') {
      currentStreak = 0;
      longestStreak = 0;
      runningStreak = 1;

      if (sortedDates.length > 0) {
        currentStreak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const diff = Math.round((sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24));
          if (diff === 1) {
            runningStreak++;
          } else {
            if (runningStreak > longestStreak) longestStreak = runningStreak;
            if (i <= currentStreak) currentStreak = runningStreak;
            runningStreak = 1;
          }
        }
        if (runningStreak > longestStreak) longestStreak = runningStreak;
        // Current streak is the streak from the most recent date
        currentStreak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const diff = Math.round((sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24));
          if (diff === 1) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
    } else {
      currentStreak = 1;
      longestStreak = 1;
      if (sortedDates.length > 1) {
        let streak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const diff = Math.round((sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24 * 7));
          if (diff === 1) {
            streak++;
          } else {
            if (streak > longestStreak) longestStreak = streak;
            streak = 1;
          }
        }
        if (streak > longestStreak) longestStreak = streak;
        // current streak
        currentStreak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const diff = Math.round((sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24 * 7));
          if (diff === 1) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
    }

    // Update habit with calculated stats
    await prisma.habit.update({
      where: { id: habit.id },
      data: {
        streak: sortedDates.length === 0 ? 0 : currentStreak,
        longestStreak: sortedDates.length === 0 ? 0 : longestStreak,
        completionCount: completions.length,
        lastCompletedDate: lastCompletedDate,
      },
    });

    console.log(`  📌 ${h.name} — ${completions.length} completions, streak: ${currentStreak}, best: ${longestStreak}`);
  }

  console.log('\n✅ Seeding complete! Restart the servers and refresh the dashboard.');
}

seed()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
