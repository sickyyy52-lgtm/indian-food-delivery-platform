// src/models/categoryModel.js
const pool = require('../config/db');

async function getAllCategories() {
    try {
        console.log('📦 Fetching all categories...');
        const [rows] = await pool.query(
            'SELECT id, name, description, image_url FROM categories ORDER BY name ASC'
        );
        console.log(`✅ Found ${rows.length} categories`);
        return rows;
    } catch (err) {
        console.error('❌ Error in getAllCategories:', err);
        throw err; // Controller handle karega
    }
}

async function getCategoryById(id) {
    try {
        console.log(`📦 Fetching category with id: ${id}`);
        const [rows] = await pool.query(
            'SELECT id, name, description, image_url FROM categories WHERE id = ?', [id]
        );
        return rows[0] || null;
    } catch (err) {
        console.error('❌ Error in getCategoryById:', err);
        throw err;
    }
}

module.exports = {
    getAllCategories,
    getCategoryById
};