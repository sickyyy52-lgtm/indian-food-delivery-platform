const express = require('express');
const router = express.Router();
const savedItemsController = require('../controllers/savedItemsController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect); // All saved items routes require login

router.get('/', savedItemsController.getSavedItems);
router.post('/', savedItemsController.saveItem);
router.delete('/:id', savedItemsController.removeSavedItem);
router.post('/:id/move-to-cart', savedItemsController.moveToCart);

module.exports = router;