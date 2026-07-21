const User = require('../models/User');
const Class = require('../models/Class');
const Video = require('../models/Video');
const Material = require('../models/Material');
const Payment = require('../models/Payment');
const ZoomMeeting = require('../models/ZoomMeeting');
const { sendEmail } = require('../config/nodemailer');
const emailTemplates = require('../utils/emailTemplates');
const { createZoomMeeting } = require('../utils/zoomAPI');

// @desc    Get lecturer dashboard
// @route   GET /api/lecturer/dashboard
const getDashboard = async (req, res) => {
  try {
    const lecturerId = req.user._id;

    // Get lecturer's classes
    const classes = await Class.find({ lecturer: lecturerId })
      .populate('videos')
      .populate('materials')
      .populate('enrolledStudents');

    const totalStudents = classes.reduce((acc, c) => acc + c.enrolledStudents.length, 0);
    const totalVideos = classes.reduce((acc, c) => acc + c.videos.length, 0);
    const totalMaterials = classes.reduce((acc, c) => acc + c.materials.length, 0);

    // Get upcoming meetings
    const upcomingMeetings = await ZoomMeeting.find({
      lecturer: lecturerId,
      startTime: { $gt: new Date() },
      status: 'scheduled'
    }).sort({ startTime: 1 }).limit(5);

    // Get recent payments
    const payments = await Payment.find({
      lecturer: lecturerId,
      isLecturerPayment: true
    }).sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      data: {
        totalClasses: classes.length,
        totalStudents,
        totalVideos,
        totalMaterials,
        upcomingMeetings,
        recentPayments: payments,
        totalEarnings: req.user.totalEarnings || 0,
        classes: classes.slice(0, 5)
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

// @desc    Get lecturer's classes
// @route   GET /api/lecturer/my-classes
const getMyClasses = async (req, res) => {
  try {
    const classes = await Class.find({ lecturer: req.user._id })
      .populate('enrolledStudents', 'name email')
      .sort({ createdAt: -1 });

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

// @desc    Create new class
// @route   POST /api/lecturer/class
const createClass = async (req, res) => {
  try {
    const { title, description, category, fee, startDate, endDate, maxStudents } = req.body;

    const classData = await Class.create({
      title,
      description,
      category,
      fee,
      lecturer: req.user._id,
      startDate: startDate || Date.now(),
      endDate,
      maxStudents: maxStudents || 50,
      isActive: true
    });

    res.status(201).json({
      success: true,
      data: classData
    });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Upload video
// @route   POST /api/lecturer/video
const uploadVideo = async (req, res) => {
  try {
    const { title, description, classId, order } = req.body;

    // Check if class belongs to lecturer
    const classObj = await Class.findOne({ 
      _id: classId, 
      lecturer: req.user._id 
    });

    if (!classObj) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to upload videos for this class'
      });
    }

    // req.file is set by multer
    const videoUrl = req.file.path;
    const thumbnail = req.file.thumbnail || '';

    const video = await Video.create({
      title,
      description: description || '',
      url: videoUrl,
      thumbnail,
      duration: req.file.duration || 0,
      class: classId,
      uploadedBy: req.user._id,
      order: order || 0,
      isPublished: true
    });

    // Add video to class
    classObj.videos.push(video._id);
    await classObj.save();

    // Notify enrolled students
    const students = await User.find({
      _id: { $in: classObj.enrolledStudents }
    });

    for (const student of students) {
      try {
        const email = emailTemplates.newVideoUploaded(
          student.name,
          classObj.title,
          title
        );
        await sendEmail(student.email, email.subject, email.html);
      } catch (emailError) {
        console.error(`Failed to send email to ${student.email}:`, emailError);
      }
    }

    res.status(201).json({
      success: true,
      data: video
    });
  } catch (error) {
    console.error('Upload video error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Upload material
// @route   POST /api/lecturer/material
const uploadMaterial = async (req, res) => {
  try {
    const { title, description, classId, fileType, order } = req.body;

    // Check if class belongs to lecturer
    const classObj = await Class.findOne({ 
      _id: classId, 
      lecturer: req.user._id 
    });

    if (!classObj) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to upload materials for this class'
      });
    }

    const material = await Material.create({
      title,
      description: description || '',
      fileUrl: req.file.path,
      fileType: fileType || 'other',
      fileSize: req.file.size || 0,
      class: classId,
      uploadedBy: req.user._id,
      order: order || 0,
      isPublished: true
    });

    // Add material to class
    classObj.materials.push(material._id);
    await classObj.save();

    res.status(201).json({
      success: true,
      data: material
    });
  } catch (error) {
    console.error('Upload material error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Schedule Zoom meeting
// @route   POST /api/lecturer/zoom-meeting
const scheduleZoomMeeting = async (req, res) => {
  try {
    const { classId, topic, description, startTime, duration } = req.body;

    // Check if class belongs to lecturer
    const classObj = await Class.findOne({ 
      _id: classId, 
      lecturer: req.user._id 
    });

    if (!classObj) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to schedule meetings for this class'
      });
    }

    // Create Zoom meeting
    const zoomData = await createZoomMeeting(topic, startTime, duration || 60);

    const meeting = await ZoomMeeting.create({
      class: classId,
      lecturer: req.user._id,
      topic,
      description: description || '',
      meetingId: zoomData.id,
      joinUrl: zoomData.join_url,
      startUrl: zoomData.start_url,
      password: zoomData.password,
      startTime: new Date(startTime),
      duration: duration || 60,
      status: 'scheduled'
    });

    // Add meeting to class
    classObj.zoomMeetings.push(meeting._id);
    await classObj.save();

    // Notify enrolled students
    const students = await User.find({
      _id: { $in: classObj.enrolledStudents }
    });

    for (const student of students) {
      try {
        const email = emailTemplates.zoomMeetingReminder(
          student.name,
          classObj.title,
          topic,
          startTime,
          zoomData.join_url
        );
        await sendEmail(student.email, email.subject, email.html);
      } catch (emailError) {
        console.error(`Failed to send email to ${student.email}:`, emailError);
      }
    }

    res.status(201).json({
      success: true,
      data: meeting
    });
  } catch (error) {
    console.error('Schedule Zoom meeting error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get class students
// @route   GET /api/lecturer/class/:id/students
const getClassStudents = async (req, res) => {
  try {
    const classId = req.params.id;

    const classObj = await Class.findOne({
      _id: classId,
      lecturer: req.user._id
    }).populate('enrolledStudents', 'name email phone address enrolledClasses');

    if (!classObj) {
      return res.status(404).json({
        success: false,
        message: 'Class not found or you are not authorized'
      });
    }

    res.json({
      success: true,
      data: classObj.enrolledStudents
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get payment history
// @route   GET /api/lecturer/payments
const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({
      lecturer: req.user._id,
      isLecturerPayment: true
    }).sort({ createdAt: -1 });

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

module.exports = {
  getDashboard,
  getMyClasses,
  createClass,
  uploadVideo,
  uploadMaterial,
  scheduleZoomMeeting,
  getClassStudents,
  getPaymentHistory
};