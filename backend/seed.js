const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Class = require('./models/Class');

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Class.deleteMany({});
    console.log('Cleared existing data');

    // Create admin
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin',
      status: 'active'
    });
    console.log('Admin created');

    // Create lecturers
    const lecturer1 = await User.create({
      name: 'Dr. Rajesh Kumar',
      email: 'rajesh@example.com',
      password: await bcrypt.hash('lecturer123', salt),
      role: 'lecturer',
      qualification: 'PhD in Mathematics',
      specialization: 'Advanced Mathematics',
      paymentRate: 5000,
      status: 'active'
    });

    const lecturer2 = await User.create({
      name: 'Dr. Priya Sharma',
      email: 'priya@example.com',
      password: await bcrypt.hash('lecturer123', salt),
      role: 'lecturer',
      qualification: 'PhD in Physics',
      specialization: 'Quantum Physics',
      paymentRate: 5000,
      status: 'active'
    });

    const lecturer3 = await User.create({
      name: 'Prof. Amit Patel',
      email: 'amit@example.com',
      password: await bcrypt.hash('lecturer123', salt),
      role: 'lecturer',
      qualification: 'Masters in Computer Science',
      specialization: 'Web Development',
      paymentRate: 4000,
      status: 'active'
    });

    console.log('Lecturers created');

    // Create sample classes
    const classes = await Class.create([
      {
        title: 'Advanced Mathematics - Class 12',
        description: 'Complete coverage of Class 12 Mathematics including Calculus, Algebra, and Trigonometry. Perfect for board exams and competitive exams.',
        category: 'Mathematics',
        fee: 2999,
        lecturer: lecturer1._id,
        isActive: true,
        maxStudents: 50
      },
      {
        title: 'Physics for NEET & JEE',
        description: 'Comprehensive physics course covering mechanics, electromagnetism, optics, and modern physics. Designed for NEET and JEE aspirants.',
        category: 'Physics',
        fee: 3499,
        lecturer: lecturer2._id,
        isActive: true,
        maxStudents: 40
      },
      {
        title: 'Full Stack Web Development',
        description: 'Become a full stack developer with MERN stack. Learn HTML, CSS, JavaScript, React, Node.js, Express, and MongoDB.',
        category: 'Computer Science',
        fee: 4999,
        lecturer: lecturer3._id,
        isActive: true,
        maxStudents: 30
      },
      {
        title: 'Class 11 Mathematics',
        description: 'Complete Class 11 Mathematics including Sets, Relations, Functions, Trigonometry, and Statistics.',
        category: 'Mathematics',
        fee: 2499,
        lecturer: lecturer1._id,
        isActive: true,
        maxStudents: 50
      },
      {
        title: 'Introduction to Python Programming',
        description: 'Learn Python from scratch. Covers basics to advanced concepts including OOP, data structures, and web scraping.',
        category: 'Computer Science',
        fee: 2999,
        lecturer: lecturer3._id,
        isActive: true,
        maxStudents: 35
      }
    ]);

    console.log(`${classes.length} classes created`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('---------------------');
    console.log('Admin:');
    console.log('  Email: admin@example.com');
    console.log('  Password: admin123');
    console.log('\nLecturers:');
    console.log('  Email: rajesh@example.com');
    console.log('  Password: lecturer123');
    console.log('  Email: priya@example.com');
    console.log('  Password: lecturer123');
    console.log('  Email: amit@example.com');
    console.log('  Password: lecturer123');
    console.log('\n💡 Register as a student to test student features.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();