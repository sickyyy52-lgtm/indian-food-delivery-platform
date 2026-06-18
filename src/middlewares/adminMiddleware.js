exports.adminOnly = (req, res, next) => {
    try {
        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'fail',
                message: 'Admin access required'
            });
        }

        next();
    } catch (err) {
        console.error('Admin middleware error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error'
        });
    }
};