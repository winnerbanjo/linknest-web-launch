// backend/src/services/emailService.js
// Email Service with Gmail Configuration

const nodemailer = require('nodemailer');

// Create transporter with Gmail service
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'linknestnigeria@gmail.com',
    pass: process.env.EMAIL_APP_PASS, // 16-digit App Password from Gmail
  },
  tls: {
    rejectUnauthorized: false, // Allow Render to connect without SSL verification issues
  },
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email transporter verification failed:', error);
  } else {
    console.log('✅ Email transporter ready');
  }
});

/**
 * Send email using Gmail service
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML email body
 * @param {string} options.text - Plain text email body (optional)
 * @returns {Promise} - Promise that resolves when email is sent
 */
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASS) {
      throw new Error('Email credentials not configured. Set EMAIL_USER and EMAIL_APP_PASS environment variables.');
    }

    if (!to || !subject || !html) {
      throw new Error('Missing required email fields: to, subject, or html');
    }

    console.log('📧 Attempting to send email to:', to);

    const mailOptions = {
      from: `"LinkNest" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML tags for text fallback
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Signup email sent to:', to);
    console.log('📬 Message ID:', info.messageId);

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    throw error;
  }
};

module.exports = {
  sendEmail,
  transporter,
};
