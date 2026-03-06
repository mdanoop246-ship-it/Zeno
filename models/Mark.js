const mongoose = require('mongoose');

const MarkSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: String, required: true },
  score: { type: Number, required: true },
  maxScore: { type: Number, default: 100 },
  date: { type: Date, default: Date.now },
  examType: { type: String, enum: ['Quiz', 'Test', 'Exam'] },
}, { timestamps: true });

module.exports = mongoose.model('Mark', MarkSchema);
