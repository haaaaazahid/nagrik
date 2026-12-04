const admin = require('firebase-admin');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const dotenv = require('dotenv');

dotenv.config();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
    })
  });
}

const generateToken = (userId, role, departmentId = null) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    { id: userId, role, departmentId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

exports.signup = async (req, res) => {
  return res.status(410).json({ message: 'Direct API signup is disabled. Register through Firebase authentication.' });
  /*
  try {
    const { email, name, googleId, profilePhoto } = req.body;
    let user = await User.findOne({ where: { email } });
    if (user) return res.status(400).json({ message: 'User already exists' });
    user = await User.create({
      googleId: googleId || `email_${Date.now()}`,
      email, name, profilePhoto, role: 'citizen'
    });
    const token = generateToken(user.id, user.role);
    res.status(201).json({ message: 'User registered successfully', token, user });
  } catch (error) {
    res.status(500).json({ message: 'Signup error', error: error.message });
  }
  */
};

exports.login = async (req, res) => {
  return res.status(410).json({ message: 'Email-only API login is disabled. Authenticate through Firebase and exchange a verified ID token.' });
  /*
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const token = generateToken(user.id, user.role);
    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: 'Login error', error: error.message });
  }
  */
};

exports.googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ message: 'ID Token is required' });

    const decoded = await admin.auth().verifyIdToken(idToken, true);
    const firebaseUser = await admin.auth().getUser(decoded.uid);

    // Try every possible place Firebase stores the email
    const email =
      firebaseUser.email ||
      decoded.email ||
      firebaseUser.providerData?.find(p => p.email)?.email ||
      null;

    const name =
      firebaseUser.displayName ||
      decoded.name ||
      firebaseUser.providerData?.find(p => p.displayName)?.displayName ||
      null;

    const picture =
      firebaseUser.photoURL ||
      decoded.picture ||
      firebaseUser.providerData?.find(p => p.photoURL)?.photoURL ||
      null;

    const googleId = firebaseUser.uid;

    console.log('Firebase user resolved:', { googleId, email, name });

    // If still no email, use googleId as a unique email placeholder
    const finalEmail = email || `${googleId}@nagrik.user`;

    let user = await User.findOne({ where: { googleId } });
    if (!user) {
      user = await User.findOne({ where: { email: finalEmail } });
    }

    if (!user) {
      const adminEmails = process.env.ADMIN_EMAILS
        ? process.env.ADMIN_EMAILS.split(',').map(e => e.trim())
        : [];
      const role = adminEmails.includes(finalEmail) ? 'admin' : 'citizen';
      user = await User.create({
        googleId,
        email: finalEmail,
        name: name || 'Nagrik User',
        profilePhoto: picture || null,
        role
      });
    } else {
      user.googleId = googleId;
      user.lastLogin = new Date();
      await user.save();
    }

    const token = generateToken(user.id, user.role, user.departmentId);
    res.status(200).json({ message: 'Logged in successfully', token, user });

  } catch (error) {
    console.error('Google Login Error:', error);
    res.status(401).json({ message: 'Invalid Google token', error: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  res.json({ message: 'Password reset email sent (simulation)' });
};

exports.adminLogin = async (req, res) => {
  return exports.googleLogin(req, res);
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};