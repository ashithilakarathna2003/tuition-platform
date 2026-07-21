const User = require('../models/User');
const Class = require('../models/Class');
const Video = require('../models/Video');
const Material = require('../models/Material');
const Payment = require('../models/Payment');
const ZoomMeeting = require('../models/ZoomMeeting');
const Enrollment = require('../models/Enrollment');

// @desc    Get student dashboard data
// @route   GET /api/student/dashboard
const getDashboard = async (req, res) => {
  try {
    const studentId = req.user._id;

    // Get enrolled classes
    const enrollments = await Enrollment.find({ 
      student: studentId,
      status: 'active'
    }).populate('class');

    const enrolledClasses = enrollments.map(e => e.class);

    // Get upcoming meetings
    const upcomingMeetings = await ZoomMeeting.find({
      class: { $in: enrolledClasses.map(c => c._id) },
      startTime: { $gt: new Date() },
      status: 'scheduled'
    })
    .populate('class', 'title')
    .sort({ startTime: 1 })
    .limit(5);

    // Get total materials count
    const materialsCount = await Material.countDocuments({
      class: { $in: enrolledClasses.map(c => c._id) }
    });

    // Get payment history
    const payments = await Payment.find({ 
      student: studentId 
    }).sort({ createdAt: -1 }).limit(5);

    // Get total videos watched
    const videosWatched = await Video.countDocuments({
      class: { $in: enrolledClasses.map(c => c._id) }
    });

    res.json({
      success: true,
      data: {
        enrolledClasses: enrolledClasses.length,
        upcomingMeetings,
        materialsCount,
        totalVideos: videosWatched,
        recentPayments: payments,
        enrolledClassesList: enrolledClasses.slice(0, 4)
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get student's enrolled classes
// @route   GET /api/student/my-classes
const getMyClasses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ 
      student: req.user._id,
      status: 'active'
    })
    .populate({
      path: 'class',
      populate: { path: 'lecturer', select: 'name email profilePic' }
    })
    .populate({
      path: 'class',
      populate: { path: 'videos', select: 'title duration createdAt' }
    })
    .sort({ enrolledAt: -1 });

    const classes = enrollments.map(e => ({
      ...e.class.toObject(),
      enrolledAt: e.enrolledAt,
      progress: e.progress,
      status: e.status
    }));

    res.json({
      success: true,
      data: classes
    });
  } catch (error) {
    console.error('Get my classes error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get class details with videos and materials
// @route   GET /api/student/class/:id
const getClassDetails = async (req, res) => {
  try {
    const classId = req.params.id;
    
    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      class: classId,
      status: 'active'
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this class'
      });
    }

    const classData = await Class.findById(classId)
      .populate('lecturer', 'name email profilePic qualification specialization')
      .populate('videos')
      .populate('materials')
      .populate('zoomMeetings');

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    res.json({
      success: true,
      data: {
        class: classData,
        progress: enrollment.progress,
        enrolledAt: enrollment.enrolledAt
      }
    });
  } catch (error) {
    console.error('Get class details error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get class videos
// @route   GET /api/student/class/:id/videos
const getClassVideos = async (req, res) => {
  try {
    const classId = req.params.id;
    
    // Check enrollment
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      class: classId,
      status: 'active'
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this class'
      });
    }

    const videos = await Video.find({ 
      class: classId,
      isPublished: true
    }).sort({ order: 1, createdAt: 1 });

    res.json({
      success: true,
      data: videos
    });
  } catch (error) {
    console.error('Get videos error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get class materials
// @route   GET /api/student/class/:id/materials
const getClassMaterials = async (req, res) => {
  try {
    const classId = req.params.id;
    
    // Check enrollment
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      class: classId,
      status: 'active'
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this class'
      });
    }

    const materials = await Material.find({ 
      class: classId,
      isPublished: true
    }).sort({ order: 1, createdAt: 1 });

    res.json({
      success: true,
      data: materials
    });
  } catch (error) {
    console.error('Get materials error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get upcoming zoom meetings
// @route   GET /api/student/upcoming-meetings
const getUpcomingMeetings = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ 
      student: req.user._id,
      status: 'active'
    });

    const classIds = enrollments.map(e => e.class);

    const meetings = await ZoomMeeting.find({
      class: { $in: classIds },
      startTime: { $gt: new Date() },
      status: 'scheduled'
    })
    .populate('class', 'title')
    .sort({ startTime: 1 });

    res.json({
      success: true,
      data: meetings
    });
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get payment history
// @route   GET /api/student/payments
const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ 
      student: req.user._id,
      isLecturerPayment: false
    })
    .populate('class', 'title fee')
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Update video progress
// @route   PUT /api/student/video/:id/progress
const updateVideoProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    const videoId = req.params.id;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Update enrollment progress
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      class: video.class,
      status: 'active'
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this class'
      });
    }

    // Calculate overall progress (simplified)
    const totalVideos = await Video.countDocuments({ 
      class: video.class,
      isPublished: true 
    });
    const watchedVideos = await Video.countDocuments({
      class: video.class,
      views: { $gt: 0 }
    });

    const overallProgress = Math.round((watchedVideos / totalVideos) * 100);
    enrollment.progress = overallProgress;
    await enrollment.save();

    // Update video views
    video.views += 1;
    await video.save();

    res.json({
      success: true,
      data: {
        progress: overallProgress,
        videoViews: video.views
      }
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

module.exports = {
  getDashboard,
  getMyClasses,
  getClassDetails,
  getClassVideos,
  getClassMaterials,
  getUpcomingMeetings,
  getPaymentHistory,
  updateVideoProgress
};