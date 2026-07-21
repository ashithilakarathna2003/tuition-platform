const express = require('express');
const {
  getDashboard,
  getMyClasses,
  createClass,
  uploadVideo,
  uploadMaterial,
  scheduleZoomMeeting,
  getClassStudents,
  getPaymentHistory
} = require('../controllers/lecturerController');
const { protect, authorize } = require('../middleware/auth');
const { uploadVideo: uploadVideoMiddleware, uploadMaterial: uploadMaterialMiddleware } = require('../middleware/upload');
const router = express.Router();

// All routes require authentication and lecturer role
router.use(protect);
router.use(authorize('lecturer'));

router.get('/dashboard', getDashboard);
router.get('/my-classes', getMyClasses);
router.post('/class', createClass);
router.post('/video', uploadVideoMiddleware.single('video'), uploadVideo);
router.post('/material', uploadMaterialMiddleware.single('file'), uploadMaterial);
router.post('/zoom-meeting', scheduleZoomMeeting);
router.get('/class/:id/students', getClassStudents);
router.get('/payments', getPaymentHistory);

module.exports = router;