const express = require('express');
const {
  getAllClasses,
  getClassById,
  getClassesByCategory,
  searchClasses
} = require('../controllers/classController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Public routes (accessible by guests)
router.get('/', getAllClasses);
router.get('/search', searchClasses);
router.get('/category/:category', getClassesByCategory);

// Protected route for class details
router.get('/:id', protect, getClassById);

module.exports = router;