const pool = require('../config/db');

class RestaurantModel {
    static async getAll() {
        try {
            const [rows] = await pool.query(
                `SELECT id, name, description, image_url, cuisine,
                        rating, delivery_time_min, delivery_fee, is_active
                 FROM restaurants
                 WHERE is_active = 1
                 ORDER BY rating DESC`
            );
            return rows;
        } catch (err) {
            console.error('Error in getAll:', err);
            throw err;
        }
    }

    static async getAllAdmin() {
        try {
            const [rows] = await pool.query(
                `SELECT id, name, description, image_url, cuisine,
                        rating, delivery_time_min, delivery_fee, is_active
                 FROM restaurants
                 ORDER BY id DESC`
            );
            return rows;
        } catch (err) {
            console.error('Error in getAllAdmin:', err);
            throw err;
        }
    }

    static async getById(id) {
        try {
            const [rows] = await pool.query(
                `SELECT id, name, description, image_url, cuisine,
                        rating, delivery_time_min, delivery_fee, is_active
                 FROM restaurants
                 WHERE id = ? AND is_active = 1`, [id]
            );
            return rows[0];
        } catch (err) {
            console.error('Error in getById:', err);
            throw err;
        }
    }

    static async getByIdAdmin(id) {
        try {
            const [rows] = await pool.query(
                `SELECT id, name, description, image_url, cuisine,
                        rating, delivery_time_min, delivery_fee, is_active
                 FROM restaurants
                 WHERE id = ?`, [id]
            );
            return rows[0];
        } catch (err) {
            console.error('Error in getByIdAdmin:', err);
            throw err;
        }
    }

    static async getMenuByRestaurant(id) {
        try {
            const [rows] = await pool.query(
                `SELECT fi.id, fi.name, fi.description, fi.price, 
                        fi.image_url, fi.is_veg, fi.is_available,
                        c.name AS category
                 FROM food_items fi
                 JOIN categories c ON fi.category_id = c.id
                 WHERE fi.restaurant_id = ? AND fi.is_available = 1
                 ORDER BY c.name, fi.name`, [id]
            );
            return rows;
        } catch (err) {
            console.error('Error in getMenuByRestaurant:', err);
            throw err;
        }
    }

    static async create(data) {
        try {
            const {
                name,
                description,
                image_url,
                cuisine,
                rating,
                delivery_time_min,
                delivery_fee,
                is_active
            } = data;

            const [result] = await pool.query(
                `INSERT INTO restaurants
                 (name, description, image_url, cuisine, rating, delivery_time_min, delivery_fee, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
                    name,
                    description || null,
                    image_url || null,
                    cuisine || null,
                    Number(rating) || 4.0,
                    Number(delivery_time_min) || 30,
                    Number(delivery_fee) || 0,
                    is_active !== undefined ? Number(is_active) : 1
                ]
            );

            return this.getByIdAdmin(result.insertId);
        } catch (err) {
            console.error('Error in create restaurant:', err);
            throw err;
        }
    }

    static async update(id, data) {
        try {
            const {
                name,
                description,
                image_url,
                cuisine,
                rating,
                delivery_time_min,
                delivery_fee,
                is_active
            } = data;

            await pool.query(
                `UPDATE restaurants
                 SET name = ?, description = ?, image_url = ?, cuisine = ?,
                     rating = ?, delivery_time_min = ?, delivery_fee = ?, is_active = ?
                 WHERE id = ?`, [
                    name,
                    description || null,
                    image_url || null,
                    cuisine || null,
                    Number(rating) || 4.0,
                    Number(delivery_time_min) || 30,
                    Number(delivery_fee) || 0,
                    is_active !== undefined ? Number(is_active) : 1,
                    id
                ]
            );

            return this.getByIdAdmin(id);
        } catch (err) {
            console.error('Error in update restaurant:', err);
            throw err;
        }
    }

    static async remove(id) {
        try {
            await pool.query(`DELETE FROM restaurants WHERE id = ?`, [id]);
            return true;
        } catch (err) {
            console.error('Error in delete restaurant:', err);
            throw err;
        }
    }
}

module.exports = RestaurantModel;