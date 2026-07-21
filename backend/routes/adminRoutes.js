const express = require('express');
const {
  getDashboard,
  getStudents,
  getStudentById,
  updateStudentStatus,
  getLecturers,
  addLecturer,
  updateLecturer,
  deleteLecturer,
  getClasses,
  deleteClass,
  getPendingPayments,
  verifyPayment,
  processLecturerPayment,
  getAllPayments
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboard);

// Student management
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.put('/students/:id/status', updateStudentStatus);

// Lecturer management
router.get('/lecturers', getLecturers);
router.post('/lecturers', addLecturer);
router.put('/lecturers/:id', updateLecturer);
router.delete('/lecturers/:id', deleteLecturer);

// Class management
router.get('/classes', getClasses);
router.delete('/classes/:id', deleteClass);

// Payment management
router.get('/payments/pending', getPendingPayments);
router.put('/payments/:id/verify', verifyPayment);
router.post('/lecturers/payment', processLecturerPayment);
router.get('/payments', getAllPayments);

module.exports = router;