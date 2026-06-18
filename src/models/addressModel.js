// src/models/addressModel.js
const pool = require('../config/db');

class AddressModel {
    static async getByUser(userId) {
        const [rows] = await pool.query(
            `SELECT id, label, line1, line2, city, state, pincode, landmark, is_default
       FROM addresses
       WHERE user_id = ?
       ORDER BY is_default DESC, created_at DESC`, [userId]
        );
        return rows;
    }

    static async getById(id, userId) {
        const [rows] = await pool.query(
            `SELECT id, label, line1, line2, city, state, pincode, landmark, is_default
       FROM addresses
       WHERE id = ? AND user_id = ?`, [id, userId]
        );
        return rows[0];
    }

    static async create(userId, payload) {
        const {
            label,
            line1,
            line2,
            city,
            state,
            pincode,
            landmark,
            is_default
        } = payload;

        const [result] = await pool.query(
            `INSERT INTO addresses
       (user_id, label, line1, line2, city, state, pincode, landmark, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                userId,
                label || 'Home',
                line1,
                line2 || null,
                city,
                state || null,
                pincode,
                landmark || null,
                is_default ? 1 : 0
            ]
        );
        return result.insertId;
    }

    static async update(id, userId, payload) {
        const {
            label,
            line1,
            line2,
            city,
            state,
            pincode,
            landmark,
            is_default
        } = payload;

        await pool.query(
            `UPDATE addresses
       SET label = ?, line1 = ?, line2 = ?, city = ?, state = ?,
           pincode = ?, landmark = ?, is_default = ?
       WHERE id = ? AND user_id = ?`, [
                label || 'Home',
                line1,
                line2 || null,
                city,
                state || null,
                pincode,
                landmark || null,
                is_default ? 1 : 0,
                id,
                userId
            ]
        );
    }

    static async delete(id, userId) {
        await pool.query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [
            id,
            userId
        ]);
    }

    static async unsetDefaultForUser(userId) {
        await pool.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [
            userId
        ]);
    }
}

module.exports = AddressModel;