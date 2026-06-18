const { createSupportRequest } = require('../models/supportModel');

exports.submitSupportRequest = async(req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                status: 'fail',
                message: 'All fields are required'
            });
        }

        const request = await createSupportRequest({
            userId,
            name,
            email,
            subject,
            message
        });

        res.status(201).json({
            status: 'success',
            request,
            message: 'Support request submitted successfully'
        });
    } catch (err) {
        console.error('Support request error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to submit support request'
        });
    }
};