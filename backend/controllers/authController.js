const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { signToken } = require('../utils/jwt');
const { sendEmail } = require('../utils/email');
const { v4: uuidv4 } = require('uuid');

exports.register = async (req, res) => {
  try {
    const { email, password, username } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const verifyToken = uuidv4();

    user = new User({
      email,
      passwordHash,
      username,
      verifyToken,
    });

    await user.save();

    const verifyUrl = `${process.env.FRONTEND_URL}/verify/${verifyToken}`;
    const emailHtml = `<p>Please verify your email by clicking <a href="${verifyUrl}">here</a>.</p>`;

    let emailSent = true;
    try {
      await sendEmail(email, 'Verify your email', 'Please verify your email', emailHtml);
    } catch (err) {
      console.warn('Email sending failed, but user registered:', err.message);
      emailSent = false;
    }

    res.status(201).json({
      message: 'User registered successfully. ' + (emailSent ? 'Check your email for verification.' : 'Warning: Verification email could not be sent.'),
      emailSent
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ id: user._id });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        isVerified: user.isVerified,
        preferredLanguage: user.preferredLanguage,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({ verifyToken: token });

    if (!user) {
      return res.status(400).json({ error: 'Invalid verification token' });
    }

    user.isVerified = true;
    user.verifyToken = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during email verification' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const resetToken = uuidv4();
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const emailHtml = `<p>Reset your password by clicking <a href="${resetUrl}">here</a>.</p>`;

    try {
      await sendEmail(email, 'Password Reset', 'Reset your password', emailHtml);
      res.json({ message: 'Password reset email sent' });
    } catch (err) {
      res.status(500).json({ error: 'Could not send reset email' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during forgot password' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during password reset' });
  }
};
