const User = require('../models/User');
const Class = require('../models/Class');
const Payment = require('../models/Payment');
const Video = require('../models/Video');
const Material = require('../models/Material');
const Enrollment = require('../models/Enrollment');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../config/nodemailer');
const emailTemplates = require('../utils/emailTemplates');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalLecturers = await User.countDocuments({ role: 'lecturer' });
    const totalClasses = await Class.countDocuments({ isActive: true });
    const totalVideos = await Video.countDocuments();
    const totalMaterials = await Material.countDocuments();
    
    const pendingPayments = await Payment.countDocuments({ 
      paymentStatus: 'pending',
      isLecturerPayment: false
    });

    const totalRevenue = await Payment.aggregate([
      { 
        $match: { 
          paymentStatus: 'verified',
          isLecturerPayment: false 
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const monthlyStats = await Payment.aggregate([
      {
        $match: {
          paymentStatus: 'verified',
          isLecturerPayment: false
        }
      },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    // Recent enrollments
    const recentEnrollments = await Enrollment.find()
      .populate('student', 'name email')
      .populate('class', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        totalStudents,
        totalLecturers,
        totalClasses,
        totalVideos,
        totalMaterials,
        pendingPayments,
        totalRevenue: totalRevenue[0]?.total || 0,
        monthlyStats,
        recentEnrollments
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

// @desc    Get all students
// @route   GET /api/admin/students
const getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (page - 1) * limit;

    const query = { role: 'student' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await User.find(query)
      .select('-password')
      .populate('enrolledClasses')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get student by ID
// @route   GET /api/admin/students/:id
const getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: 'student'
    })
    .select('-password')
    .populate('enrolledClasses')
    .populate('paymentHistory');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Update student status
// @route   PUT /api/admin/students/:id/status
const updateStudentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const student = await User.findById(req.params.id);

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    student.status = status;
    await student.save();

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Update student status error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get all lecturers
// @route   GET /api/admin/lecturers
const getLecturers = async (req, res) => {
  try {
    const lecturers = await User.find({ role: 'lecturer' })
      .select('-password')
      .populate('classes');

    res.json({
      success: true,
      data: lecturers
    });
  } catch (error) {
    console.error('Get lecturers error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Add lecturer
// @route   POST /api/admin/lecturers
const addLecturer = async (req, res) => {
  try {
    const { name, email, password, qualification, specialization, paymentRate } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const lecturer = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'lecturer',
      qualification: qualification || '',
      specialization: specialization || '',
      paymentRate: paymentRate || 0,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      data: lecturer
    });
  } catch (error) {
    console.error('Add lecturer error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Update lecturer
// @route   PUT /api/admin/lecturers/:id
const updateLecturer = async (req, res) => {
  try {
    const { name, qualification, specialization, paymentRate, status } = req.body;
    
    const lecturer = await User.findById(req.params.id);

    if (!lecturer || lecturer.role !== 'lecturer') {
      return res.status(404).json({
        success: false,
        message: 'Lecturer not found'
      });
    }

    lecturer.name = name || lecturer.name;
    lecturer.qualification = qualification || lecturer.qualification;
    lecturer.specialization = specialization || lecturer.specialization;
    lecturer.paymentRate = paymentRate || lecturer.paymentRate;
    lecturer.status = status || lecturer.status;

    await lecturer.save();

    res.json({
      success: true,
      data: lecturer
    });
  } catch (error) {
    console.error('Update lecturer error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Delete lecturer
// @route   DELETE /api/admin/lecturers/:id
const deleteLecturer = async (req, res) => {
  try {
    const lecturer = await User.findById(req.params.id);

    if (!lecturer || lecturer.role !== 'lecturer') {
      return res.status(404).json({
        success: false,
        message: 'Lecturer not found'
      });
    }

    // Check if lecturer has classes
    const hasClasses = await Class.findOne({ lecturer: req.params.id });
    if (hasClasses) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete lecturer with existing classes. Remove classes first.'
      });
    }

    await lecturer.deleteOne();

    res.json({
      success: true,
      message: 'Lecturer deleted successfully'
    });
  } catch (error) {
    console.error('Delete lecturer error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get all classes
// @route   GET /api/admin/classes
const getClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('lecturer', 'name email')
      .populate('enrolledStudents', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: classes
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get pending payments
// @route   GET /api/admin/payments/pending
const getPendingPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ 
      paymentStatus: 'pending',
      isLecturerPayment: false 
    })
    .populate('student', 'name email phone')
    .populate('class', 'title fee lecturer')
    .populate({
      path: 'class',
      populate: { path: 'lecturer', select: 'name' }
    })
    .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    console.error('Get pending payments error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Verify payment
// @route   PUT /api/admin/payments/:id/verify
const verifyPayment = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.isLecturerPayment) {
      return res.status(400).json({
        success: false,
        message: 'Cannot verify lecturer payment'
      });
    }

    payment.paymentStatus = status;
    payment.verifiedBy = req.user._id;
    payment.verifiedAt = new Date();

    if (status === 'rejected') {
      payment.rejectionReason = rejectionReason || 'Payment rejected';
    }

    await payment.save();

    // If verified, create enrollment
    if (status === 'verified') {
      const enrollment = await Enrollment.create({
        student: payment.student,
        class: payment.class,
        payment: payment._id,
        status: 'active'
      });

      // Update class enrolled students
      await Class.findByIdAndUpdate(payment.class, {
        $addToSet: { enrolledStudents: payment.student }
      });

      // Update student enrolled classes
      await User.findByIdAndUpdate(payment.student, {
        $addToSet: { enrolledClasses: payment.class },
        $push: { paymentHistory: payment._id }
      });

      // Send verification email
      const student = await User.findById(payment.student);
      const classData = await Class.findById(payment.class);
      
      if (student && classData) {
        try {
          const email = emailTemplates.paymentVerified(
            student.name,
            classData.title,
            payment.amount
          );
          await sendEmail(student.email, email.subject, email.html);
        } catch (emailError) {
          console.error('Payment verification email failed:', emailError);
        }
      }
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Process lecturer monthly payment
// @route   POST /api/admin/lecturers/payment
const processLecturerPayment = async (req, res) => {
  try {
    const { lecturerId, month, year, amount, note } = req.body;

    if (!lecturerId || !month || !year || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Please provide lecturerId, month, year, and amount'
      });
    }

    const lecturer = await User.findById(lecturerId);
    if (!lecturer || lecturer.role !== 'lecturer') {
      return res.status(404).json({
        success: false,
        message: 'Lecturer not found'
      });
    }

    // Create payment record
    const payment = await Payment.create({
      lecturer: lecturerId,
      amount,
      month,
      year,
      isLecturerPayment: true,
      paymentStatus: 'verified',
      verifiedBy: req.user._id,
      verifiedAt: new Date(),
      notes: note || `Monthly payment for ${month} ${year}`,
      transactionId: `LECT-${Date.now()}`
    });

    // Update lecturer earnings
    lecturer.totalEarnings = (lecturer.totalEarnings || 0) + amount;
    await lecturer.save();

    // Send email notification
    try {
      const email = emailTemplates.lecturerPaymentProcessed(
        lecturer.name,
        amount,
        `${month} ${year}`
      );
      await sendEmail(lecturer.email, email.subject, email.html);
    } catch (emailError) {
      console.error('Lecturer payment email failed:', emailError);
    }

    res.status(201).json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Process lecturer payment error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get all payments
// @route   GET /api/admin/payments
const getAllPayments = async (req, res) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) query.paymentStatus = status;
    if (type === 'lecturer') query.isLecturerPayment = true;
    if (type === 'student') query.isLecturerPayment = false;

    const payments = await Payment.find(query)
      .populate('student', 'name email')
      .populate('class', 'title')
      .populate('lecturer', 'name email')
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments(query);

    res.json({
      success: true,
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all payments error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Delete class
// @route   DELETE /api/admin/classes/:id
const deleteClass = async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id);
    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Delete related videos and materials
    await Video.deleteMany({ class: req.params.id });
    await Material.deleteMany({ class: req.params.id });
    await ZoomMeeting.deleteMany({ class: req.params.id });
    await Enrollment.deleteMany({ class: req.params.id });

    await classData.deleteOne();

    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

module.exports = {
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
};