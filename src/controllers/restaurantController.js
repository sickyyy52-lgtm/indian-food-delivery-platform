const Restaurant = require('../models/restaurantModel');
const {
    getReviewsByRestaurantId,
    getAverageRatingByRestaurantId
} = require('../models/reviewModel');

// Get all restaurants
exports.getAllRestaurants = async(req, res) => {
    try {
        const restaurants = await Restaurant.getAll();
        res.json(restaurants);
    } catch (err) {
        console.error('Get all restaurants error:', err);
        res.status(500).json({
            error: 'Failed to fetch restaurants',
            details: err.message
        });
    }
};

// Get single restaurant with menu + reviews
exports.getRestaurantWithMenu = async(req, res) => {
    try {
        const id = req.params.id;

        const restaurant = await Restaurant.getById(id);

        if (!restaurant) {
            return res.status(404).json({
                error: 'Restaurant not found'
            });
        }

        const menuItems = await Restaurant.getMenuByRestaurant(id);

        const groupedMenu = {};
        menuItems.forEach(item => {
            const categoryName = item.category || 'Recommended';

            if (!groupedMenu[categoryName]) {
                groupedMenu[categoryName] = [];
            }

            groupedMenu[categoryName].push(item);
        });

        let reviews = [];
        let ratingSummary = {
            averageRating: restaurant.rating || 0,
            totalReviews: 0
        };

        try {
            reviews = await getReviewsByRestaurantId(id);
            const summary = await getAverageRatingByRestaurantId(id);
            if (summary) ratingSummary = summary;
        } catch (reviewErr) {
            console.error('Review fetch error:', reviewErr);
        }

        res.json({
            restaurant,
            menu: groupedMenu,
            allItems: menuItems,
            reviews,
            ratingSummary
        });
    } catch (err) {
        console.error('Get restaurant with menu error:', err);
        res.status(500).json({
            error: 'Failed to fetch restaurant details',
            details: err.message
        });
    }
};

// Admin: Get all restaurants
exports.getAllRestaurantsAdmin = async(req, res) => {
    try {
        const restaurants = await Restaurant.getAllAdmin();
        res.json({
            status: 'success',
            restaurants
        });
    } catch (err) {
        console.error('Get all restaurants admin error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to load restaurants'
        });
    }
};

// Admin: Create restaurant
exports.createRestaurant = async(req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                status: 'fail',
                message: 'Restaurant name is required'
            });
        }

        const restaurant = await Restaurant.create(req.body);

        res.status(201).json({
            status: 'success',
            restaurant
        });
    } catch (err) {
        console.error('Create restaurant error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to create restaurant'
        });
    }
};

// Admin: Update restaurant
exports.updateRestaurant = async(req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (!id) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid restaurant id'
            });
        }

        const existing = await Restaurant.getByIdAdmin(id);
        if (!existing) {
            return res.status(404).json({
                status: 'fail',
                message: 'Restaurant not found'
            });
        }

        const restaurant = await Restaurant.update(id, req.body);

        res.json({
            status: 'success',
            restaurant
        });
    } catch (err) {
        console.error('Update restaurant error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to update restaurant'
        });
    }
};

// Admin: Delete restaurant
exports.deleteRestaurant = async(req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (!id) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid restaurant id'
            });
        }

        const existing = await Restaurant.getByIdAdmin(id);
        if (!existing) {
            return res.status(404).json({
                status: 'fail',
                message: 'Restaurant not found'
            });
        }

        await Restaurant.remove(id);

        res.json({
            status: 'success',
            message: 'Restaurant deleted successfully'
        });
    } catch (err) {
        console.error('Delete restaurant error:', err);
        res.status(500).json({
            status: 'error',
            message: err.message || 'Failed to delete restaurant'
        });
    }
};