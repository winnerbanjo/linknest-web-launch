// backend/src/controllers/authController.js
// Auth Controller with Email Alerts

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../services/emailService');

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      otp,
      otpExpiry,
      isVerified: false,
    });

    await user.save();

    // EMAIL ALERT TO ADMIN - AWAITED AND LOGGED
    console.log('📧 Attempting to send signup alert for:', user.email);
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER || 'linknestnigeria@gmail.com',
        subject: 'New User Signup Alert - LinkNest',
        html: `
          <h2>New User Signup</h2>
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Time:</strong> ${new Date().toISOString()}</p>
          <p><strong>Status:</strong> Pending OTP Verification</p>
        `,
      });
      console.log('✅ Signup alert email sent to:', process.env.ADMIN_EMAIL || process.env.EMAIL_USER);
    } catch (emailError) {
      console.error('❌ Failed to send signup alert email:', emailError.message);
      // Don't fail the signup if admin email fails, but log it
    }

    // Send OTP to user
    try {
      await sendEmail({
        to: user.email,
        subject: 'Verify Your Email - LinkNest',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #DFFF00;">Welcome to LinkNest!</h2>
            <p>Hi ${user.name},</p>
            <p>Thank you for signing up. Please verify your email address using the OTP code below:</p>
            <div style="background-color: #0A0A0A; padding: 20px; border-radius: 12px; text-align: center; margin: 20px 0;">
              <h1 style="color: #DFFF00; font-size: 32px; letter-spacing: 4px; margin: 0;">${otp}</h1>
            </div>
            <p>This code expires in 10 minutes.</p>
            <p>If you didn't create an account, please ignore this email.</p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">© ${new Date().getFullYear()} LinkNest. All rights reserved.</p>
          </div>
        `,
      });
      console.log('✅ OTP email sent to:', user.email);
    } catch (emailError) {
      console.error('❌ Failed to send OTP email:', emailError.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email. Please try again.',
      });
    }

    res.status(201).json({
      success: true,
      message: 'User created. Please verify your email.',
      requiresVerification: true,
      email: user.email,
    });

  } catch (error) {
    console.error('❌ Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during signup',
    });
  }
};

// Add other auth functions here (login, verifyOTP, etc.)
// exports.login = async (req, res) => { ... }
// exports.verifyOTP = async (req, res) => { ... }
