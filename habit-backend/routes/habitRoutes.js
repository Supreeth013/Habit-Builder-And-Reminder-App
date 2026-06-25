const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  createHabit,
  getHabits,
  getStats,
  deleteHabit,
  completeHabit,
  validateCreateHabit
} = require('../controllers/habitController');

// Apply auth middleware to all habit routes
router.use(authMiddleware);

// POST /api/habits/create
router.post('/create', validateCreateHabit, createHabit);

// GET /api/habits/stats
router.get('/stats', getStats);

// GET /api/habits
router.get('/', getHabits);

// DELETE /api/habits/delete/:id
router.delete('/delete/:id', deleteHabit);

// POST /api/habits/complete/:habitId
router.post('/complete/:habitId', completeHabit);

module.exports = router;
