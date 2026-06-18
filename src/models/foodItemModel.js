const pool = require('../config/db');

async function getFeaturedFoods(limit = 8) {
    try {
        const [rows] = await pool.query(
            `SELECT 
                fi.id, 
                fi.name, 
                fi.description, 
                fi.price, 
                fi.image_url,
                fi.is_veg, 
                fi.is_available, 
                fi.is_featured,
                fi.restaurant_id,
                c.name AS category_name,
                c.id AS category_id
            FROM food_items fi
            INNER JOIN categories c ON fi.category_id = c.id
            WHERE fi.is_available = 1
            ORDER BY fi.is_featured DESC, fi.created_at DESC
            LIMIT ?`, [limit]
        );

        return rows;
    } catch (err) {
        console.error('❌ Error in getFeaturedFoods:', err);
        throw err;
    }
}

async function getFoods({ categoryId } = {}) {
    try {
        let sql = `
            SELECT 
                fi.id, 
                fi.name, 
                fi.description, 
                fi.price, 
                fi.image_url,
                fi.is_veg, 
                fi.is_available,
                fi.is_featured,
                c.name AS category_name, 
                c.id AS category_id,
                fi.restaurant_id
            FROM food_items fi
            INNER JOIN categories c ON fi.category_id = c.id
            WHERE fi.is_available = 1
        `;

        const params = [];

        if (categoryId) {
            sql += ' AND fi.category_id = ?';
            params.push(categoryId);
        }

        sql += ' ORDER BY fi.created_at DESC';

        const [rows] = await pool.query(sql, params);
        return rows;
    } catch (err) {
        console.error('❌ Error in getFoods:', err);
        throw err;
    }
}

async function getFoodById(id) {
    try {
        const [rows] = await pool.query(
            `SELECT 
                fi.id, 
                fi.name, 
                fi.description, 
                fi.price, 
                fi.image_url,
                fi.is_veg, 
                fi.is_available,
                fi.is_featured,
                c.name AS category_name, 
                c.id AS category_id,
                fi.restaurant_id
            FROM food_items fi
            INNER JOIN categories c ON fi.category_id = c.id
            WHERE fi.id = ?`, [id]
        );

        return rows[0] || null;
    } catch (err) {
        console.error('❌ Error in getFoodById:', err);
        throw err;
    }
}

async function getAllFoodsAdmin() {
    try {
        const [rows] = await pool.query(
            `SELECT 
                fi.id,
                fi.name,
                fi.description,
                fi.price,
                fi.image_url,
                fi.is_veg,
                fi.is_available,
                fi.is_featured,
                fi.restaurant_id,
                r.name AS restaurant_name,
                c.id AS category_id,
                c.name AS category_name
            FROM food_items fi
            LEFT JOIN restaurants r ON fi.restaurant_id = r.id
            LEFT JOIN categories c ON fi.category_id = c.id
            ORDER BY fi.id DESC`
        );

        return rows;
    } catch (err) {
        console.error('❌ Error in getAllFoodsAdmin:', err);
        throw err;
    }
}

async function createFood(data) {
    try {
        const {
            name,
            description,
            price,
            image_url,
            is_veg,
            is_available,
            is_featured,
            category_id,
            restaurant_id
        } = data;

        const [result] = await pool.query(
            `INSERT INTO food_items
             (name, description, price, image_url, is_veg, is_available, is_featured, category_id, restaurant_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                name,
                description || null,
                Number(price) || 0,
                image_url || null,
                Number(is_veg) || 0,
                is_available !== undefined ? Number(is_available) : 1,
                is_featured !== undefined ? Number(is_featured) : 0,
                Number(category_id),
                Number(restaurant_id)
            ]
        );

        return getFoodById(result.insertId);
    } catch (err) {
        console.error('❌ Error in createFood:', err);
        throw err;
    }
}

async function updateFood(id, data) {
    try {
        const {
            name,
            description,
            price,
            image_url,
            is_veg,
            is_available,
            is_featured,
            category_id,
            restaurant_id
        } = data;

        await pool.query(
            `UPDATE food_items
             SET name = ?, description = ?, price = ?, image_url = ?,
                 is_veg = ?, is_available = ?, is_featured = ?,
                 category_id = ?, restaurant_id = ?
             WHERE id = ?`, [
                name,
                description || null,
                Number(price) || 0,
                image_url || null,
                Number(is_veg) || 0,
                is_available !== undefined ? Number(is_available) : 1,
                is_featured !== undefined ? Number(is_featured) : 0,
                Number(category_id),
                Number(restaurant_id),
                id
            ]
        );

        return getFoodById(id);
    } catch (err) {
        console.error('❌ Error in updateFood:', err);
        throw err;
    }
}

async function deleteFood(id) {
    try {
        await pool.query(`DELETE FROM food_items WHERE id = ?`, [id]);
        return true;
    } catch (err) {
        console.error('❌ Error in deleteFood:', err);
        throw err;
    }
}

module.exports = {
    getFeaturedFoods,
    getFoods,
    getFoodById,
    getAllFoodsAdmin,
    createFood,
    updateFood,
    deleteFood
};