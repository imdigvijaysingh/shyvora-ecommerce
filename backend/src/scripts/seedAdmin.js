const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const connectDB = require('../config/db');

dotenv.config();

connectDB();

const seedAdmin = async () => {
    try {
        await User.deleteMany({ isAdmin: true });

        const adminUser = new User({
            name: 'Admin',
            email: 'admin@shyvora.com',
            password: 'password123', // Admin can change this later
            isAdmin: true,
        });

        await adminUser.save();
        console.log('Admin user seeded successfully');
        process.exit();
    } catch (error) {
        console.error(`Error with seeding data: ${error}`);
        process.exit(1);
    }
};

seedAdmin();
