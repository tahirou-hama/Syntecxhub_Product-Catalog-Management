import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    // Ensure administrator credentials are configured
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error(
        'Missing ADMIN_NAME, ADMIN_EMAIL, or ADMIN_PASSWORD in .env.'
      );
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error(
        'Administrator password must contain at least 12 characters.'
      );
    }

    await connectDB();

    const email = ADMIN_EMAIL.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log('This administrator account already exists.');
        return;
      }

      throw new Error(
        'An account with this email already exists as a regular user. ' +
        'No role changes were made.'
      );
    }

    const admin = await User.create({
      name: ADMIN_NAME.trim(),
      email,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });

    console.log('Administrator account created successfully.');
    console.log(`Administrator email: ${admin.email}`);
    console.log(`Administrator ID: ${admin._id}`);
  } catch (error) {
    console.error('Admin provisioning failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
