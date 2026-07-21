const express = require('express');
const {
  getDashboard,
  getMyClasses,
  getClassDetails,
  getClassVideos,
  getClassMaterials,
  getUpcomingMeetings,
  getPaymentHistory,
  updateVideoProgress
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// All routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

router.get('/dashboard', getDashboard);
router.get('/my-classes', getMyClasses);
router.get('/class/:id', getClassDetails);
router.get('/class/:id/videos', getClassVideos);
router.get('/class/:id/materials', getClassMaterials);
router.get('/upcoming-meetings', getUpcomingMeetings);
router.get('/payments', getPaymentHistory);
router.put('/video/:id/progress', updateVideoProgress);

module.exports = router;