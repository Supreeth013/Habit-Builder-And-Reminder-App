const mongoose = require('mongoose');

const completionSchema = new mongoose.Schema({
  habit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now,
    required: true
  },
  date: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate completions for same habit on same day
completionSchema.index({ habit: 1, date: 1 }, { unique: true });

// Index for faster queries
completionSchema.index({ user: 1, date: -1 });
completionSchema.index({ habit: 1, date: -1 });

// Pre-save middleware to set date from completedAt (date only, no time)
completionSchema.pre('save', function(next) {
  if (this.isNew) {
    const date = new Date(this.completedAt);
    date.setHours(0, 0, 0, 0);
    this.date = date;
  }
  next();
});

module.exports = mongoose.model('Completion', completionSchema);
