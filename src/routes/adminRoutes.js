const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/adminMiddleware');

router.use(protect, adminOnly);

router.get('/dashboard', adminController.getDashboardStats);

module.exports = router;