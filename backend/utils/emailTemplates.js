const emailTemplates = {
  // Welcome email for new students
  welcomeStudent: (name, email) => ({
    subject: 'Welcome to Online Tuition Platform! 🎓',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Online Tuition Platform! 🎓</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for registering with us. We're excited to have you on board!</p>
            <p>Your account has been created successfully with email: <strong>${email}</strong></p>
            <p>You can now:</p>
            <ul>
              <li>Browse and enroll in classes</li>
              <li>Access recorded video lectures</li>
              <li>Download study materials</li>
              <li>Join live Zoom sessions</li>
            </ul>
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/student/dashboard" class="button">Go to Dashboard</a>
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Online Tuition Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Payment verification email
  paymentVerified: (studentName, className, amount) => ({
    subject: '✅ Payment Verified - Access Granted!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10B981; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #10B981; color: white; text-decoration: none; border-radius: 5px; }
          .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Payment Verified!</h1>
          </div>
          <div class="content">
            <h2>Hello ${studentName}!</h2>
            <p>Great news! Your payment has been verified successfully.</p>
            <div class="details">
              <h3>Payment Details:</h3>
              <p><strong>Class:</strong> ${className}</p>
              <p><strong>Amount:</strong> ₹${amount}</p>
              <p><strong>Status:</strong> ✅ Verified</p>
            </div>
            <p>You now have full access to all class materials, video lectures, and live sessions.</p>
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/student/dashboard" class="button">Access Your Class</a>
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Online Tuition Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // New video uploaded notification
  newVideoUploaded: (studentName, className, videoTitle) => ({
    subject: `📹 New Video Uploaded: ${videoTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #8B5CF6; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #8B5CF6; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📹 New Video Available!</h1>
          </div>
          <div class="content">
            <h2>Hello ${studentName}!</h2>
            <p>A new video has been uploaded for your class:</p>
            <h3>${videoTitle}</h3>
            <p><strong>Class:</strong> ${className}</p>
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/student/class" class="button">Watch Now</a>
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Online Tuition Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Lecturer payment processed
  lecturerPaymentProcessed: (lecturerName, amount, month) => ({
    subject: `💰 Monthly Payment Processed - ${month}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #F59E0B; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #F59E0B; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 Payment Processed!</h1>
          </div>
          <div class="content">
            <h2>Hello ${lecturerName}!</h2>
            <p>Your monthly payment for <strong>${month}</strong> has been processed.</p>
            <h3 style="color: #F59E0B;">Amount: ₹${amount}</h3>
            <p>The amount has been transferred to your registered account.</p>
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/lecturer/dashboard" class="button">View Dashboard</a>
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Online Tuition Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Zoom meeting reminder
  zoomMeetingReminder: (studentName, className, topic, startTime, joinUrl) => ({
    subject: `🔔 Reminder: Upcoming Zoom Session - ${topic}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #EC4899; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #EC4899; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 Zoom Session Reminder</h1>
          </div>
          <div class="content">
            <h2>Hello ${studentName}!</h2>
            <p>Just a reminder about your upcoming Zoom session:</p>
            <h3>${topic}</h3>
            <p><strong>Class:</strong> ${className}</p>
            <p><strong>Time:</strong> ${new Date(startTime).toLocaleString()}</p>
            <p style="text-align: center;">
              <a href="${joinUrl}" class="button" target="_blank">Join Zoom Session</a>
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Online Tuition Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

module.exports = emailTemplates;