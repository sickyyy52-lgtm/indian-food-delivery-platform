const categoryModel = require('../models/categoryModel');
const foodItemModel = require('../models/foodItemModel');

exports.getCategories = async(req, res) => {
    try {
        const categories = await categoryModel.getAllCategories();
        res.json({ status: 'success', categories: categories || [] });
    } catch (err) {
        console.error('❌ Get categories error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error: ' + err.message
        });
    }
};

exports.getFeaturedFoods = async(req, res) => {
    try {
        const limit = parseInt(req.query.limit, 10) || 8;
        const foods = await foodItemModel.getFeaturedFoods(limit);
        res.json({ status: 'success', foods: foods || [] });
    } catch (err) {
        console.error('❌ Get featured foods error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error: ' + err.message
        });
    }
};

exports.getFoods = async(req, res) => {
    try {
        const categoryId = req.query.categoryId ? parseInt(req.query.categoryId, 10) : undefined;
        const foods = await foodItemModel.getFoods({ categoryId });
        res.json({ status: 'success', foods });
    } catch (err) {
        console.error('❌ Get foods error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error: ' + err.message
        });
    }
};

exports.getFoodById = async(req, res) => {
    try {
        const foodId = parseInt(req.params.id, 10);
        const food = await foodItemModel.getFoodById(foodId);

        if (!food) {
            return res.status(404).json({ status: 'fail', message: 'Food item not found' });
        }

        res.json({ status: 'success', food });
    } catch (err) {
        console.error('❌ Get food by id error:', err);
        res.status(500).json({
            status: 'error',
            message: 'Server error: ' + err.message
        });
    }
};

// Admin: get all foods
exports.getAllFoodsAdmin = async(req, res) => {
    try {
        const foods = await foodItemModel.getAllFoodsAdmin();
        res.json({
            status: 'success',
            foods
        });
    } catch (err) {
        console.error('Get all foods admin error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to load foods'
        });
    }
};

// Admin: create food
exports.createFood = async(req, res) => {
    try {
        const { name, price, category_id, restaurant_id } = req.body;

        if (!name || !String(name).trim()) {
            return res.status(400).json({
                status: 'fail',
                message: 'Food name is required'
            });
        }

        if (!price || Number(price) < 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'Valid price is required'
            });
        }

        if (!category_id || !restaurant_id) {
            return res.status(400).json({
                status: 'fail',
                message: 'Category and restaurant are required'
            });
        }

        const food = await foodItemModel.createFood(req.body);

        res.status(201).json({
            status: 'success',
            food
        });
    } catch (err) {
        console.error('Create food error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to create food item'
        });
    }
};

// Admin: update food
exports.updateFood = async(req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (!id) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid food id'
            });
        }

        const existing = await foodItemModel.getFoodById(id);
        if (!existing) {
            return res.status(404).json({
                status: 'fail',
                message: 'Food item not found'
            });
        }

        const food = await foodItemModel.updateFood(id, req.body);

        res.json({
            status: 'success',
            food
        });
    } catch (err) {
        console.error('Update food error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to update food item'
        });
    }
};

// Admin: delete food
exports.deleteFood = async(req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (!id) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid food id'
            });
        }

        const existing = await foodItemModel.getFoodById(id);
        if (!existing) {
            return res.status(404).json({
                status: 'fail',
                message: 'Food item not found'
            });
        }

        await foodItemModel.deleteFood(id);

        res.json({
            status: 'success',
            message: 'Food item deleted successfully'
        });
    } catch (err) {
        console.error('Delete food error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to delete food item'
        });
    }
};