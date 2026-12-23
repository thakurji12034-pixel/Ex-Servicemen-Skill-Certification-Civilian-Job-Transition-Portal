import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import VeteranProfile from '../models/VeteranProfile.js';
import EmployerProfile from '../models/EmployerProfile.js';
import { recordAudit, notifyUser } from '../utils/auditHelper.js';

function signAccessToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function registerUser(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      branch,
      rank,
      tradeMos,
      companyName,
      industry,
      location,
      website,
      registrationId,
    } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    if (role === 'employer' && (!companyName || companyName.trim().length < 2)) {
      return res.status(400).json({ success: false, message: 'Company name is required for employer accounts' });
    }

    const user = await User.create({
      name,
      email,
      passwordHash: password,
      phone: phone || '',
      role,
      isDemoAccount: false,
      lastActiveAt: new Date(),
    });

    let profile = null;
    if (role === 'veteran') {
      profile = await VeteranProfile.create({
        user: user._id,
        branch: branch || '',
        rank: rank || '',
        tradeMos: tradeMos || '',
        city: location || '',
      });
      await notifyUser({
        userId: user._id,
        title: 'Welcome to VeerSetu Transition Portal',
        message: 'Complete your service history and upload verification documents to get verified by an administrator.',
        type: 'system',
        link: '/veteran',
      });
    } else if (role === 'employer') {
      profile = await EmployerProfile.create({
        user: user._id,
        companyName: companyName.trim(),
        industry: industry || 'General Industry',
        location: location || '',
        website: website || '',
        registrationId: registrationId || '',
        approvalStatus: 'pending',
      });
      await notifyUser({
        userId: user._id,
        title: 'Employer Account Pending Review',
        message: 'Your employer profile has been submitted for administrator verification before public job posting.',
        type: 'verification',
        link: '/employer',
      });
    }

    await recordAudit({
      actor: user,
      action: 'AUTH_REGISTER',
      targetType: 'User',
      targetId: user._id,
      details: `Registered ${role} account`,
    });

    const token = signAccessToken(user);
    return res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isDemoAccount: user.isDemoAccount,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (user.status === 'blocked') {
      return res.status(403).json({ success: false, message: 'This account has been blocked by an administrator' });
    }

    user.lastActiveAt = new Date();
    await user.save({ validateBeforeSave: false });

    let profile = null;
    if (user.role === 'veteran') {
      profile = await VeteranProfile.findOne({ user: user._id });
    } else if (user.role === 'employer') {
      profile = await EmployerProfile.findOne({ user: user._id });
    }

    const token = signAccessToken(user);
    return res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isDemoAccount: user.isDemoAccount,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    let profile = null;
    if (req.user.role === 'veteran') {
      profile = await VeteranProfile.findOne({ user: req.user._id });
    } else if (req.user.role === 'employer') {
      profile = await EmployerProfile.findOne({ user: req.user._id });
    }
    return res.json({
      success: true,
      user: req.user,
      profile,
    });
  } catch (err) {
    next(err);
  }
}
