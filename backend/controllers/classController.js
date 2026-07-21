const Class = require('../models/Class');

// @desc    Get all classes (public)
// @route   GET /api/classes
const getAllClasses = async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = '-createdAt' } = req.query;
    const skip = (page - 1) * limit;

    const classes = await Class.find({ isActive: true })
      .populate('lecturer', 'name email profilePic qualification specialization')
      .populate('enrolledStudents', 'name')
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sort);

    const total = await Class.countDocuments({ isActive: true });

    res.json({
      success: true,
      data: classes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all classes error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get class by ID
// @route   GET /api/classes/:id
const getClassById = async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate('lecturer', 'name email profilePic qualification specialization')
      .populate('videos', 'title description duration views createdAt')
      .populate('materials', 'title fileType fileSize downloads createdAt')
      .populate('zoomMeetings', 'topic startTime duration joinUrl')
      .populate('reviews.student', 'name');

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if user is enrolled (if authenticated)
    let isEnrolled = false;
    if (req.user) {
      isEnrolled = classData.enrolledStudents.some(
        student => student._id.toString() === req.user._id.toString()
      );
    }

    res.json({
      success: true,
      data: {
        ...classData.toObject(),
        isEnrolled
      }
    });
  } catch (error) {
    console.error('Get class error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Get classes by category
// @route   GET /api/classes/category/:category
const getClassesByCategory = async (req, res) => {
  try {
    const classes = await Class.find({
      category: req.params.category,
      isActive: true
    })
    .populate('lecturer', 'name')
    .populate('enrolledStudents', 'name');

    res.json({
      success: true,
      data: classes
    });
  } catch (error) {
    console.error('Get classes by category error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// @desc    Search classes
// @route   GET /api/classes/search?q=keyword
const searchClasses = async (req, res) => {
  try {
    const { q = '' } = req.query;

    if (!q.trim()) {
      return res.json({
        success: true,
        data: []
      });
    }

    const classes = await Class.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ],
      isActive: true
    })
    .populate('lecturer', 'name')
    .limit(20);

    res.json({
      success: true,
      data: classes
    });
  } catch (error) {
    console.error('Search classes error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

module.exports = {
  getAllClasses,
  getClassById,
  getClassesByCategory,
  searchClasses
};