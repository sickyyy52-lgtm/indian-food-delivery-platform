const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
    mapUser,
    findUserByEmail,
    findUserByPhone,
    findUserById,
    createUser,
    updateUserProfile,
    updateUserPassword
} = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
function createToken(id) {
    return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Send token in cookie + response
function sendToken(res, userRow, statusCode = 200) {
    const token = createToken(userRow.id);

    res.cookie('authToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(statusCode).json({
        status: 'success',
        user: mapUser(userRow)
    });
}

/* =========================
   SIGNUP
========================= */
exports.signup = async(req, res) => {
    try {
        const { name, email, phone, password, address } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                status: 'fail',
                message: 'All fields are required'
            });
        }

        const existingEmail = await findUserByEmail(email);
        if (existingEmail) {
            return res.status(400).json({
                status: 'fail',
                message: 'Email already in use'
            });
        }

        const existingPhone = await findUserByPhone(phone);
        if (existingPhone) {
            return res.status(400).json({
                status: 'fail',
                message: 'Phone already in use'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newUser = await createUser({
            name,
            email,
            phone,
            passwordHash,
            address
        });

        sendToken(res, newUser, 201);

    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error'
        });
    }
};

/* =========================
   LOGIN
========================= */
exports.login = async(req, res) => {
    try {
        const { email, password } = req.body;

        console.log("LOGIN BODY:", req.body);

        if (!email || !password) {
            return res.status(400).json({
                status: 'fail',
                message: 'Email and password are required'
            });
        }

        const userRow = await findUserByEmail(email);

        console.log("USER FOUND:", userRow);

        if (!userRow) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid credentials'
            });
        }

        const isMatch = await bcrypt.compare(password, userRow.password_hash);

        console.log("PASSWORD MATCH:", isMatch);

        if (!isMatch) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid credentials'
            });
        }

        sendToken(res, userRow);

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error'
        });
    }
};

/* =========================
   LOGOUT
========================= */
exports.logout = (req, res) => {
    res.cookie('authToken', '', {
        httpOnly: true,
        expires: new Date(0)
    });

    res.status(200).json({
        status: 'success',
        message: 'Logged out'
    });
};

/* =========================
   GET ME
========================= */
exports.getMe = async(req, res) => {
    try {
        const userRow = await findUserById(req.user.id);

        if (!userRow) {
            return res.status(404).json({
                status: 'fail',
                message: 'User not found'
            });
        }

        res.json({
            status: 'success',
            user: mapUser(userRow)
        });

    } catch (err) {
        console.error('GetMe error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error'
        });
    }
};

/* =========================
   UPDATE PROFILE
========================= */
exports.updateProfile = async(req, res) => {
    try {
        const userId = req.user.id;
        const { name, phone, address } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                status: 'fail',
                message: 'Name and phone are required'
            });
        }

        const existingPhone = await findUserByPhone(phone);
        if (existingPhone && existingPhone.id !== userId) {
            return res.status(400).json({
                status: 'fail',
                message: 'Phone already in use'
            });
        }

        const updatedUser = await updateUserProfile(userId, {
            name,
            phone,
            address
        });

        res.json({
            status: 'success',
            user: mapUser(updatedUser),
            message: 'Profile updated successfully'
        });

    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update profile'
        });
    }
};

/* =========================
   CHANGE PASSWORD
========================= */
exports.changePassword = async(req, res) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                status: 'fail',
                message: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                status: 'fail',
                message: 'New password must be at least 6 characters'
            });
        }

        const userRow = await findUserById(userId);

        if (!userRow) {
            return res.status(404).json({
                status: 'fail',
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(currentPassword, userRow.password_hash);

        if (!isMatch) {
            return res.status(400).json({
                status: 'fail',
                message: 'Current password is incorrect'
            });
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 10);

        await updateUserPassword(userId, newPasswordHash);

        res.json({
            status: 'success',
            message: 'Password changed successfully'
        });

    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Failed to change password'
        });
    }
};