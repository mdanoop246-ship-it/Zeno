const router = require('express').Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    let attendance;
    if (req.user.role === 'Student') {
      const student = await Student.findOne({ user: req.user.id });
      if (!student) return res.status(404).json({ msg: 'Student not found' });
      attendance = await Attendance.find({ student: student._id }).populate('student');
    } else if (req.user.role === 'Teacher') {
      attendance = await Attendance.find({}).populate('student');
    } else if (req.user.role === 'Parent') {
      const students = await Student.find({ parent: req.user.id });
      const studentIds = students.map(s => s._id);
      attendance = await Attendance.find({ student: { $in: studentIds } }).populate('student');
    }
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'Teacher') return res.status(403).json({ msg: 'Access denied' });
  const { student, date, present } = req.body;
  try {
    const attendance = new Attendance({ student, date, present });
    await attendance.save();
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
