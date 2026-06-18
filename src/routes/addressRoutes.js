// src/routes/addressRoutes.js
const express = require('express');
const addressController = require('../controllers/addressController');
const { requireAuth } = require('../middlewares/authMiddleware'); // change to your actual name

const router = express.Router();

router.use(requireAuth); // sab addresses ke liye login zaruri

router.get('/', addressController.getMyAddresses);
router.post('/', addressController.createAddress);
router.put('/:id', addressController.updateAddress);
router.delete('/:id', addressController.deleteAddress);

module.exports = router;