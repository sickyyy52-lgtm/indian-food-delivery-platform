const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const { protect } = require('../middlewares/authMiddleware');

// optional login support: if logged in, attach user; if not, still allow
router.post('/', async(req, res, next) => {
    next();
}, supportController.submitSupportRequest);

module.exports = router;