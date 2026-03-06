const router = require('express').Router();
const Mark = require('../models/Mark');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    let marks;
    if (req.user.role === 'Student') {
      const student = await Student.findOne({ user: req.user.id });
      if (!student) return res.status(404).json({ msg: 'Student not found' });
      marks = await Mark.find({ student: student._id }).populate('student');
    } else if (req.user.role === 'Teacher') {
      marks = await Mark.find({}).populate('student');
    } else if (req.user.role === 'Parent') {
      const students = await Student.find({ parent: req.user.id });
      const studentIds = students.map(s => s._id);
      marks = await Mark.find({ student: { $in: studentIds } }).populate('student');
    }
    res.json(marks);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'Teacher') return res.status(403).json({ msg: 'Access denied' });
  const { student, subject, score, maxScore, date, examType } = req.body;
  try {
    const mark = new Mark({ student, subject, score, maxScore, date, examType });
    await mark.save();
    res.json(mark);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
