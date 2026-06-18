const pool = require('../config/db');

async function createSupportRequest({ userId, name, email, subject, message }) {
    const [result] = await pool.query(
        `INSERT INTO support_requests (user_id, name, email, subject, message)
         VALUES (?, ?, ?, ?, ?)`, [userId || null, name, email, subject, message]
    );

    const [rows] = await pool.query(
        `SELECT * FROM support_requests WHERE id = ?`, [result.insertId]
    );

    return rows[0];
}

module.exports = {
    createSupportRequest
};