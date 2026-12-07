import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getClient } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { isStrongPassword, isValidEmail, isValidPhone } from '../utils/validators.js';
import { createUser, findUserByEmail, findUserById, updateUserPassword } from '../models/userModel.js';
import { createPatientProfile, findPatientByUserId } from '../models/patientModel.js';
import { findDoctorByUserId } from '../models/doctorModel.js';

function signAccessToken(user) {
  if (!env.jwtSecret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server.');
  }
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      fullName: user.full_name,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function register(req, res, next) {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      dateOfBirth,
      gender,
      bloodGroup,
      city,
      address,
    } = req.body;

    if (!fullName || String(fullName).trim().length < 2) {
      throw new ApiError(400, 'Full name must be at least 2 characters.');
    }
    if (!isValidEmail(email)) {
      throw new ApiError(400, 'Please provide a valid email address.');
    }
    if (!isStrongPassword(password)) {
      throw new ApiError(400, 'Password must be at least 8 characters and include both letters and numbers.');
    }
    if (phone && !isValidPhone(phone)) {
      throw new ApiError(400, 'Please provide a valid phone number.');
    }

    const existing = await findUserByEmail(email.trim());
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const client = await getClient();
    let user;
    let patient;

    try {
      await client.query('BEGIN');
      user = await createUser(
        {
          fullName: fullName.trim(),
          email: email.trim(),
          passwordHash,
          phone: phone ? phone.trim() : null,
          role: 'patient',
        },
        client
      );
      patient = await createPatientProfile(
        user.id,
        { dateOfBirth, gender, bloodGroup, city, address },
        client
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    const token = signAccessToken(user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          patientId: patient.id,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!isValidEmail(email) || !password) {
      throw new ApiError(400, 'Valid email and password are required.');
    }

    const user = await findUserByEmail(email.trim());
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    if (!user.is_active) {
      throw new ApiError(403, 'This account is currently deactivated. Please contact support.');
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const token = signAccessToken(user);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    let profile = null;
    if (user.role === 'patient') {
      profile = await findPatientByUserId(user.id);
    } else if (user.role === 'doctor') {
      profile = await findDoctorByUserId(user.id);
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isActive: user.is_active,
          createdAt: user.created_at,
        },
        profile,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      throw new ApiError(400, 'Current password and new password are required.');
    }
    if (!isStrongPassword(newPassword)) {
      throw new ApiError(400, 'New password must be at least 8 characters and include both letters and numbers.');
    }

    const user = await findUserByEmail(req.user.email);
    if (!user) {
      throw new ApiError(404, 'User account not found.');
    }

    const matches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!matches) {
      throw new ApiError(401, 'Current password is incorrect.');
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(user.id, nextHash);

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}
