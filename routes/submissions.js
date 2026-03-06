const router = require('express').Router();
const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    let submissions;
    if (req.user.role === 'Student') {
      const student = await Student.findOne({ user: req.user.id });
      if (!student) return res.status(404).json({ msg: 'Student not found' });
      submissions = await Submission.find({ student: student._id }).populate('assignment student');
    } else if (req.user.role === 'Teacher') {
      submissions = await Submission.find({}).populate('assignment student');
    } else if (req.user.role === 'Parent') {
      const students = await Student.find({ parent: req.user.id });
      const studentIds = students.map(s => s._id);
      submissions = await Submission.find({ student: { $in: studentIds } }).populate('assignment student');
    }
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'Student') return res.status(403).json({ msg: 'Access denied' });
  const { assignment, content } = req.body;
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) return res.status(404).json({ msg: 'Student not found' });
    const assign = await Assignment.findById(assignment);
    if (!assign) return res.status(404).json({ msg: 'Assignment not found' });
    const submittedAt = new Date();
    const late = submittedAt > assign.dueDate;
    const submission = new Submission({ assignment, student: student._id, content, submittedAt, late });
    await submission.save();
    res.json(submission);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
